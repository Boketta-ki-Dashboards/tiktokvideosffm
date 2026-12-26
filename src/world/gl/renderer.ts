import type {Jahreszeit, Licht} from '../lighting.ts';
import {type FullCam, hash, lookAt, normalizeCam, type V3, viewProjection, type WorldCam} from '../math.ts';
import {MAT, type MeshData, STRIDE} from '../mesh.ts';
import type {Punkte} from '../stadt.ts';
import {stilTextur} from '../styles.ts';
import {baumAtlas} from './atlas.ts';
import {BLUR_FS, BRIGHT_FS, DEPTH_FS, LIGHT_FS, MAIN_VS, mainFs, POOL_FS, POOL_VS, POST_FS, SKY_FS, SKY_VS, SPRITE_VS, TREE_FS, WATER_FS} from './shaders.ts';

/**
 * WebGL-2-Renderer der Frankfurt World 2.0. Eine Instanz pro Browser-Tab, geteilt von allen Szenen (Überblendungen rendern nacheinander):
 * Tiefenpuffer statt Maler-Algorithmus (keine springende Tiefensortierung), 4× MSAA, Spiegelung des Mains als eigener Durchgang,
 * gecachter Schlagschatten, Bloom. Läuft mit Software-Rendering (SwiftShader) in GitHub Actions – keine GPU nötig.
 */

type Prog = {p: WebGLProgram; u: Record<string, WebGLUniformLocation | null>};
/** `teile`: Indexbereiche je Material (eigenes Shader-Programm). */
type Buf = {teile: {mat: number; von: number; n: number}[]; vao: WebGLVertexArrayObject; n: number; min: V3; max: V3; spiegelt: boolean; cull: boolean};
type Inst = {buf: WebGLBuffer; zellen: {von: number; n: number; min: V3; max: V3; spiegelt: boolean}[]};
export type LichtPunkt = {p: V3; farbe: [number, number, number]; groesse: number; staerke: number; blink?: number};
export type Dynamisch = {mesh: MeshData; id: string; matrix: Float32Array; spiegelt?: boolean};

export type WeltInhalt = {
	kacheln: {mesh: MeshData; spiegelt: boolean}[];
	wahrzeichen: Map<string, MeshData>;
	schichten: {mesh: MeshData; ebene: number; wasser: boolean}[];
	feste: {mesh: MeshData; spiegelt: boolean}[];
	baeume: Punkte;
	lampen: Punkte;
	/** Signal-/Wahrzeichenlichter je Landmarke (werden mit ihr ausgeblendet). */
	punkte: Map<string, LichtPunkt[]>;
	uferAbstand: (x: number, z: number) => number;
};

export type RenderAuftrag = {
	cam: WorldCam;
	t: number;
	licht: Licht;
	jahreszeit: Jahreszeit;
	w: number;
	h: number;
	ausgeblendet: ReadonlySet<string>;
	zusatz?: {id: string; mesh: MeshData; spiegelt?: boolean; matrix?: Float32Array}[];
	dynamisch?: Dynamisch[];
	lichter?: LichtPunkt[];
	/** 0–1 Bäume, Laternen, Spiegelung. */
	baeume: number;
	reflexe: number;
	bloom: number;
	/** Ohne Himmel (transparent), z. B. für Ausschnitte. */
	msaa: number;
};

const GRAS: Record<Jahreszeit, [number, number, number]> = {winter: [0.19, 0.2, 0.13], sommer: [0.17, 0.27, 0.11], herbst: [0.24, 0.22, 0.1]};
const IDENT = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);

export class WeltRenderer {
	readonly canvas: HTMLCanvasElement;
	private gl: WebGL2RenderingContext;
	private haupt = new Map<string, Prog>();
	private depth: Prog;
	private sky: Prog;
	private water: Prog;
	private tree: Prog;
	private light: Prog;
	private pool: Prog;
	private post: Prog;
	private bright: Prog;
	private blur: Prog;
	private kacheln: Buf[] = [];
	private wahr = new Map<string, Buf>();
	private schichten: {b: Buf; ebene: number; wasser: boolean}[] = [];
	private feste: Buf[] = [];
	private extra = new Map<string, {src: MeshData; b: Buf}>();
	private baum: Inst;
	private lampe: Inst;
	private mast: Inst;
	private punkte: Map<string, LichtPunkt[]>;
	private quad: WebGLBuffer;
	private dynBuf: WebGLBuffer;
	private spriteVao: WebGLVertexArrayObject;
	private styles: WebGLTexture;
	private atlas = new Map<Jahreszeit, WebGLTexture>();
	private shadowTex: WebGLTexture;
	private shadowFb: WebGLFramebuffer;
	/** im laufenden Durchgang bereits eingerichtete Programme */
	private bereit = new Set<string>();
	private aktiv = '';
	private letzter = '';
	private netzNr = new WeakMap<MeshData, number>();
	private naechsteNr = 1;
	private shadowKey = '';
	private shadowM: Float32Array = IDENT;
	private targets: null | {w: number; h: number; ms: number; msFb: WebGLFramebuffer; col: WebGLTexture; colFb: WebGLFramebuffer; refl: WebGLTexture; reflFb: WebGLFramebuffer; b: {t: WebGLTexture; f: WebGLFramebuffer; w: number; h: number}[]} = null;
	private frei: (() => void)[] = [];
	stat = {dreiecke: 0, ms: 0};

	constructor(inhalt: WeltInhalt) {
		this.canvas = document.createElement('canvas');
		const gl = this.canvas.getContext('webgl2', {antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance'});
		if (!gl) throw new Error('Frankfurt World 2.0 braucht WebGL 2. Rendern mit „npm run render“ (setzt --gl=angle) oder remotion.config.ts → setChromiumOpenGlRenderer("angle").');
		this.gl = gl;
		this.depth = this.prog(MAIN_VS, DEPTH_FS);
		this.sky = this.prog(SKY_VS, SKY_FS);
		this.water = this.prog(MAIN_VS, WATER_FS);
		this.tree = this.prog(SPRITE_VS, TREE_FS);
		this.light = this.prog(SPRITE_VS, LIGHT_FS);
		this.pool = this.prog(POOL_VS, POOL_FS);
		this.post = this.prog(SKY_VS, POST_FS);
		this.bright = this.prog(SKY_VS, BRIGHT_FS);
		this.blur = this.prog(SKY_VS, BLUR_FS);
		for (const k of inhalt.kacheln) this.kacheln.push(this.upload(k.mesh, k.spiegelt, true));
		for (const [id, m] of inhalt.wahrzeichen) this.wahr.set(id, this.upload(m, true, false));
		for (const s of inhalt.schichten) this.schichten.push({b: this.upload(s.mesh, false, false), ebene: s.ebene, wasser: s.wasser});
		for (const f of inhalt.feste) this.feste.push(this.upload(f.mesh, f.spiegelt, false));
		this.punkte = inhalt.punkte;
		// Instanzpuffer
		this.quad = gl.createBuffer() as WebGLBuffer;
		gl.bindBuffer(gl.ARRAY_BUFFER, this.quad);
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
		this.dynBuf = gl.createBuffer() as WebGLBuffer;
		this.spriteVao = gl.createVertexArray() as WebGLVertexArrayObject;
		this.baum = this.instanzen(inhalt.baeume, inhalt.uferAbstand, (i, p) => {
			const h = (p.h as Float32Array)[i];
			const r = hash(i * 37 + 5);
			return [p.x[i], p.y[i] - 0.1, p.z[i], h, Math.floor(r * 4), 0.86 + 0.3 * hash(i * 41), hash(i * 43), 0];
		});
		this.mast = this.instanzen(inhalt.lampen, inhalt.uferAbstand, (i, p) => [p.x[i], p.y[i] - 0.05, p.z[i], p.y[i] < 3 ? 4.1 : 5.1, 4, 0.9, 0.5, 0]);
		this.lampe = this.instanzen(inhalt.lampen, inhalt.uferAbstand, (i, p) => {
			const w = hash(i * 53) < 0.86;
			return [p.x[i], p.y[i] + (p.y[i] < 3 ? 3.6 : 4.6), p.z[i], 2.1, 1, w ? 0.8 : 0.93, w ? 0.52 : 0.86, 0.75 + 0.3 * hash(i * 59)];
		});
		// Stiltabelle
		const st = stilTextur();
		this.styles = this.tex(st.w, st.h, gl.RGBA32F, gl.RGBA, gl.FLOAT, gl.NEAREST, st.data);
		// Schattenkarte
		this.shadowTex = gl.createTexture() as WebGLTexture;
		gl.bindTexture(gl.TEXTURE_2D, this.shadowTex);
		gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 4096, 4096);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
		this.shadowFb = gl.createFramebuffer() as WebGLFramebuffer;
		gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowFb);
		gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.shadowTex, 0);
		gl.drawBuffers([gl.NONE]);
		gl.bindFramebuffer(gl.FRAMEBUFFER, null);
	}

	/* ---------------------------------------------------------------- Hilfen */

	private prog(vs: string, fs: string): Prog {
		const gl = this.gl;
		const sh = (t: number, s: string) => {
			const x = gl.createShader(t) as WebGLShader;
			gl.shaderSource(x, s);
			gl.compileShader(x);
			if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) {
				const log = gl.getShaderInfoLog(x) ?? '';
				const line = Number(/0:(\d+)/.exec(log)?.[1] ?? 0);
				throw new Error(`Shader: ${log}\n${s.split('\n').slice(Math.max(0, line - 2), line + 1).join('\n')}`);
			}
			return x;
		};
		const p = gl.createProgram() as WebGLProgram;
		gl.attachShader(p, sh(gl.VERTEX_SHADER, vs));
		gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
		gl.linkProgram(p);
		if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`Shader-Link: ${gl.getProgramInfoLog(p)}`);
		const u: Prog['u'] = {};
		const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number;
		for (let i = 0; i < n; i++) {
			const a = gl.getActiveUniform(p, i);
			if (a) u[a.name] = gl.getUniformLocation(p, a.name);
		}
		return {p, u};
	}

	private tex(w: number, h: number, internal: number, format: number, type: number, filter: number, data: ArrayBufferView | null = null): WebGLTexture {
		const gl = this.gl;
		const t = gl.createTexture() as WebGLTexture;
		gl.bindTexture(gl.TEXTURE_2D, t);
		gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, type, data);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
		return t;
	}

	private upload(m: MeshData, spiegelt: boolean, cull: boolean): Buf {
		const gl = this.gl;
		const vao = gl.createVertexArray() as WebGLVertexArrayObject;
		gl.bindVertexArray(vao);
		gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
		gl.bufferData(gl.ARRAY_BUFFER, m.vert, gl.STATIC_DRAW);
		gl.enableVertexAttribArray(0);
		gl.vertexAttribPointer(0, 3, gl.FLOAT, false, STRIDE, 0);
		gl.enableVertexAttribArray(1);
		gl.vertexAttribPointer(1, 3, gl.BYTE, true, STRIDE, 12);
		gl.enableVertexAttribArray(2);
		gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, false, STRIDE, 16);
		gl.enableVertexAttribArray(3);
		gl.vertexAttribPointer(3, 4, gl.SHORT, false, STRIDE, 20);
		gl.enableVertexAttribArray(4);
		gl.vertexAttribPointer(4, 4, gl.UNSIGNED_BYTE, false, STRIDE, 28);
		gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
		// Dreiecke nach Material gruppieren (Reihenfolge innerhalb bleibt)
		const matVon = (i: number) => m.vert[m.idx[i] * STRIDE + 19];
		const zahl = new Map<number, number>();
		for (let i = 0; i < m.idx.length; i += 3) zahl.set(matVon(i), (zahl.get(matVon(i)) ?? 0) + 3);
		const teile = [...zahl.keys()].sort((x, y) => x - y).map((mat) => ({mat, von: 0, n: zahl.get(mat) as number}));
		let von = 0;
		const ziel = new Map<number, number>();
		for (const t of teile) {
			t.von = von;
			ziel.set(t.mat, von);
			von += t.n;
		}
		const idx = new Uint32Array(m.idx.length);
		for (let i = 0; i < m.idx.length; i += 3) {
			const mat = matVon(i);
			const o = ziel.get(mat) as number;
			idx[o] = m.idx[i];
			idx[o + 1] = m.idx[i + 1];
			idx[o + 2] = m.idx[i + 2];
			ziel.set(mat, o + 3);
		}
		gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
		gl.bindVertexArray(null);
		return {teile, vao, n: m.idx.length, min: m.min, max: m.max, spiegelt, cull};
	}

	private instanzen(p: Punkte, ufer: (x: number, z: number) => number, f: (i: number, p: Punkte) => number[]): Inst {
		const gl = this.gl;
		const cells = new Map<string, number[]>();
		for (let i = 0; i < p.n; i++) {
			const k = `${Math.floor(p.x[i] / 300)}:${Math.floor(p.z[i] / 300)}`;
			const c = cells.get(k);
			if (c) c.push(i);
			else cells.set(k, [i]);
		}
		const data = new Float32Array(p.n * 8);
		const zellen: Inst['zellen'] = [];
		let o = 0;
		for (const ids of cells.values()) {
			const min: V3 = [1e9, 0, 1e9];
			const max: V3 = [-1e9, 22, -1e9];
			for (const [j, i] of ids.entries()) {
				data.set(f(i, p), (o + j) * 8);
				min[0] = Math.min(min[0], p.x[i] - 6);
				max[0] = Math.max(max[0], p.x[i] + 6);
				min[2] = Math.min(min[2], p.z[i] - 6);
				max[2] = Math.max(max[2], p.z[i] + 6);
			}
			zellen.push({von: o, n: ids.length, min, max, spiegelt: ufer((min[0] + max[0]) / 2, (min[2] + max[2]) / 2) < 330});
			o += ids.length;
		}
		const buf = gl.createBuffer() as WebGLBuffer;
		gl.bindBuffer(gl.ARRAY_BUFFER, buf);
		gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
		return {buf, zellen};
	}

	private ziele(w: number, h: number, ms: number) {
		if (this.targets && this.targets.w === w && this.targets.h === h && this.targets.ms === ms) return this.targets;
		const gl = this.gl;
		for (const f of this.frei) f();
		this.frei = [];
		const rb = (fmt: number, samples: number, ww: number, hh: number) => {
			const r = gl.createRenderbuffer() as WebGLRenderbuffer;
			gl.bindRenderbuffer(gl.RENDERBUFFER, r);
			gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, fmt, ww, hh);
			this.frei.push(() => gl.deleteRenderbuffer(r));
			return r;
		};
		const fb = (attach: () => void) => {
			const f = gl.createFramebuffer() as WebGLFramebuffer;
			gl.bindFramebuffer(gl.FRAMEBUFFER, f);
			attach();
			if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('Frankfurt World 2.0: Framebuffer unvollständig');
			this.frei.push(() => gl.deleteFramebuffer(f));
			return f;
		};
		const t2 = (ww: number, hh: number) => {
			const t = this.tex(ww, hh, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR);
			this.frei.push(() => gl.deleteTexture(t));
			return t;
		};
		const c = rb(gl.RGBA8, ms, w, h);
		const d = rb(gl.DEPTH_COMPONENT24, ms, w, h);
		const msFb = fb(() => {
			gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, c);
			gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, d);
		});
		const col = t2(w, h);
		const colFb = fb(() => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, col, 0));
		const rw = w >> 1;
		const rh = h >> 1;
		const refl = t2(rw, rh);
		const rd = rb(gl.DEPTH_COMPONENT24, 0, rw, rh);
		const reflFb = fb(() => {
			gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, refl, 0);
			gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rd);
		});
		const b = [4, 4, 12, 12].map((k) => {
			const bw = Math.max(2, Math.round(w / k));
			const bh = Math.max(2, Math.round(h / k));
			const t = t2(bw, bh);
			return {t, w: bw, h: bh, f: fb(() => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0))};
		});
		this.targets = {w, h, ms, msFb, col, colFb, refl, reflFb, b};
		return this.targets;
	}

	private use(p: Prog, a: RenderAuftrag, cam: FullCam) {
		const gl = this.gl;
		gl.useProgram(p.p);
		const l = a.licht;
		const f3 = (n: string, v: readonly number[]) => p.u[n] && gl.uniform3f(p.u[n], v[0], v[1], v[2]);
		const f1 = (n: string, v: number) => p.u[n] && gl.uniform1f(p.u[n], v);
		f3('uEye', [cam.x, cam.y, cam.z]);
		f3('uSun', l.sonne);
		f3('uSunCol', l.sonnenfarbe);
		f3('uUp', l.oben);
		f3('uSide', l.seite);
		f3('uDown', l.unten);
		f3('uFogCol', l.dunst.farbe);
		if (p.u.uFog) gl.uniform2f(p.u.uFog, l.dunst.dichte, l.dunst.max);
		f3('uZen', l.himmel.zenit);
		f3('uMid', l.himmel.mitte);
		f3('uHor', l.himmel.horizont);
		f3('uGlow', l.himmel.glut);
		f3('uGlowP', [l.himmel.glutStaerke, l.himmel.glutBreite, l.id === 'night' ? 0 : 1]);
		f1('uWin', l.fenster);
		f1('uLamp', l.laternen);
		f1('uFlood', l.flut);
		if (p.u.uEdge) gl.uniform4f(p.u.uEdge, l.kante.farbe[0], l.kante.farbe[1], l.kante.farbe[2], l.kante.staerke);
		f1('uT', a.t);
		f1('uSat', l.saettigung);
	}

	private sichtbar(m: Float32Array, min: V3, max: V3, mirror: 1 | -1): boolean {
		// AABB gegen Clip-Raum (konservativ)
		let l = true;
		let r = true;
		let b = true;
		let t = true;
		let n = true;
		for (let i = 0; i < 8; i++) {
			const x = i & 1 ? max[0] : min[0];
			const y = (i & 2 ? max[1] : min[1]) * mirror;
			const z = i & 4 ? max[2] : min[2];
			const cx = m[0] * x + m[4] * y + m[8] * z + m[12];
			const cy = m[1] * x + m[5] * y + m[9] * z + m[13];
			const cw = m[3] * x + m[7] * y + m[11] * z + m[15];
			if (cx > -cw) l = false;
			if (cx < cw) r = false;
			if (cy > -cw) b = false;
			if (cy < cw) t = false;
			if (cw > 0) n = false;
		}
		return !(l || r || b || t || n);
	}

	private draw(b: Buf) {
		const gl = this.gl;
		gl.bindVertexArray(b.vao);
		gl.drawElements(gl.TRIANGLES, b.n, gl.UNSIGNED_INT, 0);
		this.stat.dreiecke += b.n / 3;
	}

	private sprites(p: Prog, inst: Inst, vp: Float32Array, mirror: 1 | -1, max = 1e9, cam?: FullCam) {
		const gl = this.gl;
		gl.bindVertexArray(this.spriteVao);
		gl.bindBuffer(gl.ARRAY_BUFFER, this.quad);
		gl.enableVertexAttribArray(0);
		gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
		gl.vertexAttribDivisor(0, 0);
		gl.bindBuffer(gl.ARRAY_BUFFER, inst.buf);
		for (const z of inst.zellen) {
			if (mirror < 0 && !z.spiegelt) continue;
			if (cam && Math.hypot((z.min[0] + z.max[0]) / 2 - cam.x, (z.min[2] + z.max[2]) / 2 - cam.z) > max) continue;
			if (!this.sichtbar(vp, z.min, z.max, mirror)) continue;
			this.instPointer(z.von);
			gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, z.n);
			this.stat.dreiecke += z.n * 2;
		}
		void p;
	}

	private instPointer(von: number) {
		const gl = this.gl;
		for (const [k, o] of [
			[1, 0],
			[2, 16],
		]) {
			gl.enableVertexAttribArray(k);
			gl.vertexAttribPointer(k, 4, gl.FLOAT, false, 32, von * 32 + o);
			gl.vertexAttribDivisor(k, 1);
		}
	}

	/* ---------------------------------------------------------------- Schatten */

	private schatten(a: RenderAuftrag) {
		const gl = this.gl;
		const s = a.licht.sonne;
		const key = `${s.map((v) => Math.round(v * 160)).join(',')}|${[...a.ausgeblendet].sort().join(',')}`;
		if (key === this.shadowKey) return;
		this.shadowKey = key;
		// Orthogonale Sonnenprojektion über dem Kerngebiet
		const c: V3 = [-300, 40, 60];
		const l = lookAt([0, 0, 0], [-s[0], -s[1], -s[2]]);
		const y = (l.yaw * Math.PI) / 180;
		const p = (l.pitch * Math.PI) / 180;
		const R: V3 = [Math.cos(y), 0, -Math.sin(y)];
		const U: V3 = [Math.sin(y) * Math.sin(p), Math.cos(p), Math.cos(y) * Math.sin(p)];
		const F: V3 = [Math.sin(y) * Math.cos(p), -Math.sin(p), Math.cos(y) * Math.cos(p)];
		const m = new Float32Array(16);
		for (const [row, v, ext] of [
			[0, R, 2150],
			[1, U, 1350],
			[2, F, 3200],
		] as [number, V3, number][]) {
			for (let k = 0; k < 3; k++) m[k * 4 + row] = v[k] / ext;
			m[12 + row] = -(v[0] * c[0] + v[1] * c[1] + v[2] * c[2]) / ext;
		}
		m[15] = 1;
		this.shadowM = m;
		gl.bindFramebuffer(gl.FRAMEBUFFER, this.shadowFb);
		gl.viewport(0, 0, 4096, 4096);
		gl.clear(gl.DEPTH_BUFFER_BIT);
		gl.enable(gl.DEPTH_TEST);
		gl.depthMask(true);
		gl.disable(gl.CULL_FACE);
		gl.enable(gl.POLYGON_OFFSET_FILL);
		gl.polygonOffset(2, 4);
		gl.useProgram(this.depth.p);
		gl.uniformMatrix4fv(this.depth.u.uVP, false, m);
		gl.uniformMatrix4fv(this.depth.u.uModel, false, IDENT);
		gl.uniform1f(this.depth.u.uMirror, 1);
		for (const b of this.kacheln) this.draw(b);
		for (const [id, b] of this.wahr) if (!a.ausgeblendet.has(id.split('#')[0])) this.draw(b);
		for (const b of this.feste) this.draw(b);
		gl.disable(gl.POLYGON_OFFSET_FILL);
	}

	/* ---------------------------------------------------------------- Szene */

	private himmel(a: RenderAuftrag, cam: FullCam, mirror: 1 | -1, w: number, h: number) {
		const gl = this.gl;
		const s = this.sky;
		this.use(s, a, cam);
		gl.uniform4f(s.u.uProj, cam.f, cam.cx, cam.cy, (cam.roll * Math.PI) / 180);
		gl.uniform2f(s.u.uSize, w, h);
		const y = (cam.yaw * Math.PI) / 180;
		const p = (cam.pitch * Math.PI) / 180;
		gl.uniform3f(s.u.uR, Math.cos(y), 0, -Math.sin(y));
		gl.uniform3f(s.u.uU, Math.sin(y) * Math.sin(p), Math.cos(p), Math.cos(y) * Math.sin(p));
		gl.uniform3f(s.u.uF, Math.sin(y) * Math.cos(p), -Math.sin(p), Math.cos(y) * Math.cos(p));
		gl.uniform1f(s.u.uMirror, mirror);
		// Sterne spiegeln sich nicht (die senkrechte Streckung würde Punktketten im Wasser erzeugen)
		gl.uniform1f(s.u.uStars, mirror < 0 ? 0 : a.licht.sterne);
		gl.uniform1f(s.u.uClouds, a.licht.wolken);
		gl.uniform3f(s.u.uCloudCol, ...a.licht.wolkenfarbe);
		gl.uniform1f(s.u.uDisc, a.licht.schatten);
		gl.depthMask(false);
		gl.enable(gl.DEPTH_TEST);
		gl.bindVertexArray(null);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
		gl.depthMask(true);
		gl.enable(gl.DEPTH_TEST);
	}

	/** Programm für ein Material holen (bei Bedarf übersetzen) und für diesen Durchgang einrichten. */
	private material(mat: number, nah: boolean, ferne: boolean, a: RenderAuftrag, cam: FullCam, vp: Float32Array, mirror: 1 | -1): Prog {
		const gl = this.gl;
		const schatten = a.licht.schatten > 0.01;
		const key = `${mat}|${nah ? 1 : 0}${ferne ? 1 : 0}${schatten ? 1 : 0}`;
		let m = this.haupt.get(key);
		if (!m) {
			m = this.prog(MAIN_VS, mainFs(mat, nah, ferne, schatten));
			this.haupt.set(key, m);
		}
		if (this.bereit.has(key)) {
			if (this.aktiv !== key) gl.useProgram(m.p);
			this.aktiv = key;
			return m;
		}
		this.bereit.add(key);
		this.aktiv = key;
		this.use(m, a, cam);
		gl.uniformMatrix4fv(m.u.uVP, false, vp);
		gl.uniformMatrix4fv(m.u.uModel, false, IDENT);
		gl.uniform1f(m.u.uMirror, mirror);
		if (m.u.uGrass) gl.uniform3f(m.u.uGrass, ...GRAS[a.jahreszeit]);
		if (m.u.uStyles) gl.uniform1i(m.u.uStyles, 0);
		if (m.u.uShadow) {
			gl.uniform1i(m.u.uShadow, 1);
			gl.uniformMatrix4fv(m.u.uShadowM, false, this.shadowM);
			gl.uniform1f(m.u.uShadowOn, a.licht.schatten);
		}
		return m;
	}

	private koerper(a: RenderAuftrag, cam: FullCam, vp: Float32Array, mirror: 1 | -1) {
		const gl = this.gl;
		const nah = (b: {min: V3; max: V3}) => Math.hypot(Math.max(b.min[0] - cam.x, 0, cam.x - b.max[0]), Math.max(b.min[2] - cam.z, 0, cam.z - b.max[2]));
		const liste: {b: Buf; d: number; mat?: Float32Array}[] = [];
		for (const b of this.kacheln) if ((mirror > 0 || b.spiegelt) && this.sichtbar(vp, b.min, b.max, mirror)) liste.push({b, d: nah(b)});
		for (const [id, b] of this.wahr) if (!a.ausgeblendet.has(id.split('#')[0]) && this.sichtbar(vp, b.min, b.max, mirror)) liste.push({b, d: nah(b)});
		for (const b of this.feste) if ((mirror > 0 || b.spiegelt) && this.sichtbar(vp, b.min, b.max, mirror)) liste.push({b, d: nah(b)});
		for (const z of a.zusatz ?? []) {
			if (mirror < 0 && z.spiegelt === false) continue;
			let e = this.extra.get(z.id);
			if (!e || e.src !== z.mesh) {
				e = {src: z.mesh, b: this.upload(z.mesh, true, false)};
				this.extra.set(z.id, e);
			}
			liste.push({b: e.b, d: 0, mat: z.matrix});
		}
		for (const z of a.dynamisch ?? []) {
			let e = this.extra.get(z.id);
			if (!e || e.src !== z.mesh) {
				e = {src: z.mesh, b: this.upload(z.mesh, true, false)};
				this.extra.set(z.id, e);
			}
			liste.push({b: e.b, d: 0, mat: z.matrix});
		}
		liste.sort((x, y) => x.d - y.d);
		gl.frontFace(mirror > 0 ? gl.CCW : gl.CW);
		gl.cullFace(gl.BACK);
		// Nach Material gebündelt (je ein Programm), innerhalb von vorn nach hinten
		gl.activeTexture(gl.TEXTURE1);
		gl.bindTexture(gl.TEXTURE_2D, this.shadowTex);
		gl.activeTexture(gl.TEXTURE0);
		gl.bindTexture(gl.TEXTURE_2D, this.styles);
		this.bereit.clear();
		this.aktiv = '';
		// Fensterdetails gibt es nur unter 5,4 cm je Bildpunkt – jenseits dieser Entfernung sind sie rechnerisch null (kein sichtbarer Wechsel)
		const detailBis = 0.056 * Math.hypot(cam.f, a.w, a.h);
		const auftraege: {mat: number; nah: boolean; ferne: boolean; b: Buf; t: Buf['teile'][number]; m?: Float32Array}[] = [];
		for (const {b, d, mat: modell} of liste) {
			const weit = Math.hypot(Math.max(Math.abs(b.min[0] - cam.x), Math.abs(b.max[0] - cam.x)), Math.max(Math.abs(b.min[2] - cam.z), Math.abs(b.max[2] - cam.z))) + cam.y > 2500 && !modell;
			for (const t of b.teile) auftraege.push({mat: t.mat, nah: mirror > 0 && t.mat === MAT.fassade && d < detailBis, ferne: weit, b, t, m: modell});
		}
		auftraege.sort((x, y) => x.mat - y.mat || Number(y.nah) - Number(x.nah) || Number(x.ferne) - Number(y.ferne));
		for (const q of auftraege) {
			const m = this.material(q.mat, q.nah, q.ferne, a, cam, vp, mirror);
			if (q.b.cull) gl.enable(gl.CULL_FACE);
			else gl.disable(gl.CULL_FACE);
			if (q.m) gl.uniformMatrix4fv(m.u.uModel, false, q.m);
			gl.bindVertexArray(q.b.vao);
			gl.drawElements(gl.TRIANGLES, q.t.n, gl.UNSIGNED_INT, q.t.von * 4);
			if (q.m) gl.uniformMatrix4fv(m.u.uModel, false, IDENT);
		}
		gl.disable(gl.CULL_FACE);
		gl.frontFace(gl.CCW);
	}

	private vegetation(a: RenderAuftrag, cam: FullCam, vp: Float32Array, mirror: 1 | -1, ms: boolean) {
		if (a.baeume <= 0) return;
		const gl = this.gl;
		const p = this.tree;
		this.use(p, a, cam);
		let t = this.atlas.get(a.jahreszeit);
		if (!t) {
			t = gl.createTexture() as WebGLTexture;
			gl.bindTexture(gl.TEXTURE_2D, t);
			gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
			gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, baumAtlas(a.jahreszeit));
			gl.generateMipmap(gl.TEXTURE_2D);
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
			this.atlas.set(a.jahreszeit, t);
		}
		gl.activeTexture(gl.TEXTURE0);
		gl.bindTexture(gl.TEXTURE_2D, t);
		gl.uniform1i(p.u.uAtlas, 0);
		this.kameraSprites(p, cam, vp, mirror, a);
		gl.uniform1f(p.u.uKind, 0);
		gl.uniform1f(p.u.uCut, ms ? 0.12 : 0.35);
		if (ms) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
		this.sprites(p, this.baum, vp, mirror);
		if (mirror > 0) this.sprites(p, this.mast, vp, mirror, 650, cam);
		if (ms) gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
	}

	private kameraSprites(p: Prog, cam: FullCam, vp: Float32Array, mirror: 1 | -1, a: RenderAuftrag) {
		const gl = this.gl;
		const y = (cam.yaw * Math.PI) / 180;
		const pi = (cam.pitch * Math.PI) / 180;
		gl.uniformMatrix4fv(p.u.uVP, false, vp);
		if (p.u.uR) gl.uniform3f(p.u.uR, Math.cos(y), 0, -Math.sin(y));
		if (p.u.uU) gl.uniform3f(p.u.uU, Math.sin(y) * Math.sin(pi), Math.cos(pi), Math.cos(y) * Math.sin(pi));
		if (p.u.uF) gl.uniform3f(p.u.uF, Math.sin(y) * Math.cos(pi), -Math.sin(pi), Math.cos(y) * Math.cos(pi));
		if (p.u.uMirror) gl.uniform1f(p.u.uMirror, mirror);
		if (p.u.uPxF) gl.uniform1f(p.u.uPxF, cam.f);
		if (p.u.uHalf) gl.uniform2f(p.u.uHalf, a.w / 2, a.h / 2);
	}

	private lichter(a: RenderAuftrag, cam: FullCam, vp: Float32Array, mirror: 1 | -1) {
		const gl = this.gl;
		const l = a.licht;
		const p = this.light;
		gl.enable(gl.BLEND);
		gl.blendFunc(gl.ONE, gl.ONE);
		gl.depthMask(false);
		if (l.laternen > 0.01 && mirror > 0) {
			this.use(this.pool, a, cam);
			gl.uniformMatrix4fv(this.pool.u.uVP, false, vp);
			gl.uniform1f(this.pool.u.uBase, 11);
			gl.enable(gl.POLYGON_OFFSET_FILL);
			gl.polygonOffset(-8, -16);
			this.sprites(this.pool, this.lampe, vp, 1, 1500, cam);
			gl.disable(gl.POLYGON_OFFSET_FILL);
		}
		this.use(p, a, cam);
		this.kameraSprites(p, cam, vp, mirror, a);
		gl.uniform1f(p.u.uKind, 1);
		if (l.laternen > 0.01) {
			gl.uniform1f(p.u.uStr, l.laternen);
			gl.uniform2f(p.u.uMinPx, 2.2, 30);
			this.sprites(p, this.lampe, vp, mirror, 3400, cam);
		}
		const dyn = [...(a.lichter ?? [])];
		for (const [id, l0] of this.punkte) if (!a.ausgeblendet.has(id)) dyn.push(...l0);
		const k = Math.max(l.laternen, l.flut * 0.9);
		if (dyn.length && k > 0.01) {
			const data = new Float32Array(dyn.length * 8);
			dyn.forEach((q, i) => {
				const s = q.staerke * (q.blink ? 0.35 + 0.65 * Math.max(0, Math.sin(a.t / q.blink)) ** 2 : 1);
				data.set([...q.p, q.groesse, ...q.farbe, s], i * 8);
			});
			gl.uniform1f(p.u.uStr, k);
			gl.uniform2f(p.u.uMinPx, 2.4, 46);
			gl.bindVertexArray(this.spriteVao);
			gl.bindBuffer(gl.ARRAY_BUFFER, this.quad);
			gl.enableVertexAttribArray(0);
			gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
			gl.vertexAttribDivisor(0, 0);
			gl.bindBuffer(gl.ARRAY_BUFFER, this.dynBuf);
			gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW);
			this.instPointer(0);
			gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, dyn.length);
		}
		gl.depthMask(true);
		gl.disable(gl.BLEND);
	}

	private voll(p: Prog, fb: WebGLFramebuffer | null, w: number, h: number) {
		const gl = this.gl;
		gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
		gl.viewport(0, 0, w, h);
		gl.useProgram(p.p);
		gl.bindVertexArray(null);
		gl.disable(gl.DEPTH_TEST);
	}

	/** Zeichnet ein Bild in `this.canvas` (Größe w × h). Ein identischer Auftrag (Überblendung derselben Fahrt) wird nicht erneut gerechnet. */
	render(a: RenderAuftrag) {
		const gl = this.gl;
		const netz = (q: {mesh: MeshData}) => {
			let n = this.netzNr.get(q.mesh);
			if (n === undefined) this.netzNr.set(q.mesh, (n = this.naechsteNr++));
			return n;
		};
		const kurz = (l?: {id: string; mesh: MeshData; matrix?: Float32Array; spiegelt?: boolean}[]) => l?.map((q) => [q.id, netz(q), q.spiegelt, q.matrix ? [...q.matrix] : 0]);
		const schluessel = JSON.stringify({...a, ausgeblendet: [...a.ausgeblendet].sort(), zusatz: kurz(a.zusatz), dynamisch: kurz(a.dynamisch)});
		if (schluessel === this.letzter) return;
		this.letzter = schluessel;
		const t0 = performance.now();
		this.stat.dreiecke = 0;
		if (this.canvas.width !== a.w || this.canvas.height !== a.h) {
			this.canvas.width = a.w;
			this.canvas.height = a.h;
		}
		const cam = normalizeCam(a.cam);
		const z = this.ziele(a.w, a.h, a.msaa);
		const near = Math.max(0.35, Math.min(4, (cam.y - 1) * 0.06));
		const vp = viewProjection(cam, a.w, a.h, near, 15000);
		gl.enable(gl.DEPTH_TEST);
		gl.depthFunc(gl.LEQUAL);
		if (a.licht.schatten > 0.01) this.schatten(a);
		// 1. Spiegelung
		const spiegeln = a.reflexe > 0.01 && this.schichten.some((s) => s.wasser && this.sichtbar(vp, s.b.min, s.b.max, 1));
		if (spiegeln) {
			gl.bindFramebuffer(gl.FRAMEBUFFER, z.reflFb);
			gl.viewport(0, 0, a.w >> 1, a.h >> 1);
			gl.clear(gl.DEPTH_BUFFER_BIT);
			this.koerper(a, cam, vp, -1);
			this.himmel(a, cam, -1, a.w, a.h);
			this.vegetation(a, cam, vp, -1, false);
			this.lichter(a, cam, vp, -1);
		}
		// 2. Hauptbild
		gl.bindFramebuffer(gl.FRAMEBUFFER, z.msFb);
		gl.viewport(0, 0, a.w, a.h);
		gl.clear(gl.DEPTH_BUFFER_BIT);
		this.koerper(a, cam, vp, 1);
		// Bodenschichten: gleiche Ebene, per Polygon-Offset gestaffelt
		gl.enable(gl.POLYGON_OFFSET_FILL);
		for (const s of [...this.schichten].filter((x) => !x.wasser).sort((x, y) => y.ebene - x.ebene)) {
			if (!this.sichtbar(vp, s.b.min, s.b.max, 1)) continue;
			gl.polygonOffset(-s.ebene * 1.2, -s.ebene * 6);
			for (const t of s.b.teile) {
				this.material(t.mat, false, true, a, cam, vp, 1);
				gl.bindVertexArray(s.b.vao);
				gl.drawElements(gl.TRIANGLES, t.n, gl.UNSIGNED_INT, t.von * 4);
				this.stat.dreiecke += t.n / 3;
			}
		}
		gl.disable(gl.POLYGON_OFFSET_FILL);
		if (spiegeln || a.reflexe <= 0.01) {
			const w = this.water;
			this.use(w, a, cam);
			gl.uniformMatrix4fv(w.u.uVP, false, vp);
			gl.uniformMatrix4fv(w.u.uModel, false, IDENT);
			gl.uniform1f(w.u.uMirror, 1);
			gl.activeTexture(gl.TEXTURE0);
			gl.bindTexture(gl.TEXTURE_2D, z.refl);
			gl.uniform1i(w.u.uRefl, 0);
			gl.uniform2f(w.u.uSize, a.w, a.h);
			gl.uniform3f(w.u.uDeep, ...a.licht.wasser.tief);
			gl.uniform3f(w.u.uShallow, ...a.licht.wasser.flach);
			gl.uniform2f(w.u.uWat, a.licht.wasser.spiegel * a.reflexe, a.licht.wasser.glanz);
			gl.uniform1f(w.u.uPxF, cam.f);
			for (const s of this.schichten) if (s.wasser) this.draw(s.b);
		}
		// Himmel zuletzt: nur noch dort, wo nichts davor steht
		this.himmel(a, cam, 1, a.w, a.h);
		this.vegetation(a, cam, vp, 1, a.msaa > 0);
		this.lichter(a, cam, vp, 1);
		// 3. Auflösen, Bloom, Endfassung
		gl.bindFramebuffer(gl.READ_FRAMEBUFFER, z.msFb);
		gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, z.colFb);
		gl.blitFramebuffer(0, 0, a.w, a.h, 0, 0, a.w, a.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
		gl.activeTexture(gl.TEXTURE0);
		const [b0, b1, b2, b3] = z.b;
		this.voll(this.bright, b0.f, b0.w, b0.h);
		gl.bindTexture(gl.TEXTURE_2D, z.col);
		gl.uniform1i(this.bright.u.uTex, 0);
		gl.uniform2f(this.bright.u.uPx, 1 / a.w, 1 / a.h);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
		const weich = (von: typeof b0, nach: typeof b0, dx: number, dy: number) => {
			this.voll(this.blur, nach.f, nach.w, nach.h);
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
		this.voll(this.post, null, a.w, a.h);
		gl.bindTexture(gl.TEXTURE_2D, z.col);
		gl.uniform1i(this.post.u.uTex, 0);
		gl.activeTexture(gl.TEXTURE1);
		gl.bindTexture(gl.TEXTURE_2D, b0.t);
		gl.uniform1i(this.post.u.uB1, 1);
		gl.activeTexture(gl.TEXTURE2);
		gl.bindTexture(gl.TEXTURE_2D, b2.t);
		gl.uniform1i(this.post.u.uB2, 2);
		gl.uniform1f(this.post.u.uBloom, a.licht.bloom * a.bloom);
		gl.uniform1f(this.post.u.uSatP, a.licht.saettigung);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
		gl.activeTexture(gl.TEXTURE0);
		this.stat.ms = performance.now() - t0;
	}
}
