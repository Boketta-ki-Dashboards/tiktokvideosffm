import {CAM_CHANNELS, type CamChannel, type FullCam, lookAt, normalizeCam, projectPoint, unwrapAngle, type V3, type WorldCam} from '../math.ts';

/**
 * CINEMATIC CAMERA ENGINE 2.0 – ruckfreie Kamerafahrten für alle neuen Folgen (Standard ab 24.12.2026).
 *
 * Warum: Die alte `interpolateWorldCam` (Waldstadion.tsx, bleibt für fertige Folgen eingefroren) hatte zwei bestätigte Fehler:
 *  1. `cx`/`cy` wurden nicht interpoliert, sondern vom linken Schlüsselbild gehalten → Bildsprung von 10–310 px in EINEM Frame am Schlüsselbild.
 *  2. Easing je Abschnitt → an JEDEM Schlüsselbild volle Bremsung auf 0 und neues Anfahren („Stop and go“).
 * Dazu kamen je Szene getrennte Zeitachsen: bei Überblendungen zeigten beide Szenen verschiedene Kameras derselben Fahrt.
 *
 * So arbeitet die Engine:
 *  - alle Kanäle (x, y, z, pitch, yaw, f, cx, cy, roll) werden vor der Interpolation mit den Projektions-Vorgaben normalisiert,
 *  - Winkel laufen auf dem kürzesten Weg, die Brennweite im logarithmischen Maß (gleichmäßiger Zoom),
 *  - monotone kubische Hermite-Interpolation (Fritsch–Carlson): durchgehende Geschwindigkeit an den Schlüsselbildern, KEIN Überschwingen,
 *    also keine ungewollte Rückwärtsfahrt; danach ein kurzer symmetrischer Glättungskern → auch die Beschleunigung ist stetig,
 *  - `flight` fährt eine räumliche Kurve mit gleichmäßiger Bahngeschwindigkeit (Bogenlänge) ab,
 *  - ein `CameraPath` gilt in EPISODEN-Frames: aufeinanderfolgende Szenen lesen denselben Pfad (`useEpisodeFrame`) → bei Überblendungen deckungsgleich.
 */

export type CameraKey = {
	frame: number;
	cam: WorldCam;
	/** Bewusster Halt an diesem Schlüsselbild (Geschwindigkeit 0). Ohne Angabe fährt die Kamera durch. */
	halt?: boolean;
	/** Bewusster harter Schnitt: Der Pfad springt exakt auf diesem Frame auf die neue Kamera (nie geglättet, von der Prüfung ausgenommen). */
	schnitt?: boolean;
};

export type CameraPath = {
	/** Kamera zu einem (auch gebrochenen) Frame; vor/nach dem Pfad gilt die Randkamera. */
	at: (frame: number) => FullCam;
	from: number;
	to: number;
	/** Frames mit bewusstem harten Schnitt. */
	schnitte: number[];
};

export type PathOptions = {
	/** `ruhe` = weich aus dem Stand anfahren, `fahrt` = Szene beginnt bereits in Bewegung (Standard: ruhe). */
	start?: 'ruhe' | 'fahrt';
	/** `ruhe` = weich ausrollen, `fahrt` = bis zum letzten Frame in Bewegung (z. B. vor einem Schnitt). Standard: ruhe. */
	ende?: 'ruhe' | 'fahrt';
	/** Halbe Breite des Glättungskerns in Frames (Standard 9, 0 = aus). */
	glaettung?: number;
};

type Curve = {t: number[]; v: number[]; m: number[]};

/** Steigungen nach Fritsch–Carlson (monoton, kein Überschwingen). */
const monotoneSlopes = (t: number[], v: number[], halt: boolean[], start: 'ruhe' | 'fahrt', ende: 'ruhe' | 'fahrt'): number[] => {
	const n = t.length;
	const d: number[] = [];
	for (let i = 0; i < n - 1; i++) d.push((v[i + 1] - v[i]) / (t[i + 1] - t[i]));
	const m = new Array<number>(n).fill(0);
	for (let i = 1; i < n - 1; i++) {
		if (halt[i] || d[i - 1] * d[i] <= 0) continue;
		const h0 = t[i] - t[i - 1];
		const h1 = t[i + 1] - t[i];
		const w0 = 2 * h1 + h0;
		const w1 = h1 + 2 * h0;
		m[i] = (w0 + w1) / (w0 / d[i - 1] + w1 / d[i]);
	}
	const edge = (d0: number, d1: number | undefined, h0: number, h1: number | undefined) => {
		if (d1 === undefined || h1 === undefined) return d0;
		const e = ((2 * h0 + h1) * d0 - h0 * d1) / (h0 + h1);
		if (e * d0 <= 0) return 0;
		return Math.abs(e) > 3 * Math.abs(d0) ? 3 * d0 : e;
	};
	if (n > 1) {
		m[0] = start === 'ruhe' || halt[0] ? 0 : edge(d[0], d[1], t[1] - t[0], n > 2 ? t[2] - t[1] : undefined);
		m[n - 1] = ende === 'ruhe' || halt[n - 1] ? 0 : edge(d[n - 2], d[n - 3], t[n - 1] - t[n - 2], n > 2 ? t[n - 2] - t[n - 3] : undefined);
	}
	return m;
};

const evalCurve = (c: Curve, x: number): number => {
	const n = c.t.length;
	if (n === 1 || x <= c.t[0]) return c.v[0];
	if (x >= c.t[n - 1]) return c.v[n - 1];
	let i = 0;
	while (i < n - 2 && x > c.t[i + 1]) i++;
	const h = c.t[i + 1] - c.t[i];
	const s = (x - c.t[i]) / h;
	const s2 = s * s;
	const s3 = s2 * s;
	return (2 * s3 - 3 * s2 + 1) * c.v[i] + (s3 - 2 * s2 + s) * h * c.m[i] + (-2 * s3 + 3 * s2) * c.v[i + 1] + (s3 - s2) * h * c.m[i + 1];
};

/** Symmetrischer Glättungskern (Kosinus-Quadrat); an den Pfadenden wird punktsymmetrisch gespiegelt → Randwert und Randgeschwindigkeit bleiben exakt. */
const smoothEval = (c: Curve, x: number, r: number): number => {
	const t0 = c.t[0];
	const t1 = c.t[c.t.length - 1];
	if (x <= t0) return c.v[0];
	if (x >= t1) return c.v[c.v.length - 1];
	if (r < 0.5) return evalCurve(c, x);
	const N = 12;
	let sum = 0;
	let w = 0;
	for (let k = -N; k <= N; k++) {
		const u = k / (N + 1);
		const g = Math.cos((u * Math.PI) / 2) ** 2;
		const q = x + u * r;
		let val: number;
		if (q < t0) val = 2 * c.v[0] - evalCurve(c, 2 * t0 - q);
		else if (q > t1) val = 2 * c.v[c.v.length - 1] - evalCurve(c, 2 * t1 - q);
		else val = evalCurve(c, q);
		sum += val * g;
		w += g;
	}
	return sum / w;
};

const toChannel = (ch: CamChannel, v: number) => (ch === 'f' ? Math.log(v) : v);
const fromChannel = (ch: CamChannel, v: number) => (ch === 'f' ? Math.exp(v) : v);

const buildPiece = (keys: {frame: number; cam: FullCam; halt: boolean}[], o: Required<PathOptions>) => {
	const t = keys.map((k) => k.frame);
	const minSeg = t.length > 1 ? Math.min(...t.slice(1).map((x, i) => x - t[i])) : 0;
	const r = Math.min(o.glaettung, minSeg * 0.45);
	const halt = keys.map((k) => k.halt);
	const curves = {} as Record<CamChannel, Curve>;
	for (const ch of CAM_CHANNELS) {
		const v: number[] = [];
		for (const k of keys) {
			const raw = toChannel(ch, k.cam[ch]);
			v.push((ch === 'yaw' || ch === 'roll') && v.length ? unwrapAngle(raw, v[v.length - 1]) : raw);
		}
		curves[ch] = {t, v, m: monotoneSlopes(t, v, halt, o.start, o.ende)};
	}
	return (frame: number): FullCam => {
		const out = {} as FullCam;
		for (const ch of CAM_CHANNELS) out[ch] = fromChannel(ch, smoothEval(curves[ch], frame, r));
		return out;
	};
};

/**
 * Kamerapfad durch Schlüsselbilder (Frames in Episoden- oder Szenenzeit – aber eine zusammenhängende Fahrt = EIN Pfad).
 * Ersetzt `interpolateWorldCam(frame, keys, easing)` direkt: `cameraPath(keys).at(frame)`.
 */
export const cameraPath = (keys: CameraKey[], options: PathOptions = {}): CameraPath => {
	if (keys.length === 0) throw new Error('cameraPath: mindestens ein Schlüsselbild nötig');
	const o: Required<PathOptions> = {start: options.start ?? 'ruhe', ende: options.ende ?? 'ruhe', glaettung: options.glaettung ?? 9};
	const ks = keys.map((k) => ({frame: k.frame, cam: normalizeCam(k.cam), halt: k.halt ?? false, schnitt: k.schnitt ?? false}));
	for (let i = 1; i < ks.length; i++) {
		if (ks[i].frame <= ks[i - 1].frame) throw new Error(`cameraPath: Schlüsselbilder müssen aufsteigend sein (${ks[i - 1].frame} → ${ks[i].frame})`);
	}
	const pieces: {from: number; at: (f: number) => FullCam}[] = [];
	let run: typeof ks = [];
	for (const k of ks) {
		if (k.schnitt && run.length) {
			pieces.push({from: run[0].frame, at: buildPiece(run, {...o, ende: 'fahrt'})});
			run = [];
		}
		run.push(k);
	}
	pieces.push({from: run[0].frame, at: buildPiece(run, o)});
	return {
		from: ks[0].frame,
		to: ks[ks.length - 1].frame,
		schnitte: ks.filter((k, i) => i > 0 && k.schnitt).map((k) => k.frame),
		at: (frame) => {
			let i = pieces.length - 1;
			while (i > 0 && frame < pieces[i].from) i--;
			return pieces[i].at(frame);
		},
	};
};

/* ------------------------------------------------------------------ Fahrt mit gleichmäßiger Bahngeschwindigkeit */

export type FlightPoint = {
	pos: V3;
	/** Blickziel (Weltpunkt) – oder feste Winkel über `yaw`/`pitch`. */
	ziel?: V3;
	yaw?: number;
	pitch?: number;
	f?: number;
	cx?: number;
	cy?: number;
	roll?: number;
};

export type FlightOptions = {
	from: number;
	/** Dauer in Frames. */
	dauer: number;
	/** Anteil der Dauer zum weichen Anfahren (0 = Start in voller Fahrt). Standard 0,18. */
	anfahren?: number;
	/** Anteil der Dauer zum weichen Ausrollen (0 = Ende in voller Fahrt). Standard 0,22. */
	ausrollen?: number;
};

/** Fortschritt 0–1 mit weichem Anfahren, gleichmäßiger Reise und weichem Ausrollen (Beschleunigung stetig, Geschwindigkeit nie negativ). */
export const cruise = (u: number, a = 0.18, b = 0.22): number => {
	const x = Math.max(0, Math.min(1, u));
	// Geschwindigkeitsprofil: sin²-Rampen der Breite a und b, dazwischen 1 → Stammfunktion analytisch
	const ramp = (q: number, w: number) => (w <= 0 ? 0 : q / 2 - (w / (2 * Math.PI)) * Math.sin((Math.PI * q) / w));
	const total = 1 - a / 2 - b / 2;
	const s1 = x < a ? ramp(x, a) : a / 2 + Math.min(x, 1 - b) - a;
	const s2 = x > 1 - b && b > 0 ? b / 2 - ramp(1 - x, b) : 0;
	return Math.max(0, Math.min(1, (s1 + s2) / total));
};

const catmull = (p0: V3, p1: V3, p2: V3, p3: V3, u: number): V3 => {
	// zentripetale Catmull–Rom-Kurve (keine Schlaufen, kein Überschwingen bei ungleichen Abständen)
	const d = (a: V3, b: V3) => Math.max(1e-4, Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])));
	const t0 = 0;
	const t1 = t0 + d(p0, p1);
	const t2 = t1 + d(p1, p2);
	const t3 = t2 + d(p2, p3);
	const t = t1 + (t2 - t1) * u;
	const mix = (a: V3, b: V3, ta: number, tb: number): V3 => {
		const k = (t - ta) / (tb - ta);
		return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
	};
	const a1 = mix(p0, p1, t0, t1);
	const a2 = mix(p1, p2, t1, t2);
	const a3 = mix(p2, p3, t2, t3);
	return mix(mix(a1, a2, t0, t2), mix(a2, a3, t1, t3), t1, t2);
};

/**
 * Räumliche Kamerafahrt durch Wegpunkte mit Bogenlängen-Parametrisierung: Die Kamera ist zwischen den Punkten überall gleich schnell,
 * egal wie weit sie auseinanderliegen. Blickziele werden als Weltpunkte weich überblendet (kontrollierte Zielverfolgung).
 */
export const flight = (points: FlightPoint[], options: FlightOptions): CameraPath => {
	if (points.length < 2) throw new Error('flight: mindestens zwei Wegpunkte nötig');
	const P = points.map((p) => p.pos);
	const ext = (a: V3, b: V3): V3 => [2 * a[0] - b[0], 2 * a[1] - b[1], 2 * a[2] - b[2]];
	const Q = [ext(P[0], P[1]), ...P, ext(P[P.length - 1], P[P.length - 2])];
	const STEPS = 48;
	const pts: V3[] = [P[0]];
	const cum = [0];
	const keyS = [0];
	for (let i = 0; i < P.length - 1; i++) {
		for (let k = 1; k <= STEPS; k++) {
			const q = catmull(Q[i], Q[i + 1], Q[i + 2], Q[i + 3], k / STEPS);
			const l = pts[pts.length - 1];
			cum.push(cum[cum.length - 1] + Math.hypot(q[0] - l[0], q[1] - l[1], q[2] - l[2]));
			pts.push(q);
		}
		keyS.push(cum[cum.length - 1]);
	}
	const total = cum[cum.length - 1] || 1;
	const posAt = (s: number): V3 => {
		const d = Math.max(0, Math.min(total, s));
		let lo = 0;
		let hi = cum.length - 1;
		while (hi - lo > 1) {
			const mid = (lo + hi) >> 1;
			if (cum[mid] <= d) lo = mid;
			else hi = mid;
		}
		const h = cum[hi] - cum[lo] || 1;
		const u = (d - cum[lo]) / h;
		return [pts[lo][0] + (pts[hi][0] - pts[lo][0]) * u, pts[lo][1] + (pts[hi][1] - pts[lo][1]) * u, pts[lo][2] + (pts[hi][2] - pts[lo][2]) * u];
	};
	// Blick als Punkt in fester Entfernung bzw. Zielpunkt; alle Zusatzkanäle monoton über die Bogenlänge
	const t = keyS.map((s, i) => s / total + i * 1e-6);
	const halt = points.map(() => false);
	const curve = (v: number[]): Curve => ({t, v, m: monotoneSlopes(t, v, halt, 'fahrt', 'fahrt')});
	const useTarget = points.every((p) => p.ziel);
	const target = useTarget ? ([0, 1, 2] as const).map((k) => curve(points.map((p) => (p.ziel as V3)[k]))) : null;
	const ang = points.map((p) => (p.ziel ? lookAt(p.pos, p.ziel) : {yaw: p.yaw ?? 0, pitch: p.pitch ?? 0}));
	const yawV: number[] = [];
	for (const a of ang) yawV.push(yawV.length ? unwrapAngle(a.yaw, yawV[yawV.length - 1]) : a.yaw);
	const yawC = curve(yawV);
	const pitchC = curve(ang.map((a) => a.pitch));
	const full = points.map((p) => normalizeCam({x: 0, y: 0, z: 0, pitch: 0, f: p.f, cx: p.cx, cy: p.cy, roll: p.roll}));
	const fC = curve(full.map((c) => Math.log(c.f)));
	const cxC = curve(full.map((c) => c.cx));
	const cyC = curve(full.map((c) => c.cy));
	const rollC = curve(full.map((c) => c.roll));
	const R = 0.5 / points.length;
	const {from, dauer, anfahren = 0.18, ausrollen = 0.22} = options;
	return {
		from,
		to: from + dauer,
		schnitte: [],
		at: (frame) => {
			const u = cruise((frame - from) / dauer, anfahren, ausrollen);
			const pos = posAt(u * total);
			let look = {yaw: smoothEval(yawC, u, R), pitch: smoothEval(pitchC, u, R)};
			if (target) {
				const l = lookAt(pos, [smoothEval(target[0], u, R), smoothEval(target[1], u, R), smoothEval(target[2], u, R)]);
				look = {yaw: unwrapAngle(l.yaw, look.yaw), pitch: l.pitch};
			}
			return {x: pos[0], y: pos[1], z: pos[2], ...look, f: Math.exp(smoothEval(fC, u, R)), cx: smoothEval(cxC, u, R), cy: smoothEval(cyC, u, R), roll: smoothEval(rollC, u, R)};
		},
	};
};

/** Fahrt um einen Mittelpunkt (Orbit) mit festem Blickziel. */
export const orbit = (o: {mitte: V3; radius: [number, number]; hoehe: [number, number]; winkel: [number, number]; ziel?: V3; f?: [number, number]; cy?: [number, number]; from: number; dauer: number; anfahren?: number; ausrollen?: number}): CameraPath => {
	const ziel = o.ziel ?? o.mitte;
	const f = o.f ?? [1000, 1000];
	const cy = o.cy ?? [960, 960];
	return {
		from: o.from,
		to: o.from + o.dauer,
		schnitte: [],
		at: (frame) => {
			const u = cruise((frame - o.from) / o.dauer, o.anfahren ?? 0.18, o.ausrollen ?? 0.22);
			const mix = (a: [number, number]) => a[0] + (a[1] - a[0]) * u;
			const w = (mix(o.winkel) * Math.PI) / 180;
			const r = mix(o.radius);
			const pos: V3 = [o.mitte[0] + Math.sin(w) * r, mix(o.hoehe), o.mitte[2] + Math.cos(w) * r];
			const l = lookAt(pos, ziel);
			// Gierwinkel stetig entlang des Orbits (Blick zur Mitte = Winkel + 180°)
			return {x: pos[0], y: pos[1], z: pos[2], yaw: unwrapAngle(l.yaw, mix(o.winkel) + 180), pitch: l.pitch, f: Math.exp(Math.log(f[0]) + (Math.log(f[1]) - Math.log(f[0])) * u), cx: 540, cy: mix(cy), roll: 0};
		},
	};
};

/**
 * Pfade zu einer durchgehenden Fahrt verbinden: Jeder Pfad gibt Position UND Geschwindigkeit weich an den nächsten ab (`ueberlappung` Frames, in denen
 * beide Pfade gemischt werden). Ohne Überlappung entsteht ein bewusster harter Schnitt.
 */
export const joinPaths = (parts: {path: CameraPath; ueberlappung?: number}[]): CameraPath => {
	const schnitte = parts.flatMap((p, i) => [...p.path.schnitte, ...(i > 0 && !p.ueberlappung ? [p.path.from] : [])]);
	return {
		from: parts[0].path.from,
		to: parts[parts.length - 1].path.to,
		schnitte,
		at: (frame) => {
			let cam = parts[0].path.at(frame);
			for (let i = 1; i < parts.length; i++) {
				const {path, ueberlappung = 0} = parts[i];
				if (frame < path.from) break;
				const next = path.at(frame);
				const u = ueberlappung > 0 ? Math.min(1, (frame - path.from) / ueberlappung) : 1;
				if (u >= 1) {
					cam = next;
					continue;
				}
				const w = u * u * u * (u * (6 * u - 15) + 10);
				const out = {} as FullCam;
				for (const ch of CAM_CHANNELS) {
					const a = toChannel(ch, cam[ch]);
					const b0 = toChannel(ch, next[ch]);
					const b = ch === 'yaw' || ch === 'roll' ? unwrapAngle(b0, a) : b0;
					out[ch] = fromChannel(ch, a + (b - a) * w);
				}
				cam = out;
			}
			return cam;
		},
	};
};

/** Kleine dauerhafte Bewegung (Atmen der Kamera), damit nie ein Standbild entsteht – Auslenkung in Metern/Grad, ohne Sprünge. */
export const withDrift = (path: CameraPath, o: {x?: number; y?: number; yaw?: number; periode?: number}): CameraPath => ({
	...path,
	at: (frame) => {
		const c = path.at(frame);
		const w = (2 * Math.PI * (frame - path.from)) / (o.periode ?? 420);
		return {...c, x: c.x + (o.x ?? 0) * Math.sin(w), y: c.y + (o.y ?? 0) * Math.sin(w * 0.7 + 1) - (o.y ?? 0) * Math.sin(1), yaw: c.yaw + (o.yaw ?? 0) * Math.sin(w * 0.8)};
	},
});

/* ------------------------------------------------------------------ Prüfung (Tests, scripts/world/check-camera.mjs) */

export type CameraFinding = {frame: number; art: 'sprung' | 'stop' | 'rueckwaerts' | 'projektion' | 'ruck'; wert: number; text: string};
export type CameraReport = {frames: number; maxPx: number; maxRuckPx: number; maxCenterPx: number; befunde: CameraFinding[]};

/**
 * Prüft einen Pfad Frame für Frame an projizierten Weltpunkten: einzelne Geschwindigkeitsausreißer („Sprung“), Halt mitten in der Fahrt („stop“),
 * Rückwärtsbewegung gegen die Fahrtrichtung, Sprünge des Projektionszentrums. Bewusste Schnitte und Halte (`erlaubt`) werden ausgenommen.
 */
export const checkCamera = (path: Pick<CameraPath, 'at' | 'from' | 'to' | 'schnitte'>, points: V3[], o: {vorwaerts?: boolean; halte?: number[]; stopPruefen?: boolean} = {}): CameraReport => {
	const befunde: CameraFinding[] = [];
	const cams: FullCam[] = [];
	for (let f = path.from; f <= path.to; f++) cams.push(path.at(f));
	const cut = new Set(path.schnitte);
	const step = (i: number): number | null => {
		if (cut.has(path.from + i)) return null;
		const d: number[] = [];
		for (const p of points) {
			const a = projectPoint(cams[i - 1], p, 5);
			const b = projectPoint(cams[i], p, 5);
			if (!a || !b || a.x < -400 || a.x > 1480 || a.y < -400 || a.y > 2320) continue;
			d.push(Math.hypot(b.x - a.x, b.y - a.y));
		}
		if (d.length === 0) return null;
		d.sort((x, y) => x - y);
		return d[d.length >> 1];
	};
	const v: (number | null)[] = [null];
	for (let i = 1; i < cams.length; i++) v.push(step(i));
	let maxPx = 0;
	let maxRuckPx = 0;
	let maxCenterPx = 0;
	const peak = Math.max(0, ...v.filter((x): x is number => x !== null));
	for (let i = 1; i < cams.length; i++) {
		const frame = path.from + i;
		if (cut.has(frame)) continue;
		const a = cams[i - 1];
		const b = cams[i];
		const dc = Math.hypot(b.cx - a.cx, b.cy - a.cy);
		maxCenterPx = Math.max(maxCenterPx, dc);
		if (dc > 9) befunde.push({frame, art: 'projektion', wert: dc, text: `Projektionszentrum springt um ${dc.toFixed(1)} px`});
		const cur = v[i];
		if (cur === null) continue;
		maxPx = Math.max(maxPx, cur);
		const prev = v[i - 1];
		const next = v[i + 1];
		if (prev !== null && prev !== undefined) {
			const j = Math.abs(cur - prev);
			maxRuckPx = Math.max(maxRuckPx, j);
			if (next !== null && next !== undefined && cur > 3 && cur > 2.2 * Math.max(prev, next, 0.8)) befunde.push({frame, art: 'sprung', wert: cur, text: `Einzelner Bildsprung ${cur.toFixed(1)} px (davor ${prev.toFixed(1)}, danach ${next.toFixed(1)})`});
			else if (j > Math.max(4, 0.35 * peak)) befunde.push({frame, art: 'ruck', wert: j, text: `Geschwindigkeit ändert sich um ${j.toFixed(1)} px/Frame²`});
		}
	}
	if (o.stopPruefen !== false && peak > 2) {
		// Halt mitten in der Fahrt: lokales Minimum < 12 % der umgebenden Geschwindigkeit
		const W = 14;
		// Eigenbewegung der Kamera (Meter + Grad): fährt sie genau auf ihr Ziel zu, bewegen sich dessen Bildpunkte kaum – das ist kein Halt
		const eigen = (i: number) => Math.hypot(cams[i].x - cams[i - 1].x, cams[i].y - cams[i - 1].y, cams[i].z - cams[i - 1].z) + 2 * Math.hypot(cams[i].yaw - cams[i - 1].yaw, cams[i].pitch - cams[i - 1].pitch);
		for (let i = W; i < cams.length - W; i++) {
			const cur = v[i];
			if (cur === null || cur > 0.12 * peak) continue;
			const um = Math.max(...Array.from({length: 2 * W - 1}, (_, k) => eigen(Math.max(1, i - W + 1 + k))));
			if (eigen(i) > 0.3 * um) continue;
			const frame = path.from + i;
			// Nur innerhalb derselben Einstellung vergleichen: Anfahren nach einem harten Schnitt ist kein Halt mitten in der Fahrt
			const ab = Math.max(0, ...path.schnitte.filter((c) => c <= frame).map((c) => c - path.from + 1));
			const bis = Math.min(cams.length, ...path.schnitte.filter((c) => c > frame).map((c) => c - path.from));
			const l = Math.max(0, ...v.slice(Math.max(ab, i - W), i).map((x) => x ?? 0));
			const r = Math.max(0, ...v.slice(i + 1, Math.min(bis, i + 1 + W)).map((x) => x ?? 0));
			if (l > 0.3 * peak && r > 0.3 * peak && !(o.halte ?? []).some((h) => Math.abs(h - frame) < W)) {
				befunde.push({frame, art: 'stop', wert: cur, text: `Fahrt kommt mittendrin fast zum Stehen (${cur.toFixed(2)} px/Frame zwischen ${l.toFixed(1)} und ${r.toFixed(1)})`});
				i += W;
			}
		}
	}
	if (o.vorwaerts) {
		for (let i = 1; i < cams.length; i++) {
			if (cut.has(path.from + i)) continue;
			const a = cams[i - 1];
			const b = cams[i];
			const yaw = (a.yaw * Math.PI) / 180;
			const pitch = (a.pitch * Math.PI) / 180;
			const fwd = (b.x - a.x) * Math.sin(yaw) * Math.cos(pitch) - (b.y - a.y) * Math.sin(pitch) + (b.z - a.z) * Math.cos(yaw) * Math.cos(pitch);
			if (fwd < -0.02) befunde.push({frame: path.from + i, art: 'rueckwaerts', wert: fwd, text: `Kamera fährt ${(-fwd).toFixed(2)} m rückwärts`});
		}
	}
	return {frames: cams.length, maxPx, maxRuckPx, maxCenterPx, befunde};
};
