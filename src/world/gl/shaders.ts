/**
 * GLSL-Shader der Frankfurt World 2.0 (WebGL 2, ohne Zusatzbibliothek). Illustrationsstil: flache Farbflächen, feine Lichtkanten,
 * analytisch gefilterte Fensterraster (kein Flimmern in der Ferne), Tiefenstaffelung durch Dunst.
 */

const COMMON = `
precision highp float;
precision highp int;
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
`;

const LIGHT_UNIFORMS = `
uniform vec3 uEye;uniform vec3 uSun;uniform vec3 uSunCol;uniform vec3 uUp;uniform vec3 uSide;uniform vec3 uDown;
uniform vec3 uFogCol;uniform vec2 uFog;uniform vec3 uZen;uniform vec3 uMid;uniform vec3 uHor;uniform vec3 uGlow;uniform vec3 uGlowP;
uniform float uWin;uniform float uLamp;uniform float uFlood;uniform vec4 uEdge;uniform float uT;uniform float uSat;
vec3 skyCol(vec3 d){
  float e=max(d.y,0.);
  vec3 c=mix(uHor,uMid,smoothstep(0.,.2,e));c=mix(c,uZen,smoothstep(.12,.62,e));
  float az=dot(normalize(vec2(d.x,d.z)+1e-5),normalize(vec2(uSun.x,uSun.z)*uGlowP.z+vec2(-.8,.45)*(1.-uGlowP.z)));
  float g=exp(-e/uGlowP.y)*(.42+.58*smoothstep(-.4,1.,az));
  return c+(uGlow-c*.55)*g*uGlowP.x;
}
vec3 horizon(vec3 d){return mix(uFogCol,skyCol(normalize(vec3(d.x,.03,d.z))),.55)*.94;}
vec3 fogged(vec3 c,vec3 p,float keep){
  vec3 v=p-uEye;float d=length(v);float hk=exp(-max(p.y,0.)/420.);
  float f=min(uFog.y,1.-exp(-pow(d*uFog.x*1.35,1.25)*mix(.62,1.,hk)));
  vec3 fc=mix(uFogCol,skyCol(normalize(vec3(v.x,abs(v.y)*.4+.02*d,v.z))),.45);
  c=mix(c,fc,f*(1.-keep));
#ifdef OHNE_FERNE
  return c;
#else
  return mix(c,horizon(v/d),smoothstep(2600.,9500.,d)*.97);
#endif
}
`;

export const MAIN_VS = `#version 300 es
invariant gl_Position;
layout(location=0) in vec3 aPos;layout(location=1) in vec3 aNrm;layout(location=2) in vec4 aCol;layout(location=3) in vec4 aFac;layout(location=4) in vec4 aExt;
uniform mat4 uVP;uniform mat4 uModel;uniform float uMirror;
out vec3 vPos;out vec3 vNrm;flat out vec4 vCol;out vec2 vUV;flat out vec2 vWH;flat out vec4 vExt;
void main(){
  vec4 w=uModel*vec4(aPos,1.);vPos=w.xyz;vNrm=mat3(uModel)*aNrm;vCol=aCol;vUV=aFac.xy/50.;vWH=aFac.zw/50.;vExt=aExt;
  gl_Position=uVP*vec4(w.x,w.y*uMirror,w.z,1.);
}`;

export const DEPTH_FS = `#version 300 es
precision highp float;void main(){}`;

/**
 * Hauptshader als Programmvarianten: SwiftShader (Software-WebGL auf dem Render-Server) rechnet in einem Universal-Shader IMMER alle Materialzweige,
 * auch die nicht zutreffenden (gemessen 3,2 s je Bild). Deshalb je Material ein eigenes Programm; `nah` = Fensterdetails (nur wo sie rechnerisch > 0 sind),
 * `ferne` = Überblendung in den Horizont (ab 2.600 m), `schatten` = Schattenkarte. Alle Varianten liefern für ihren Bereich dasselbe Bild.
 */
export const mainFs = (mat: number, nah: boolean, ferne: boolean, schatten: boolean) =>
	MAIN_FS.replace('#version 300 es\n', `#version 300 es\n#define MATERIAL ${mat}\n#define NAH ${nah ? 1 : 0}\n#define SCHATTEN ${schatten ? 1 : 0}\n${ferne ? '' : '#define OHNE_FERNE\n'}`);
const MAIN_FS = `#version 300 es
${COMMON}
precision highp sampler2D;precision highp sampler2DShadow;
in vec3 vPos;in vec3 vNrm;flat in vec4 vCol;in vec2 vUV;flat in vec2 vWH;flat in vec4 vExt;
uniform sampler2D uStyles;uniform sampler2DShadow uShadow;uniform mat4 uShadowM;uniform float uShadowOn;uniform vec3 uGrass;
${LIGHT_UNIFORMS}
out vec4 o;
// Integral eines Rechteckpulses (0..1 je Periode, an zwischen a und b) → exakt gefilterte Fenster in jeder Entfernung
float pulse(float x,float a,float b,float w){float x0=x-.5*w,x1=x+.5*w,s=b-a;return clamp((floor(x1)*s+clamp(fract(x1)-a,0.,s)-floor(x0)*s-clamp(fract(x0)-a,0.,s))/w,0.,1.);}
float shadow(vec3 p,vec3 n){
  if(uShadowOn<.01)return 1.;
  vec4 q=uShadowM*vec4(p+n*1.6,1.);vec3 s=q.xyz*.5+.5;
  if(s.x<.001||s.x>.999||s.y<.001||s.y>.999||s.z>1.)return 1.;
  s.z-=.0012;float t=1./4096.,r=0.;
  r+=texture(uShadow,s+vec3(-t,-t,0.)*.8);r+=texture(uShadow,s+vec3(t,-t,0.)*.8);r+=texture(uShadow,s+vec3(-t,t,0.)*.8);r+=texture(uShadow,s+vec3(t,t,0.)*.8);
  return mix(1.,r*.25,uShadowOn);
}
void main(){
  const int mat=MATERIAL;
  vec3 N=normalize(vNrm);vec3 V=normalize(uEye-vPos);if(dot(N,V)<0.&&mat!=1)N=-N;
  vec3 base=pow(vCol.rgb/255.,vec3(1.5));base=mix(vec3(dot(base,vec3(.3,.59,.11))),base,.86);
  float glow=0.;vec3 emi=vec3(0.);
  float seed=vExt.y;float flood=vExt.z/255.;float extra=vExt.w/255.;
  float sh=1.;
  float ndl=max(0.,dot(N,uSun));
#if SCHATTEN==1
  if(ndl>0.&&mat!=3)sh=shadow(vPos,N);
#endif
  vec3 amb=N.y>=0.?mix(uSide,uUp,N.y):mix(uSide,uDown,-N.y);
  // bodennahe Verschattung (Strassenschlucht) und warmes Stadtlicht von unten
  float ao=mix(.66,1.,smoothstep(0.,16.,vPos.y-5.));
  if(mat==1){
    vec4 s0=texelFetch(uStyles,ivec2(0,int(vExt.x)),0),s1=texelFetch(uStyles,ivec2(1,int(vExt.x)),0),s2=texelFetch(uStyles,ivec2(2,int(vExt.x)),0),s3=texelFetch(uStyles,ivec2(3,int(vExt.x)),0);
    float W=max(vWH.x,.01),H=max(vWH.y,.01);
    float plinth=min(s1.x,H*.5);
    float nx=max(1.,floor(W/s0.x+.5)),bw=W/nx;float ny=max(1.,floor((H-plinth)/s0.y+.5)),fh=(H-plinth)/ny;
    float su=vUV.x/bw,sv=(vUV.y-plinth)/fh;
    float wu=max(fwidth(su),1e-4),wv=max(fwidth(sv),1e-4);
    float a0=.5-s0.z*.5,a1=.5+s0.z*.5,b0=.5-s0.w*.46,b1=b0+s0.w;
    vec2 id=vec2(floor(su),floor(sv));vec2 f=vec2(fract(su),fract(sv));
    bool shop=extra>.02&&id.y<.5&&sv>-.05;
    if(shop){a0=.07;a1=.93;b0=.1;b1=.84;}
    float inside=step(0.,sv+wv*.5)*step(0.,W-1.25);
    float mu=pulse(su,a0,a1,wu),mv=pulse(sv,b0,b1,wv);
    float m=mu*mv*inside;
#if NAH==1
    float detail=1.-smoothstep(.02,.09,max(wu*bw,wv*fh)/ .6);
    if(s3.z>.5&&detail>0.){ // Rundbogen
      vec2 q=vec2((f.x-.5)*bw,(f.y-b1)*fh);float r=(a1-a0)*bw*.5;float ar=smoothstep(0.,wu*bw+.02,r-length(vec2(q.x,max(0.,q.y+r))));
      m*=mix(1.,ar,step(-r,q.y)*step(f.y,b1));
    }
#endif
    // Fassade: Lisenen, Geschossbaender, Sockel
    vec3 wall=base;
    float lis=s3.x*(1.-pulse(su,.1,.9,wu));wall*=1.+lis*.34;
    float bnd=s3.y*(1.-pulse(sv,.09,1.,wv))*step(0.,sv);wall*=1.+bnd*.24;
    wall*=mix(.78,1.,step(plinth,vUV.y+.001));
    wall*=.955+.09*vn(vPos.xz*.21+vPos.y*.17+seed);
#if NAH==1
    // Fensterleibung (Nahansicht)
    if(detail>.02){float rv=pulse(su,a0-.035,a1+.035,wu)*pulse(sv,b0-.03,b1+.03,wv)*inside;wall=mix(wall,wall*1.22+.015,clamp(rv-m,0.,1.)*detail*.8);
      float sill=pulse(su,a0-.06,a1+.06,wu)*pulse(sv,b0-.07,b0-.015,wv)*inside;wall=mix(wall,wall*1.35+.02,sill*detail*.7);}
#endif
    // Glas
    vec3 R=reflect(-V,N);float fr=pow(1.-max(dot(N,V),0.),4.);
    vec3 glassBase=pow(s2.rgb,vec3(1.6))*(amb+uSunCol*ndl*sh*.35);
    float wob=.75+.5*vn(id*vec2(.31,.23)+seed);
    vec3 refl=skyCol(normalize(vec3(R.x,abs(R.y)*.85+.06*wob,R.z)))*mix(.42,1.,smoothstep(-.3,.06,R.y));
    // Spiegelbild der Nachbarschaft: dunkle Silhouetten im unteren Bereich
    refl*=mix(.5,1.,smoothstep(.25,.95,vPos.y/70.+.45*vn(vec2(atan(R.x,R.z)*9.,seed))));
    vec3 glass=mix(glassBase,refl,clamp(s1.w*(.34+.6*fr),0.,1.));
    vec3 Hs=normalize(V+uSun);glass+=uSunCol*pow(max(dot(N,Hs),0.),140.)*sh*s1.w*1.4;
    // Beleuchtete Fenster: je Feld zufaellig, Buerotuerme etagenweise gruppiert; in der Ferne auf den Mittelwert gefiltert
    float sp=floor(s3.w*.5+.01),grp=s3.w-sp*2.;
    float lit=s1.y;float r1=h21(id+vec2(seed*1.7,seed*.31));float r2=h21(vec2(floor(id.x/(4.+floor(4.*h11(id.y+seed)))),id.y)+vec2(seed*3.1,7.));float fl=h11(id.y*1.31+seed*2.7);
    float thr=mix(r1,r2*.75+fl*.25,grp);
    float on=step(thr,lit*(.55+.45*uWin));
    float far=smoothstep(.55,1.5,max(wu,wv));
    float onF=mix(on,lit*.9,far);
    float br=mix(.42+.75*r1*r1+.2*fl,.72,far)*s2.a;
    vec3 warm=mix(vec3(.82,.9,1.),mix(vec3(1.,.7,.37),vec3(1.,.84,.57),h21(id+seed)),step(h21(id.yx+seed*.7),s1.z*.62+.38));
    if(shop){onF=mix(step(.12,r1),.85,far);warm=vec3(1.,.8,.52);br=1.05;}
    float inner=1.;
#if NAH==1
    if(detail>.02){ // Innenraum: Decke heller, Vorhaenge, Sprossen
      vec2 q=vec2((f.x-a0)/(a1-a0),(f.y-b0)/(b1-b0));
      inner=mix(1.,.72+.45*q.y-.35*smoothstep(.75,1.,abs(q.x-.5)*2.)*step(.45,h21(id+3.3)),detail);
      float sprw=(sp>1.5?1.:sp>.5?step(.4,r1):0.);
      float spr=1.-pulse(q.x*2.,.06,.94,wu*2./(a1-a0));spr=max(spr,(1.-pulse(q.y*1.5+.02,.05,.95,wv*1.5/(b1-b0))));
      inner*=1.-.62*spr*sprw*detail;glass*=1.-.35*spr*sprw*detail;
    }
#endif
    vec3 lw=warm*br*inner*mix(1.,1.16,uFlood);
    glass*=mix(1.,.72,uFlood);vec3 dayLit=mix(glass,glass*.4+lw*.92,onF*uWin);
    vec3 wc=wall*(amb*ao+uSunCol*ndl*sh);
    // Anstrahlung (Wahrzeichen) von unten, nach oben auslaufend
    wc+=wall*vec3(1.,.72,.44)*flood*uFlood*(.95-.4*smoothstep(0.,1.,vUV.y/max(H,1.)))*1.15;
    // Schein der Fenster auf die Fassade
    wc+=wall*vec3(1.,.75,.45)*lit*uWin*.10;
    o.rgb=mix(wc,dayLit,m);
    glow=m*onF*uWin*br*.55;
  }else if(mat==3){
    float d=mix(max(uLamp,uFlood),1.,step(.995,extra));
    o.rgb=pow(vCol.rgb/255.,vec3(1.25))*mix(.35,1.,d)*(.6+.6*extra);glow=d*extra*.9;
  }else{
    vec3 c=base;
    float spec=0.;
    if(mat==2){ // Dach: Ziegel-/Schieferreihen, Moos, Blech
      float row=vUV.y/.42,wr=fwidth(row);float t=1.-pulse(row,.12,1.,max(wr,1e-3));c*=1.-extra*.4*t*(1.-smoothstep(.5,1.4,wr));
      c*=.9+.2*vn(vPos.xz*.35+seed);
      if(N.y>.97){c*=.92+.16*vn(vPos.xz*.09+seed*.3);}
    }else if(mat==4){ // Strasse: Asphalt + Lichtpfuetzen
      c*=.9+.2*vn(vPos.xz*.08);{vec2 q=vPos.xz*3.;float fd=1.-smoothstep(.2,.9,max(fwidth(q.x),fwidth(q.y)));c*=1.+(.16*h21(floor(q))-.08)*fd;}
      emi+=vec3(1.,.66,.36)*uLamp*(.045+.075*vn(vPos.xz*.035+4.));
    }else if(mat==5){
      c=uGrass*(.78+.44*vn(vPos.xz*.07))*(.9+.2*vn(vPos.xz*.6));
    }else if(mat==6){ // Uferpromenade: Pflaster
      vec2 q=vPos.xz/vec2(1.6);vec2 w=fwidth(q);float g=1.-pulse(q.x,.04,1.,max(w.x,1e-3))*pulse(q.y,.04,1.,max(w.y,1e-3));
      c*=(.9+.2*vn(vPos.xz*.12))*(1.-.22*g*(1.-smoothstep(.2,.7,max(w.x,w.y))));
      emi+=vec3(1.,.68,.38)*uLamp*.05;
    }else if(mat==7){ // Quadermauerwerk
      float row=vUV.y/.62;float odd=mod(floor(row),2.);vec2 q=vec2(vUV.x/1.3+odd*.5,row);vec2 w=fwidth(q);
      float g=1.-pulse(q.x,.035,1.,max(w.x,1e-3))*pulse(q.y,.07,1.,max(w.y,1e-3));float fd=1.-smoothstep(.25,.9,max(w.x,w.y));
      c*=(.86+.28*h21(floor(q)+seed)*fd+.14*(1.-fd));c*=1.-.35*g*fd;
      c*=mix(.62,1.,smoothstep(-.1,1.1,vPos.y));
    }else if(mat==8){spec=.5;}
    else if(mat==9){
      vec3 R=reflect(-V,N);c=c*.4;emi+=skyCol(normalize(vec3(R.x,abs(R.y)+.05,R.z)))*(.35+.5*pow(1.-max(dot(N,V),0.),3.));glow=0.;
    }else if(mat==10){ // Stadtboden (Hoefe, Vorplaetze), in der Ferne Lichterteppich
      c*=.82+.36*vn(vPos.xz*.02);
      float gn=smoothstep(.52,.74,vn(vPos.xz*.045+9.));c=mix(c,uGrass*1.25,gn*.5);
      vec2 q=mat2(.93,.36,-.36,.93)*vPos.xz/vec2(1.05,.7);float od=mod(floor(q.y),2.);q.x+=od*.5;vec2 w=fwidth(q);float fd=1.-smoothstep(.16,.62,max(w.x,w.y));
      float g=1.-pulse(q.x,.05,1.,max(w.x,1e-3))*pulse(q.y,.07,1.,max(w.y,1e-3));c*=(1.+(.22*h21(floor(q))-.11)*fd)*(1.-.24*g*fd);
      emi+=vec3(1.,.66,.36)*uLamp*(.012+.034*vn(vPos.xz*.013));
    }
    float a2=(mat==0||mat==8||mat==2)?mix(.8,1.,smoothstep(2.,12.,vPos.y)):1.;
    o.rgb=c*(amb*a2+uSunCol*ndl*sh)+emi;
    if(spec>0.){vec3 Hs=normalize(V+uSun);o.rgb+=uSunCol*pow(max(dot(N,Hs),0.),30.)*spec*sh*.4;}
    o.rgb+=c*vec3(1.,.72,.44)*flood*uFlood*1.05;
    glow=flood*uFlood*.06;
  }
  // Illustrations-Lichtkanten entlang der Wandraender
  if(vWH.x>.05&&(mat==1||mat==0||mat==2||mat==7)){
    vec2 w=max(fwidth(vUV),vec2(1e-4));vec2 e=min(vUV,vWH-vUV)/w;
    float k=1.-smoothstep(.35,1.35,min(e.x,mat==7?9.:e.y+step(vUV.y,vWH.y*.5)*9.));
    float fade=smoothstep(1.2,5.,min(vWH.x/w.x,vWH.y/w.y)*.25);
    o.rgb+=uEdge.rgb*uEdge.a*k*fade*(mat==1?1.:.6);
  }
  o.rgb=fogged(o.rgb,vPos,mat==3?.35:clamp(glow*.5,0.,.45));
  o.a=clamp(glow,0.,1.);
}`;

export const SKY_VS = `#version 300 es
out vec2 vP;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2))*2.-1.;vP=p;gl_Position=vec4(p,.99999,1.);}`;

export const SKY_FS = `#version 300 es
${COMMON}
in vec2 vP;uniform vec4 uProj;uniform vec2 uSize;uniform vec3 uR;uniform vec3 uU;uniform vec3 uF;uniform float uMirror;uniform float uStars;uniform float uClouds;uniform vec3 uCloudCol;uniform float uDisc;
${LIGHT_UNIFORMS}
out vec4 o;
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
void main(){
  vec2 q=vec2((vP.x*.5+.5)*uSize.x-uProj.y,uProj.z-(.5-vP.y*.5)*uSize.y)/uProj.x;
  float c=cos(uProj.w),s=sin(uProj.w);q=vec2(q.x*c-q.y*s,q.x*s+q.y*c);
  vec3 d=normalize(uF+uR*q.x+uU*q.y);d.y*=uMirror;
  vec3 col=skyCol(vec3(d.x,max(d.y,0.),d.z));float g=0.;
  float az=atan(d.x,d.z);
  if(d.y>0.){
    // Wolkenbaender (ruhig, langsam ziehend)
    if(uClouds>.01){vec2 cp=vec2(d.x,d.z)/(d.y+.16)*.9;float cl=fbm(cp*vec2(1.1,2.1)+vec2(uT*.0006,0.));cl=smoothstep(.5,.86,cl)*smoothstep(.02,.16,d.y)*(1.-smoothstep(.55,.95,d.y));
      float litc=.55+.45*max(0.,dot(normalize(vec3(d.x,.1,d.z)),normalize(vec3(uSun.x,.1,uSun.z))));col=mix(col,uCloudCol*mix(.8,1.1,litc),cl*uClouds*.62);}
    // Sterne
    if(uStars>.01){vec2 sp=vec2(az*70.,d.y*70.);vec2 i=floor(sp);float r=h21(i);vec2 of=fract(sp)-vec2(.2+.6*h21(i+3.),.2+.6*h21(i+9.));float st=step(.93,r)*exp(-dot(of,of)*mix(420.,160.,h21(i+5.)));col+=vec3(.86,.9,1.)*st*uStars*smoothstep(.06,.3,d.y)*(.5+.5*h21(i+7.));}
    // Sonnenscheibe
    float sd=dot(d,uSun);col+=uGlow*uDisc*(smoothstep(.99985,.99993,sd)*1.2+pow(max(sd,0.),900.)*.5+pow(max(sd,0.),40.)*.16);
  }
  // Taunuskamm am nordwestlichen Horizont (Feldberg rund 880 m, rund 20 km entfernt)
  float da=atan(sin(az+.62),cos(az+.62));
  float ridge=(.030*exp(-pow(da/.34,2.))+.017*exp(-pow((da-.42)/.3,2.))+.019*exp(-pow((da+.5)/.34,2.)))*(.86+.22*vn(vec2(az*9.,1.)))+.0035*vn(vec2(az*26.,3.))+.002;
  float m=1.-smoothstep(ridge-.0009,ridge+.0009,d.y);
  vec3 rc=horizon(d);col=mix(col,rc,m*mix(.72,1.,smoothstep(.012,-.002,d.y)));
  o=vec4(col,0.);
}`;

export const WATER_FS = `#version 300 es
${COMMON}
precision highp sampler2D;
in vec3 vPos;uniform sampler2D uRefl;uniform vec2 uSize;uniform vec3 uDeep;uniform vec3 uShallow;uniform vec2 uWat;uniform float uPxF;
${LIGHT_UNIFORMS}
out vec4 o;
// Wellenfeld: lang gezogene Wellenkaemme (Laufrichtung = erste Koordinate), drei gegeneinander laufende Lagen, leicht verbogen
float W(vec2 p,float t){
  p.x+=(vn(p*vec2(.35,.3)+vec2(t*.15,4.7))-.5)*2.4;
  float a=vn(p*vec2(1.7,.52)+vec2(t*.62,t*.16)),b=vn(p*vec2(3.5,1.05)+vec2(-t*.8,t*.3)+7.3),c=vn(p*vec2(6.7,2.3)+vec2(t*.5,-t*.7)+3.1);
  return (1.-abs(2.*a-1.))*.7+(b-.5)*.95+(c-.5)*.6-.4;
}
// zwei Oktaven weich ueberblendet; Kaemme quer zur Blickrichtung: je Himmelsrichtung ein eigenes, weltfestes Feld (kein Mitschwimmen beim Schwenk)
vec2 wellen(vec2 p,float s0,float s1,float f,float t){float t0=t*sqrt(s0),t1=t*sqrt(s1);
  return vec2(mix(W(p*s0,t0*1.7),W(p*s1,t1*1.7),f),mix(W(p*s0*2.2+11.,t0*2.4),W(p*s1*2.2+11.,t1*2.4),f));}
void main(){
  vec3 V=uEye-vPos;float d=length(V);V/=d;float t=uT*.034;
  vec2 fw=normalize(vec2(V.x,V.z)+1e-5);
  // Wellenlaenge waechst mit der Entfernung (weich ueberblendete Oktaven): im Bild ueberall gleich fein, kein Flimmern in der Ferne
  vec2 p=vPos.xz;float lod=smoothstep(60.,900.,d);
  float L=log2(max(d,14.)*(.052));float L0=floor(L),Lf=smoothstep(0.,1.,L-L0);float s0=exp2(-L0)*.92,s1=s0*.5;
  float ew=smoothstep(.06,.94,fw.x*fw.x);vec2 ww=vec2(0.);
  if(ew>.01)ww+=wellen(p,s0,s1,Lf,t)*ew;if(ew<.99)ww+=wellen(p.yx+31.,s0,s1,Lf,t)*(1.-ew);
  float w=ww.x,w2=ww.y;
  vec2 uv=gl_FragCoord.xy/uSize;
  float graz=clamp(1.-V.y,0.,1.);
  float sl=.014+.012*(1.-lod);
  float amp=uPxF*sl/uSize.y;          // senkrechte Streckung der Spiegelung (Bildhoehe), unabhaengig von der Entfernung
  float off=(w*.62+w2*.38);
  float xo=(w2*.5+w*.2)*mix(2.6,.8,lod)/uSize.x;
  vec3 r=vec3(0.);float gs=0.;float ws=0.;
  for(int i=0;i<7;i++){float k=(float(i)-3.)/3.;float g=exp(-k*k*1.6);vec4 s=texture(uRefl,vec2(uv.x+xo*(1.+k),clamp(uv.y+amp*(k*1.05+off*.55),.002,.998)));r+=s.rgb*g*(1.+s.a*.6);gs+=s.a*g;ws+=g;}
  r/=ws;gs/=ws;
  float F=mix(.34,1.,pow(graz,2.4))*uWat.x;
  vec3 body=mix(uDeep,uShallow,.35+.18*w+.25*graz)*(.75+.5*dot(uUp,vec3(.33)))*1.05;
  body*=.97+.06*vn(p*.012+t*.02);
  vec3 c=mix(body,r,F);
  // feine helle/dunkle Wellenlinien
  float line=smoothstep(.16,.62,w+w2*.45);c+=mix(uSide,uHor,.45)*line*.062*(1.-lod*.4);c*=1.-.09*smoothstep(.0,.5,-w-w2*.3)*(1.-lod*.4);
  // Sonnen-/Mondglitzern
  vec3 N=normalize(vec3(w*.16*fw.x+w2*.07,1.,w*.16*fw.y+w*.05));vec3 Hs=normalize(V+uSun);float sg=pow(max(dot(N,Hs),0.),mix(260.,90.,lod));c+=uSunCol*sg*uWat.y*1.2;
  c=fogged(c,vPos,.25);
  o=vec4(c,gs*.35*F);
}`;

/** Billboards: Bäume (Textur-Atlas) und Lichtpunkte. */
export const SPRITE_VS = `#version 300 es
layout(location=0) in vec2 aQ;layout(location=1) in vec4 aP;layout(location=2) in vec4 aK;
uniform mat4 uVP;uniform vec3 uR;uniform vec3 uU;uniform vec3 uF;uniform float uMirror;uniform vec3 uEye;uniform float uPxF;uniform vec2 uMinPx;uniform float uKind;uniform vec2 uHalf;
out vec2 vQ;out vec3 vPos;flat out vec4 vK;out float vA;
void main(){
  vec3 c=aP.xyz;float s=aP.w;vK=aK;vQ=aQ;vA=1.;
  vec3 up=vec3(0.,1.,0.);vec3 R=uR;
  if(uKind<.5){ // Baum: aufrecht, bei steilem Blick zur Kamera geneigt
    up=normalize(mix(up,uU,clamp(-uF.y*1.15,0.,.8)));
    vec3 w=c+R*aQ.x*s*.5*aK.y+up*(aQ.y*.5+.5)*s;vPos=w;gl_Position=uVP*vec4(w.x,w.y*uMirror,w.z,1.);
  }else{ // Licht: Groesse mit Mindestpixeln, damit ferne Lampen nicht flimmern
    float d=max(1.,dot(c-uEye,uF));float px=s*uPxF/d;float q=clamp(px,uMinPx.x,uMinPx.y);vA=clamp(px/uMinPx.x,.18,1.);
    vec4 b=uVP*vec4(c.x,c.y*uMirror,c.z,1.);vPos=c;
    // Tiefe 1,6 m naeher zur Kamera: Lichtscheibe und Laternenkopf liegen sonst exakt gleichauf und flackern (Z-Fighting)
    vec3 n=c+normalize(uEye-c)*min(1.6,.3*d);vec4 bn=uVP*vec4(n.x,n.y*uMirror,n.z,1.);b.z=bn.z/bn.w*b.w;
    b.xy+=aQ*q*b.w/uHalf;gl_Position=b;
  }
}`;
export const TREE_FS = `#version 300 es
${COMMON}
precision highp sampler2D;in vec2 vQ;in vec3 vPos;flat in vec4 vK;in float vA;uniform sampler2D uAtlas;uniform float uCut;
${LIGHT_UNIFORMS}
out vec4 o;
void main(){
  vec2 uv=vec2((vK.x+vQ.x*.5+.5)/5.,.5-vQ.y*.5);vec4 t=texture(uAtlas,uv);if(t.a<uCut)discard;
  float hgt=vQ.y*.5+.5;vec3 c=pow(t.rgb,vec3(1.5))*(.82+.36*vK.z);
  float side=.5+.5*vQ.x*sign(dot(cross(vec3(0.,1.,0.),normalize(uEye-vPos)),uSun)+1e-4);
  vec3 l=mix(uSide,uUp,hgt)*mix(.62,1.05,hgt)+uSunCol*(.25+.5*side)*mix(.35,.9,hgt)*max(uSun.y+.25,0.);
  l+=vec3(1.,.66,.36)*uLamp*.22*(1.-hgt)*(1.-hgt);
  o=vec4(fogged(c*l,vPos,0.),t.a);o.a=smoothstep(uCut,min(1.,uCut+.35),t.a);
}`;
export const LIGHT_FS = `#version 300 es
${COMMON}
in vec2 vQ;in vec3 vPos;flat in vec4 vK;in float vA;uniform float uStr;
${LIGHT_UNIFORMS}
out vec4 o;
void main(){
  float r=length(vQ);if(r>1.)discard;float d=length(uEye-vPos);float fog=exp(-d*uFog.x*.55);
  float g=pow(1.-r,2.6)*.55+smoothstep(.34,.12,r)*.9;vec3 c=vK.rgb*g*uStr*vA*fog*vK.a;o=vec4(c,g*uStr*vA*vK.a*.5);
}`;

/** Lichtpfützen auf dem Boden (instanzierte flache Quads). */
export const POOL_VS = `#version 300 es
layout(location=0) in vec2 aQ;layout(location=1) in vec4 aP;layout(location=2) in vec4 aK;uniform mat4 uVP;uniform float uBase;out vec2 vQ;out vec3 vPos;flat out vec4 vK;
void main(){float y=aP.y>4.5?5.6:2.;vec3 w=vec3(aP.x+aQ.x*uBase,y+.09,aP.z+aQ.y*uBase);vPos=w;vQ=aQ;vK=aK;gl_Position=uVP*vec4(w,1.);}`;
export const POOL_FS = `#version 300 es
${COMMON}
in vec2 vQ;in vec3 vPos;flat in vec4 vK;
${LIGHT_UNIFORMS}
out vec4 o;void main(){float r=dot(vQ,vQ);if(r>1.)discard;float d=length(uEye-vPos);float g=(1.-r)*(1.-r);o=vec4(vK.rgb*vec3(1.,.82,.62)*g*uLamp*.2*exp(-d*uFog.x*1.1),0.);}`;

/** Endfassung: Bloom hinzufügen, Sättigung, sanfte Kurve. */
export const POST_FS = `#version 300 es
precision highp float;in vec2 vP;uniform sampler2D uTex;uniform sampler2D uB1;uniform sampler2D uB2;uniform float uBloom;uniform float uSatP;out vec4 o;
void main(){vec2 uv=vP*.5+.5;vec3 c=texture(uTex,uv).rgb;c+=(texture(uB1,uv).rgb*.55+texture(uB2,uv).rgb*.75)*uBloom;
  float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,uSatP);c=c/(1.+max(vec3(0.),c-.82)*.62);c=pow(max(c,0.),vec3(.94));o=vec4(c,1.);}`;
export const BRIGHT_FS = `#version 300 es
precision highp float;in vec2 vP;uniform sampler2D uTex;uniform vec2 uPx;out vec4 o;
void main(){vec2 uv=vP*.5+.5;vec3 s=vec3(0.);for(int y=0;y<2;y++)for(int x=0;x<2;x++){vec4 c=texture(uTex,uv+(vec2(x,y)-.5)*uPx*2.);s+=c.rgb*c.a;}o=vec4(s*.25,1.);}`;
export const BLUR_FS = `#version 300 es
precision highp float;in vec2 vP;uniform sampler2D uTex;uniform vec2 uDir;out vec4 o;
void main(){vec2 uv=vP*.5+.5;vec3 s=texture(uTex,uv).rgb*.227;s+=(texture(uTex,uv+uDir*1.384).rgb+texture(uTex,uv-uDir*1.384).rgb)*.316;s+=(texture(uTex,uv+uDir*3.23).rgb+texture(uTex,uv-uDir*3.23).rgb)*.0702;o=vec4(s,1.);}`;
