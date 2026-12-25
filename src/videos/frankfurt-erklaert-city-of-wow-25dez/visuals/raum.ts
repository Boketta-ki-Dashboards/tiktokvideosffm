/**
 * Lokaler 3D-Renderer der Folge #44 (WebGL 2, ohne Zusatzbibliothek) für die Innen- und Themenwelten: Archiv, Projektionshalle, mittelalterliche
 * Gasse, Fassadenwandel, Flughafen, Stadion, Techno-Halle. Ohne Stadtmodell – nur die sichtbare Geometrie wird gerechnet.
 * Gleiche Kamera-Konvention (`WorldCam`) und gleicher Mesh-Baukasten wie Frankfurt World 2.0; Beschriftungen als 2D-Ebene über `projectPoint`.
 * Licht: Himmel/Boden-Umgebungslicht, eine Sonne mit Schattenkarte, bis zu zehn Punkt-/Spotlichter, Bodenspiegelung, additive Lichtkegel, Leuchten (Bloom).
 */
import {BLUR_FS, BRIGHT_FS, POST_FS} from '../../../world/gl/shaders.ts';
import {type FullCam, normalizeCam, viewProjection, type V3, type WorldCam} from '../../../world/math.ts';
import {type MeshData, STRIDE} from '../../../world/mesh.ts';

/** Materialien (je Material ein eigenes Programm). `strahl` wird additiv gezeichnet. */
export const RM = {matt: 0, licht: 1, leinwand: 2, boden: 3, holz: 4, putz: 5, pflaster: 6, karton: 7, glas: 8, wasser: 9, beton: 10, rasen: 11, metall: 12, stoff: 13, sitze: 14, ziegel: 15, strahl: 16, asphalt: 17} as const;

export type RaumLicht = {
	/** Umgebungslicht von oben/unten (linear, 0–1). */
	oben: V3;
	unten: V3;
	/** Richtung ZUR Sonne, Farbe; `schatten` = Mittelpunkt und halbe Kantenlänge des Schattenbereichs. */
	sonne?: {richtung: V3; farbe: V3; schatten?: {mitte: V3; halb: number}};
	/** Dunst: Farbe, Dichte pro Meter, Höchstwert. */
	dunst: {farbe: V3; dichte: number; max: number};
	/** Hintergrund (Zenit, Horizont, Glühen am Horizont in Blickrichtung `glutAz`). */
	himmel: {zenit: V3; horizont: V3; glut?: V3; glutAz?: number; sterne?: number; wolken?: number};
	/** Punkt- und Spotlichter: Radius in Metern, `richtung`/`kegel` (cos des halben Öffnungswinkels) optional. */
	lampen?: {pos: V3; farbe: V3; radius: number; richtung?: V3; kegel?: number}[];
	/** Spiegelstärke des Bodens 0–1. */
	spiegel?: number;
	bloom?: number;
	saettigung?: number;
};
export type RaumObjekt = {mesh: MeshData; matrix?: Float32Array; /** pro Bild neu erzeugt → nach dem Zeichnen freigeben */ fluechtig?: boolean; /** nicht in der Spiegelung */ ohneSpiegel?: boolean};
export type RaumBild = {cam: WorldCam; t: number; licht: RaumLicht; objekte: RaumObjekt[]; leinwand?: HTMLCanvasElement | null; w: number; h: number};

const ID = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
export const verschiebe = (x: number, y: number, z: number, ry = 0): Float32Array => {
	const c = Math.cos(ry);
	const s = Math.sin(ry);
	return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, x, y, z, 1]);
};

const VS = `#version 300 es
layout(location=0) in vec3 aPos;layout(location=1) in vec3 aNrm;layout(location=2) in vec4 aCol;layout(location=3) in vec4 aFac;layout(location=4) in vec4 aExt;
uniform mat4 uVP;uniform mat4 uModel;uniform float uMirror;
out vec3 vPos;out vec3 vNrm;out vec3 vCol;out vec2 vUV;flat out vec2 vWH;flat out vec4 vExt;
void main(){vec4 w=uModel*vec4(aPos,1.);vPos=w.xyz;vNrm=mat3(uModel)*aNrm;vCol=pow(aCol.rgb/255.,vec3(2.));vUV=aFac.xy/50.;vWH=aFac.zw/50.;vExt=aExt/255.;gl_Position=uVP*vec4(w.x,w.y*uMirror,w.z,1.);}`;
const TIEFE_FS = `#version 300 es
precision highp float;void main(){}`;
const VOLL_VS = `#version 300 es
out vec2 vP;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vP=p;gl_Position=vec4(p,0.9999,1.);}`;

const GEMEINSAM = `precision highp float;precision highp int;precision highp sampler2DShadow;
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
uniform vec3 uEye;uniform vec3 uZen;uniform vec3 uHor;uniform vec4 uGlut;uniform vec2 uHim;uniform float uT;
vec3 himmel(vec3 d){float e=max(d.y,0.);vec3 c=mix(uHor,uZen,1.-exp(-e*3.2));float az=dot(normalize(vec2(d.x,d.z)+1e-5),vec2(sin(uGlut.w),cos(uGlut.w)));
  c+=uGlut.rgb*exp(-e*5.)*(.35+.65*smoothstep(-.2,1.,az));
  if(uHim.y>.01&&d.y>0.){vec2 q=vec2(d.x,d.z)/(d.y+.22);float cl=vn(q*1.3+uT*.002)*.6+vn(q*2.9)*.3+vn(q*6.1)*.12;c=mix(c,c*1.25+uGlut.rgb*.4,smoothstep(.5,.78,cl)*uHim.y*smoothstep(.02,.2,d.y));}
  if(uHim.x>.01&&d.y>.05){vec2 sp=vec2(atan(d.x,d.z)*64.,d.y*64.);vec2 i=floor(sp);vec2 o=fract(sp)-.5;c+=vec3(.8,.88,1.)*step(.94,h21(i))*exp(-dot(o,o)*90.)*uHim.x*(1.-smoothstep(.45,.75,d.y));}
  return c;}
`;
const HIMMEL_FS = `#version 300 es
${GEMEINSAM}
in vec2 vP;uniform vec3 uR;uniform vec3 uU;uniform vec3 uF;uniform vec4 uProj;uniform vec2 uSize;uniform float uMirror;out vec4 o;
void main(){vec2 px=vec2((vP.x*.5+.5)*uSize.x,(.5-vP.y*.5)*uSize.y);vec3 d=normalize(uF+uR*(px.x-uProj.y)/uProj.x-uU*(px.y-uProj.z)/uProj.x);d.y*=uMirror;o=vec4(himmel(d),0.);}`;

const N_LAMPEN = 10;
const haupt = (mat: number) => `#version 300 es
#define MATERIAL ${mat}
${GEMEINSAM}
in vec3 vPos;in vec3 vNrm;in vec3 vCol;in vec2 vUV;flat in vec2 vWH;flat in vec4 vExt;
uniform vec3 uOben;uniform vec3 uUnten;uniform vec3 uSonne;uniform vec3 uSonneF;uniform vec4 uDunst;uniform float uDMax;
uniform vec4 uLP[${N_LAMPEN}];uniform vec4 uLF[${N_LAMPEN}];uniform vec4 uLR[${N_LAMPEN}];uniform int uLN;
uniform sampler2D uBild;uniform sampler2D uSpiegel;uniform float uSpiegelK;uniform vec2 uSize;uniform sampler2DShadow uSch;uniform mat4 uSchM;uniform float uSchOn;
out vec4 o;
float schatten(vec3 p,vec3 n){if(uSchOn<.5)return 1.;vec3 s=(uSchM*vec4(p+n*.05,1.)).xyz*.5+.5;if(s.x<.002||s.x>.998||s.y<.002||s.y>.998||s.z>1.)return 1.;s.z-=.0011;float t=1./2048.,r=0.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)r+=texture(uSch,s+vec3(float(x),float(y),0.)*t*1.1);return r/9.;}
float kante(vec2 uv,vec2 wh,float b){vec2 q=min(uv,wh-uv);vec2 w=fwidth(uv)+1e-4;return clamp(min(q.x/(b+w.x),q.y/(b+w.y)),0.,1.);}
void main(){
  const int m=MATERIAL;vec3 N=normalize(vNrm);vec3 V=normalize(uEye-vPos);if(dot(N,V)<0.)N=-N;
  vec3 b=vCol;float gl=0.;vec3 em=vec3(0.);float glanz=0.,gk=24.;float seed=vExt.y;float stark=vExt.w;float dist=length(uEye-vPos);
  if(m==4){float g=vn(vec2(vUV.x*1.4+seed*37.,vUV.y*34.));b*=.72+.5*g;b*=.8+.2*kante(vUV,vWH,.03);}
  if(m==5){b*=.9+.16*vn(vUV*2.3+seed*50.)+.05*vn(vUV*19.);b*=mix(.8,1.,smoothstep(0.,.5,min(vUV.x,vWH.x-vUV.x)+.2));}
  if(m==6){vec2 q=vPos.xz*2.6;q.x+=.5*mod(floor(q.y),2.);vec2 i=floor(q),f=fract(q)-.5;float r=h21(i);vec2 e=abs(f)-.40-.05*r;float w=max(fwidth(q.x),fwidth(q.y));float st=1.-smoothstep(0.,.10+w,max(e.x,e.y)+.02);float fern=smoothstep(.25,1.1,w);
    b*=mix(mix(.42,.86+.34*r,st),.8,fern);N=normalize(N+vec3(f.x,0.,f.y)*.55*st*(1.-fern));glanz=.10;}
  if(m==7){float k=kante(vUV,vWH,.03);b*=.66+.34*k;b*=.92+.14*vn(vUV*6.+seed*90.);}
  if(m==8){ // Glasfassade: Raster vWH-unabhaengig (2,4 m × 3,2 m), beleuchtete Felder nach seed
    vec2 q=vUV/vec2(2.4,3.2);vec2 i=floor(q),f=fract(q);vec2 w=fwidth(q)+1e-4;float fr=1.-clamp(min(min(f.x,1.-f.x)/(.05+w.x),min(f.y,1.-f.y)/(.05+w.y)),0.,1.);float an=step(1.-stark,h21(i+seed*91.));
    vec3 R=reflect(-V,N);vec3 g=mix(b*.5,himmel(vec3(R.x,abs(R.y),R.z)),.55);vec3 warm=mix(vec3(1.,.78,.5),vec3(.8,.9,1.),step(.62,h21(i.yx+seed*13.)));float h=.45+.55*h21(i*1.7);
    b=mix(g,b*.35,fr);em=warm*an*h*(1.-fr)*(.55+.45*smoothstep(0.,1.,f.y));gl=an*h*.45*(1.-fr);glanz=.35;gk=60.;}
  if(m==10){b*=.84+.2*vn(vPos.xy*.7+vPos.zx*.6)+.08*vn(vPos.zy*5.);vec2 q=abs(fract(vUV/vec2(2.4,1.2))-.5);float w=max(fwidth(vUV.x),fwidth(vUV.y));b*=1.-.22*smoothstep(.49-w*.4,.5,max(q.x,q.y))*(1.-smoothstep(.1,.5,w));}
  if(m==11){float s=step(.5,fract(vPos.x/10.5));b*=mix(.86,1.12,s)*(.9+.2*vn(vPos.xz*3.));}
  if(m==12){glanz=.6;gk=34.;b*=.92+.12*vn(vUV*4.);}
  if(m==13){float s=step(.5,fract(vUV.x/.5));b=mix(b,vec3(.86,.80,.68),s);}
  if(m==14){vec2 q=vec2(vUV.x/.55,vUV.y/.85);vec2 f=fract(q);float w=max(fwidth(q.x),fwidth(q.y));float st=smoothstep(.08,.2,f.x)*smoothstep(.1,.35,f.y);b*=mix(mix(.35,1.2,st),.82,smoothstep(.35,1.,w))*(.86+.28*h21(floor(q)));}
  if(m==15){vec2 q=vec2(vUV.x/.34,vUV.y/.30);q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q);float w=max(fwidth(q.x),fwidth(q.y));b*=mix((.62+.5*f.y)*(.84+.3*h21(floor(q))),.92,smoothstep(.4,1.2,w));}
  if(m==17){b*=.88+.18*vn(vPos.xz*.35)+.08*vn(vPos.xz*5.);}
  if(m==1){o=vec4(b*(.6+stark*1.9),.35+stark*.65);vec3 f=uDunst.rgb;float k=min(uDMax,1.-exp(-dist*uDunst.a));o.rgb=mix(o.rgb,f,k*.6);return;}
  if(m==16){float fr=abs(dot(N,V));float a=pow(fr,1.6)*pow(max(0.,1.-vUV.y/max(vWH.y,.01)),1.35)*stark;o=vec4(b*a,a*.35);return;}
  if(m==2){vec2 uv=vec2(vUV.x/vWH.x,1.-vUV.y/vWH.y);vec3 c=pow(texture(uBild,uv).rgb,vec3(1.45));float win=.72+.28*abs(dot(N,V));vec2 r=min(vUV,vWH-vUV);float ra=smoothstep(0.,.18,r.y);o=vec4(c*win*1.42*ra,dot(c,vec3(.34))*.55);
    float k=min(uDMax,1.-exp(-dist*uDunst.a));o.rgb=mix(o.rgb,uDunst.rgb,k*.4);return;}
  float ndl=max(0.,dot(N,uSonne));float sh=1.;
#if MATERIAL!=8
  if(ndl>0.)sh=schatten(vPos,N);
#endif
  vec3 L=mix(uUnten,uOben,N.y*.5+.5)+uSonneF*ndl*sh;vec3 sp=vec3(0.);
  if(glanz>0.){vec3 H=normalize(V+uSonne);sp+=uSonneF*pow(max(dot(N,H),0.),gk)*sh;}
  for(int i=0;i<uLN;i++){vec3 l=uLP[i].xyz-vPos;float d=length(l);l/=d;float a=max(0.,1.-d/uLP[i].w);a=a*a/(1.+d*d*.012);float k=uLR[i].w;if(k>0.)a*=smoothstep(k,mix(k,1.,.45),dot(-l,uLR[i].xyz));
    float n=dot(N,l);L+=uLF[i].rgb*a*max(0.,n*.86+.14);if(glanz>0.||m==3||m==17){vec3 H=normalize(V+l);sp+=uLF[i].rgb*a*pow(max(dot(N,H),0.),m==3||m==17?70.:gk);}}
  vec3 c=b*L+sp*max(glanz,m==3||m==17?.35:0.)+em;
  if((m==3||m==17||m==9)&&uSpiegelK>.01){vec2 uv=gl_FragCoord.xy/uSize;float rau=m==9?1.6:.9;float un=vn(vPos.xz*3.1+(m==9?uT*.05:0.))-.5;vec3 r=vec3(0.);float ws=0.;
    for(int i=0;i<6;i++){float k=float(i);float w=exp(-k*.42);float s=(k*.0042+.0012)*rau;r+=texture(uSpiegel,clamp(uv+vec2(un*.006*rau*(k*.5+.4),-s*(1.+un)),.002,.998)).rgb*w;r+=texture(uSpiegel,clamp(uv+vec2(-un*.006*rau*(k*.5+.4),s*.7),.002,.998)).rgb*w;ws+=2.*w;}
    float f=mix(.22,1.,pow(1.-max(dot(N,V),0.),2.6))*uSpiegelK;c=mix(c,c*.5+r/ws,f);}
  float kd=min(uDMax,1.-exp(-dist*uDunst.a));c=mix(c,uDunst.rgb,kd);
  o=vec4(c,gl);
}`;

type Prog = {p: WebGLProgram; u: Record<string, WebGLUniformLocation | null>};
type Buf = {vao: WebGLVertexArrayObject; vb: WebGLBuffer; ib: WebGLBuffer; teile: {mat: number; von: number; n: number}[]};

export class RaumRenderer {
	readonly canvas = document.createElement('canvas');
	private gl: WebGL2RenderingContext;
	private progs = new Map<number, Prog>();
	private himmel: Prog;
	private tiefe: Prog;
	private bright: Prog;
	private blur: Prog;
	private post: Prog;
	private buf = new WeakMap<MeshData, Buf>();
	private bild: WebGLTexture;
	private leer: WebGLTexture;
	private schTex: WebGLTexture;
	private schFb: WebGLFramebuffer;
	private leerVao: WebGLVertexArrayObject;
	private z: null | {w: number; h: number; ms: WebGLFramebuffer; col: WebGLTexture; colFb: WebGLFramebuffer; sp: WebGLTexture; spFb: WebGLFramebuffer; b: {t: WebGLTexture; f: WebGLFramebuffer; w: number; h: number}[]} = null;

	constructor() {
		const gl = this.canvas.getContext('webgl2', {antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
		if (!gl) throw new Error('Folge #44 braucht WebGL 2 (config/videos.json → "welt": "v2" setzt den passenden Renderer).');
		this.gl = gl;
		this.himmel = this.prog(VOLL_VS, HIMMEL_FS);
		this.tiefe = this.prog(VS, TIEFE_FS);
		this.bright = this.prog(VOLL_VS, BRIGHT_FS);
		this.blur = this.prog(VOLL_VS, BLUR_FS);
		this.post = this.prog(VOLL_VS, POST_FS);
		this.bild = this.tex(4, 4, gl.LINEAR);
		this.leer = this.tex(4, 4, gl.LINEAR);
		this.leerVao = gl.createVertexArray() as WebGLVertexArrayObject;
		this.schTex = gl.createTexture() as WebGLTexture;
		gl.bindTexture(gl.TEXTURE_2D, this.schTex);
		gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, 2048, 2048, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
		for (const [k, v] of [
			[gl.TEXTURE_MIN_FILTER, gl.LINEAR],
			[gl.TEXTURE_MAG_FILTER, gl.LINEAR],
			[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
			[gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
			[gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE],
			[gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL],
		])
			gl.texParameteri(gl.TEXTURE_2D, k, v);
		this.schFb = gl.createFramebuffer() as WebGLFramebuffer;
		gl.bindFramebuffer(gl.FRAMEBUFFER, this.schFb);
		gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.schTex, 0);
		gl.drawBuffers([gl.NONE]);
	}

	private prog(vs: string, fs: string): Prog {
		const gl = this.gl;
		const p = gl.createProgram() as WebGLProgram;
		for (const [t, s] of [
			[gl.VERTEX_SHADER, vs],
			[gl.FRAGMENT_SHADER, fs],
		] as const) {
			const x = gl.createShader(t) as WebGLShader;
			gl.shaderSource(x, s);
			gl.compileShader(x);
			if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(`Raum-Shader: ${gl.getShaderInfoLog(x)}`);
			gl.attachShader(p, x);
		}
		gl.linkProgram(p);
		if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`Raum-Shader-Link: ${gl.getProgramInfoLog(p)}`);
		const u: Prog['u'] = {};
		const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number;
		for (let i = 0; i < n; i++) {
			const a = gl.getActiveUniform(p, i);
			if (a) u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name);
		}
		return {p, u};
	}

	private tex(w: number, h: number, filter: number): WebGLTexture {
		const gl = this.gl;
		const t = gl.createTexture() as WebGLTexture;
		gl.bindTexture(gl.TEXTURE_2D, t);
		gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
		return t;
	}

	private lade(m: MeshData): Buf {
		const da = this.buf.get(m);
		if (da) return da;
		const gl = this.gl;
		const vao = gl.createVertexArray() as WebGLVertexArrayObject;
		gl.bindVertexArray(vao);
		const vb = gl.createBuffer() as WebGLBuffer;
		gl.bindBuffer(gl.ARRAY_BUFFER, vb);
		gl.bufferData(gl.ARRAY_BUFFER, m.vert, gl.STATIC_DRAW);
		for (const [i, n, t, norm, o] of [
			[0, 3, gl.FLOAT, false, 0],
			[1, 3, gl.BYTE, true, 12],
			[2, 4, gl.UNSIGNED_BYTE, false, 16],
			[3, 4, gl.SHORT, false, 20],
			[4, 4, gl.UNSIGNED_BYTE, false, 28],
		] as const) {
			gl.enableVertexAttribArray(i);
			gl.vertexAttribPointer(i, n, t, norm, STRIDE, o);
		}
		const mat = (i: number) => m.vert[m.idx[i] * STRIDE + 19];
		const gruppen = new Map<number, number[]>();
		for (let i = 0; i < m.idx.length; i += 3) {
			const k = mat(i);
			const g = gruppen.get(k);
			if (g) g.push(m.idx[i], m.idx[i + 1], m.idx[i + 2]);
			else gruppen.set(k, [m.idx[i], m.idx[i + 1], m.idx[i + 2]]);
		}
		const idx = new Uint32Array(m.idx.length);
		const teile: Buf['teile'] = [];
		let von = 0;
		for (const k of [...gruppen.keys()].sort((a, b) => a - b)) {
			const g = gruppen.get(k) as number[];
			idx.set(g, von);
			teile.push({mat: k, von, n: g.length});
			von += g.length;
		}
		const ib = gl.createBuffer() as WebGLBuffer;
		gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
		gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
		gl.bindVertexArray(null);
		const b = {vao, vb, ib, teile};
		this.buf.set(m, b);
		return b;
	}

	private frei(m: MeshData) {
		const b = this.buf.get(m);
		if (!b) return;
		this.gl.deleteVertexArray(b.vao);
		this.gl.deleteBuffer(b.vb);
		this.gl.deleteBuffer(b.ib);
		this.buf.delete(m);
	}

	private ziele(w: number, h: number) {
		if (this.z && this.z.w === w && this.z.h === h) return this.z;
		const gl = this.gl;
		const fb = (f: () => void) => {
			const x = gl.createFramebuffer() as WebGLFramebuffer;
			gl.bindFramebuffer(gl.FRAMEBUFFER, x);
			f();
			if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('Raum: Framebuffer unvollständig');
			return x;
		};
		const rb = (fmt: number, s: number, ww: number, hh: number) => {
			const r = gl.createRenderbuffer() as WebGLRenderbuffer;
			gl.bindRenderbuffer(gl.RENDERBUFFER, r);
			gl.renderbufferStorageMultisample(gl.RENDERBUFFER, s, fmt, ww, hh);
			return r;
		};
		const c = rb(gl.RGBA8, 4, w, h);
		const d = rb(gl.DEPTH_COMPONENT24, 4, w, h);
		const ms = fb(() => {
			gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c);
			gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d);
		});
		const ziel = (t: WebGLTexture) => fb(() => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0));
		const col = this.tex(w, h, gl.LINEAR);
		const colFb = ziel(col);
		const sp = this.tex(w >> 1, h >> 1, gl.LINEAR);
		const sd = rb(gl.DEPTH_COMPONENT24, 0, w >> 1, h >> 1);
		const spFb = fb(() => {
			gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sp, 0);
			gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, sd);
		});
		const b = [4, 4, 12, 12].map((k) => {
			const bw = Math.max(2, Math.round(w / k));
			const bh = Math.max(2, Math.round(h / k));
			const t = this.tex(bw, bh, gl.LINEAR);
			return {t, f: ziel(t), w: bw, h: bh};
		});
		this.z = {w, h, ms, col, colFb, sp, spFb, b};
		return this.z;
	}

	private uniforms(p: Prog, a: RaumBild, cam: FullCam, vp: Float32Array, mirror: number, spiegelK: number, schM: Float32Array | null) {
		const gl = this.gl;
		const l = a.licht;
		const u = p.u;
		gl.useProgram(p.p);
		const v3 = (n: string, v: readonly number[]) => u[n] && gl.uniform3f(u[n], v[0], v[1], v[2]);
		v3('uEye', [cam.x, cam.y, cam.z]);
		v3('uZen', l.himmel.zenit);
		v3('uHor', l.himmel.horizont);
		if (u.uGlut) gl.uniform4f(u.uGlut, ...(l.himmel.glut ?? [0, 0, 0]), l.himmel.glutAz ?? 0);
		if (u.uHim) gl.uniform2f(u.uHim, l.himmel.sterne ?? 0, l.himmel.wolken ?? 0);
		if (u.uT) gl.uniform1f(u.uT, a.t);
		if (u.uVP) gl.uniformMatrix4fv(u.uVP, false, vp);
		if (u.uMirror) gl.uniform1f(u.uMirror, mirror);
		v3('uOben', l.oben);
		v3('uUnten', l.unten);
		const s = l.sonne;
		const r = s ? Math.hypot(...s.richtung) : 1;
		v3('uSonne', s ? s.richtung.map((x) => x / r) : [0, 1, 0]);
		v3('uSonneF', s ? s.farbe : [0, 0, 0]);
		if (u.uDunst) gl.uniform4f(u.uDunst, ...l.dunst.farbe, l.dunst.dichte);
		if (u.uDMax) gl.uniform1f(u.uDMax, l.dunst.max);
		const L = (l.lampen ?? []).slice(0, N_LAMPEN);
		if (u.uLN) gl.uniform1i(u.uLN, L.length);
		if (L.length && u.uLP) {
			gl.uniform4fv(u.uLP, new Float32Array(L.flatMap((q) => [...q.pos, q.radius])));
			gl.uniform4fv(u.uLF, new Float32Array(L.flatMap((q) => [...q.farbe, 1])));
			gl.uniform4fv(u.uLR, new Float32Array(L.flatMap((q) => {
				const d = q.richtung ?? [0, -1, 0];
				const n = Math.hypot(...d) || 1;
				return [d[0] / n, d[1] / n, d[2] / n, q.richtung ? (q.kegel ?? 0.8) : 0];
			})));
		}
		if (u.uSize) gl.uniform2f(u.uSize, a.w, a.h);
		if (u.uSpiegelK) gl.uniform1f(u.uSpiegelK, spiegelK);
		if (u.uSchOn) gl.uniform1f(u.uSchOn, schM ? 1 : 0);
		if (u.uSchM && schM) gl.uniformMatrix4fv(u.uSchM, false, schM);
		const tx = (n: string, i: number, t: WebGLTexture) => {
			gl.activeTexture(gl.TEXTURE0 + i);
			gl.bindTexture(gl.TEXTURE_2D, t);
			if (u[n]) gl.uniform1i(u[n], i);
		};
		tx('uBild', 0, this.bild);
		tx('uSpiegel', 1, mirror < 0 || !this.z ? this.leer : this.z.sp);
		tx('uSch', 2, this.schTex);
		gl.activeTexture(gl.TEXTURE0);
	}

	private koerper(a: RaumBild, cam: FullCam, vp: Float32Array, mirror: number, spiegelK: number, schM: Float32Array | null) {
		const gl = this.gl;
		const teile: {mat: number; b: Buf; von: number; n: number; m: Float32Array}[] = [];
		for (const o of a.objekte) {
			if (mirror < 0 && o.ohneSpiegel) continue;
			const b = this.lade(o.mesh);
			for (const t of b.teile) if (!(mirror < 0 && (t.mat === RM.boden || t.mat === RM.asphalt || t.mat === RM.wasser || t.mat === RM.pflaster))) teile.push({mat: t.mat, b, von: t.von, n: t.n, m: o.matrix ?? ID});
		}
		teile.sort((x, y) => x.mat - y.mat);
		const zeichne = (strahl: boolean) => {
			let letzt = -1;
			let p: Prog | null = null;
			for (const t of teile) {
				if ((t.mat === RM.strahl) !== strahl) continue;
				if (t.mat !== letzt) {
					p = this.progs.get(t.mat) ?? null;
					if (!p) this.progs.set(t.mat, (p = this.prog(VS, haupt(t.mat))));
					this.uniforms(p, a, cam, vp, mirror, spiegelK, schM);
					letzt = t.mat;
				}
				gl.uniformMatrix4fv((p as Prog).u.uModel, false, t.m);
				gl.bindVertexArray(t.b.vao);
				gl.drawElements(gl.TRIANGLES, t.n, gl.UNSIGNED_INT, t.von * 4);
			}
		};
		zeichne(false);
		// Hintergrund dort, wo nichts davor steht
		const h = this.himmel;
		this.uniforms(h, a, cam, vp, mirror, 0, null);
		const D = Math.PI / 180;
		const [cy, sy, cp, sp] = [Math.cos(cam.yaw * D), Math.sin(cam.yaw * D), Math.cos(cam.pitch * D), Math.sin(cam.pitch * D)];
		gl.uniform3f(h.u.uR, cy, 0, -sy);
		gl.uniform3f(h.u.uU, sy * sp, cp, cy * sp);
		gl.uniform3f(h.u.uF, sy * cp, -sp, cy * cp);
		gl.uniform4f(h.u.uProj, cam.f, cam.cx, cam.cy, 0);
		gl.bindVertexArray(this.leerVao);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
		gl.enable(gl.BLEND);
		gl.blendFunc(gl.ONE, gl.ONE);
		gl.depthMask(false);
		zeichne(true);
		gl.depthMask(true);
		gl.disable(gl.BLEND);
	}

	render(a: RaumBild) {
		const gl = this.gl;
		if (this.canvas.width !== a.w || this.canvas.height !== a.h) {
			this.canvas.width = a.w;
			this.canvas.height = a.h;
		}
		const cam = normalizeCam(a.cam);
		const z = this.ziele(a.w, a.h);
		const vp = viewProjection(cam, a.w, a.h, 0.12, 900);
		gl.enable(gl.DEPTH_TEST);
		gl.depthFunc(gl.LEQUAL);
		gl.disable(gl.CULL_FACE);
		if (a.leinwand) {
			gl.bindTexture(gl.TEXTURE_2D, this.bild);
			gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
			gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, a.leinwand);
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
			gl.generateMipmap(gl.TEXTURE_2D);
		}
		// Schattenkarte
		let schM: Float32Array | null = null;
		const s = a.licht.sonne;
		if (s?.schatten) {
			schM = sonnenMatrix(s.richtung, s.schatten.mitte, s.schatten.halb);
			gl.bindFramebuffer(gl.FRAMEBUFFER, this.schFb);
			gl.viewport(0, 0, 2048, 2048);
			gl.clear(gl.DEPTH_BUFFER_BIT);
			gl.useProgram(this.tiefe.p);
			gl.uniformMatrix4fv(this.tiefe.u.uVP, false, schM);
			gl.uniform1f(this.tiefe.u.uMirror, 1);
			for (const o of a.objekte) {
				const b = this.lade(o.mesh);
				gl.uniformMatrix4fv(this.tiefe.u.uModel, false, o.matrix ?? ID);
				gl.bindVertexArray(b.vao);
				for (const t of b.teile) if (t.mat !== RM.strahl && t.mat !== RM.pflaster && t.mat !== RM.licht) gl.drawElements(gl.TRIANGLES, t.n, gl.UNSIGNED_INT, t.von * 4);
			}
		}
		const sk = a.licht.spiegel ?? 0;
		if (sk > 0.01) {
			gl.bindFramebuffer(gl.FRAMEBUFFER, z.spFb);
			gl.viewport(0, 0, a.w >> 1, a.h >> 1);
			gl.clear(gl.DEPTH_BUFFER_BIT);
			this.koerper(a, cam, vp, -1, 0, null);
		}
		gl.bindFramebuffer(gl.FRAMEBUFFER, z.ms);
		gl.viewport(0, 0, a.w, a.h);
		gl.clear(gl.DEPTH_BUFFER_BIT);
		this.koerper(a, cam, vp, 1, sk, schM);
		gl.bindFramebuffer(gl.READ_FRAMEBUFFER, z.ms);
		gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, z.colFb);
		gl.blitFramebuffer(0, 0, a.w, a.h, 0, 0, a.w, a.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
		gl.disable(gl.DEPTH_TEST);
		gl.bindVertexArray(this.leerVao);
		const voll = (p: Prog, f: WebGLFramebuffer | null, w: number, h: number) => {
			gl.useProgram(p.p);
			gl.bindFramebuffer(gl.FRAMEBUFFER, f);
			gl.viewport(0, 0, w, h);
			gl.activeTexture(gl.TEXTURE0);
		};
		const [b0, b1, b2, b3] = z.b;
		voll(this.bright, b0.f, b0.w, b0.h);
		gl.bindTexture(gl.TEXTURE_2D, z.col);
		gl.uniform1i(this.bright.u.uTex, 0);
		gl.uniform2f(this.bright.u.uPx, 1 / a.w, 1 / a.h);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
		const weich = (von: typeof b0, nach: typeof b0, dx: number, dy: number) => {
			voll(this.blur, nach.f, nach.w, nach.h);
			gl.bindTexture(gl.TEXTURE_2D, von.t);
			gl.uniform1i(this.blur.u.uTex, 0);
			gl.uniform2f(this.blur.u.uDir, dx / von.w, dy / von.h);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
		};
		weich(b0, b1, 1, 0);
		weich(b1, b0, 0, 1);
		weich(b0, b2, 1.5, 0);
		weich(b2, b3, 0, 1.4);
		weich(b3, b2, 1.4, 0);
		weich(b2, b3, 0, 2.2);
		weich(b3, b2, 2.2, 0);
		voll(this.post, null, a.w, a.h);
		gl.bindTexture(gl.TEXTURE_2D, z.col);
		gl.uniform1i(this.post.u.uTex, 0);
		gl.activeTexture(gl.TEXTURE1);
		gl.bindTexture(gl.TEXTURE_2D, b0.t);
		gl.uniform1i(this.post.u.uB1, 1);
		gl.activeTexture(gl.TEXTURE2);
		gl.bindTexture(gl.TEXTURE_2D, b2.t);
		gl.uniform1i(this.post.u.uB2, 2);
		gl.uniform1f(this.post.u.uBloom, a.licht.bloom ?? 0.8);
		gl.uniform1f(this.post.u.uSatP, a.licht.saettigung ?? 1.05);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
		gl.activeTexture(gl.TEXTURE0);
		for (const o of a.objekte) if (o.fluechtig) this.frei(o.mesh);
	}
}

/** Orthografische Sicht der Sonne auf einen Würfel um `m` (halbe Kante `h`). */
const sonnenMatrix = (zur: V3, m: V3, h: number): Float32Array => {
	const n = Math.hypot(...zur);
	const f = zur.map((x) => -x / n) as V3;
	const rl = Math.hypot(f[2], f[0]) || 1;
	const r: V3 = [f[2] / rl, 0, -f[0] / rl];
	const u: V3 = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]];
	const d = (v: V3) => v[0] * m[0] + v[1] * m[1] + v[2] * m[2];
	const t = h * 3;
	return new Float32Array([r[0] / h, u[0] / h, f[0] / t, 0, r[1] / h, u[1] / h, f[1] / t, 0, r[2] / h, u[2] / h, f[2] / t, 0, -d(r) / h, -d(u) / h, -d(f) / t, 1]);
};
