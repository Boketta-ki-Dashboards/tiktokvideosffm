/**
 * Bild auf der Projektionsfläche (eigene Zeichnung, KEINE Nachbildung der echten Ausstellungsfilme): Panorama 4096 × 616 über drei Wände.
 * Zustände: Lichtlinien → Stadtpanorama → drei Epochen (links Fachwerk, Mitte Skyline, rechts Flughafen/Stadion/Techno) → Fachwerkstadt auf der Rückwand.
 */
import {hash, smoothstep} from '../../../world/math.ts';

const [W, H] = [4096, 616];
type C = CanvasRenderingContext2D;
const flaeche = () => {
	const c = document.createElement('canvas');
	c.width = W;
	c.height = H;
	return c;
};
const zeichne = (f: (g: C) => void) => {
	const c = flaeche();
	f(c.getContext('2d') as C);
	return c;
};

/** Stilisierte Hochhäuser: x, Breite, Höhe (px), Dachform. */
const TUERME: [number, number, number, string][] = [
	[-560, 46, 150, 'flach'], [-500, 60, 205, 'schraeg'], [-430, 44, 172, 'flach'], [-372, 58, 262, 'pyramide'], [-300, 40, 158, 'flach'], [-250, 62, 232, 'zwilling'], [-172, 48, 214, 'flach'],
	[-112, 66, 318, 'mast'], [-34, 46, 226, 'schraeg'], [22, 54, 268, 'rund'], [88, 44, 190, 'flach'], [142, 60, 288, 'mast'], [214, 50, 206, 'flach'], [276, 64, 246, 'schraeg'], [352, 42, 168, 'flach'],
	[404, 58, 224, 'pyramide'], [474, 46, 156, 'flach'], [532, 54, 188, 'zwilling'],
];
const turmPfad = (g: C, x: number, w: number, h: number, art: string, y: number) => {
	g.beginPath();
	g.moveTo(x, y);
	if (art === 'schraeg') { g.lineTo(x, y - h * 0.9); g.lineTo(x + w, y - h); }
	else if (art === 'pyramide') { g.lineTo(x, y - h * 0.8); g.lineTo(x + w / 2, y - h); g.lineTo(x + w, y - h * 0.8); }
	else if (art === 'rund') { g.lineTo(x, y - h * 0.94); g.quadraticCurveTo(x + w / 2, y - h * 1.04, x + w, y - h * 0.94); }
	else if (art === 'zwilling') { g.lineTo(x, y - h); g.lineTo(x + w * 0.44, y - h); g.lineTo(x + w * 0.44, y - h * 0.86); g.lineTo(x + w * 0.56, y - h * 0.86); g.lineTo(x + w * 0.56, y - h * 0.94); g.lineTo(x + w, y - h * 0.94); }
	else if (art === 'mast') { g.lineTo(x, y - h * 0.82); g.lineTo(x + w * 0.42, y - h * 0.82); g.lineTo(x + w * 0.46, y - h); g.lineTo(x + w * 0.54, y - h); g.lineTo(x + w * 0.58, y - h * 0.82); g.lineTo(x + w, y - h * 0.82); }
	else { g.lineTo(x, y - h); g.lineTo(x + w, y - h); }
	g.lineTo(x + w, y);
	g.closePath();
};
const skyline = (g: C, mx: number, y: number, k: number, farbe: string, fenster: number, saat: number) => {
	for (const [i, [x, w, h, art]] of TUERME.entries()) {
		turmPfad(g, mx + x * k, w * k, h * k, art, y);
		g.fillStyle = farbe;
		g.fill();
		g.save();
		g.clip();
		for (let yy = y - h * k; yy < y - 6; yy += 7 * k)
			for (let xx = mx + x * k + 4; xx < mx + (x + w) * k - 3; xx += 6 * k) {
				const r = hash(saat + i * 977 + Math.round(yy * 3) * 31 + Math.round(xx * 7));
				if (r > fenster) continue;
				g.fillStyle = r < fenster * 0.3 ? '#CFE6FF' : r < fenster * 0.75 ? '#FFC979' : '#FF9F55';
				g.fillRect(xx, yy, 3.4 * k, 4 * k);
			}
		g.restore();
	}
};
const fluss = (g: C, x0: number, x1: number, y: number, farben: string[], saat: number) => {
	const v = g.createLinearGradient(0, y, 0, H);
	v.addColorStop(0, farben[0]);
	v.addColorStop(1, farben[1]);
	g.fillStyle = v;
	g.fillRect(x0, y, x1 - x0, H - y);
	for (let i = 0; i < (x1 - x0) / 9; i++) {
		const x = x0 + (x1 - x0) * hash(saat + i * 3);
		const yy = y + 4 + (H - y - 8) * hash(saat + i * 5 + 1);
		g.fillStyle = farben[2 + (i % (farben.length - 2))];
		g.globalAlpha = 0.16 + 0.4 * hash(saat + i * 7);
		g.fillRect(x, yy, 14 + 60 * hash(saat + i), 2.2);
	}
	g.globalAlpha = 1;
};
/** Fachwerkhaus mit Giebel (Ansicht). */
const haus = (g: C, x: number, y: number, w: number, h: number, putz: string, dach: string, saat: number) => {
	const dh = w * 0.62;
	g.fillStyle = putz;
	g.fillRect(x, y - h, w, h);
	g.beginPath();
	g.moveTo(x - w * 0.06, y - h);
	g.lineTo(x + w / 2, y - h - dh);
	g.lineTo(x + w * 1.06, y - h);
	g.closePath();
	g.fillStyle = dach;
	g.fill();
	g.beginPath();
	g.moveTo(x + w * 0.05, y - h);
	g.lineTo(x + w / 2, y - h - dh * 0.86);
	g.lineTo(x + w * 0.95, y - h);
	g.closePath();
	g.fillStyle = putz;
	g.fill();
	g.strokeStyle = '#4A2C1A';
	g.lineWidth = Math.max(3, w * 0.035);
	const n = 4;
	const st = Math.max(2, Math.round(h / (w * 0.42)));
	g.beginPath();
	for (let i = 0; i <= n; i++) { g.moveTo(x + (w * i) / n, y); g.lineTo(x + (w * i) / n, y - h); }
	for (let j = 0; j <= st; j++) { g.moveTo(x, y - (h * j) / st); g.lineTo(x + w, y - (h * j) / st); }
	for (let j = 0; j < st; j++) for (const i of [0, n - 1]) { const a = y - (h * j) / st; const c = y - (h * (j + 1)) / st; g.moveTo(x + (w * (i + (i ? 1 : 0))) / n, a); g.lineTo(x + (w * (i + (i ? 0 : 1))) / n, c); }
	g.moveTo(x + w * 0.05, y - h); g.lineTo(x + w / 2, y - h - dh * 0.86); g.lineTo(x + w * 0.95, y - h);
	g.moveTo(x + w * 0.27, y - h - dh * 0.4); g.lineTo(x + w * 0.73, y - h - dh * 0.4);
	g.moveTo(x + w / 2, y - h); g.lineTo(x + w / 2, y - h - dh * 0.84);
	g.stroke();
	for (let j = 0; j < st; j++) for (let i = 0; i < n; i++) {
		if (hash(saat + i * 7 + j * 3) < 0.36) continue;
		const a = x + (w * (i + 0.26)) / n;
		const c = y - (h * (j + 0.74)) / st;
		g.fillStyle = hash(saat + i + j * 11) > 0.35 ? '#FFD27A' : '#5B4636';
		g.fillRect(a, c, (w / n) * 0.48, (h / st) * 0.42);
	}
};
const himmel = (g: C, x0: number, x1: number, oben: string, unten: string) => {
	const v = g.createLinearGradient(0, 0, 0, H * 0.86);
	v.addColorStop(0, oben);
	v.addColorStop(1, unten);
	g.fillStyle = v;
	g.fillRect(x0, 0, x1 - x0, H);
};
const altstadt = (g: C, x0: number, x1: number, k: number, saat: number) => {
	himmel(g, x0, x1, '#7A4A2A', '#F2B45E');
	g.fillStyle = 'rgba(120,66,36,0.55)';
	for (let i = 0; i < (x1 - x0) / 60; i++) { const x = x0 + i * 60 + 20 * hash(saat + i); const h = (90 + 90 * hash(saat + i * 3)) * k; g.beginPath(); g.moveTo(x, H * 0.84); g.lineTo(x, H * 0.84 - h * 0.6); g.lineTo(x + 34, H * 0.84 - h); g.lineTo(x + 68, H * 0.84 - h * 0.6); g.lineTo(x + 68, H * 0.84); g.fill(); }
	// gotischer Turm, allgemein stilisiert
	const tx = x0 + (x1 - x0) * 0.56;
	g.fillStyle = '#8E3F2C';
	g.fillRect(tx, H * 0.84 - 250 * k, 70 * k, 250 * k);
	g.beginPath(); g.moveTo(tx - 4, H * 0.84 - 248 * k); g.lineTo(tx + 35 * k, H * 0.84 - 345 * k); g.lineTo(tx + 74 * k, H * 0.84 - 248 * k); g.fill();
	g.fillStyle = '#E9A35C';
	for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) g.fillRect(tx + (14 + i * 28) * k, H * 0.84 - (225 - j * 55) * k, 12 * k, 34 * k);
	const P = ['#F3DFB8', '#EAC79A', '#F0D2A2', '#DDB48A', '#F6E7C8'];
	const D = ['#7B3A26', '#69301F', '#8A4830'];
	let x = x0 - 20;
	let i = 0;
	while (x < x1) {
		const w = (96 + 46 * hash(saat + i * 11)) * k;
		haus(g, x, H * 0.86, w, (112 + 76 * hash(saat + i * 17)) * k, P[i % 5], D[i % 3], saat + i * 31);
		x += w * 1.02;
		i++;
	}
	const v = g.createLinearGradient(0, H * 0.85, 0, H);
	v.addColorStop(0, '#8A5B38');
	v.addColorStop(1, '#5B3823');
	g.fillStyle = v;
	g.fillRect(x0, H * 0.86, x1 - x0, H * 0.14);
	for (let q = 0; q < (x1 - x0) / 130; q++) { const sx = x0 + q * 130 + 40 * hash(saat + q * 5); g.fillStyle = q % 2 ? '#C5453A' : '#3E7C8C'; g.beginPath(); g.moveTo(sx, H * 0.83); g.lineTo(sx + 10, H * 0.775); g.lineTo(sx + 62, H * 0.775); g.lineTo(sx + 72, H * 0.83); g.fill(); g.fillStyle = '#5A3820'; g.fillRect(sx + 6, H * 0.83, 4, 34); g.fillRect(sx + 62, H * 0.83, 4, 34); g.fillRect(sx + 4, H * 0.875, 64, 9); }
};
/** weicher Übergang zwischen zwei Bildern an x mit Breite b */
const blende = (g: C, quelle: HTMLCanvasElement, x0: number, x1: number, b0: number, b1: number) => {
	const t = flaeche();
	const q = t.getContext('2d') as C;
	q.drawImage(quelle, 0, 0);
	q.globalCompositeOperation = 'destination-in';
	const v = q.createLinearGradient(x0 - b0, 0, x1 + b1, 0);
	const L = x1 + b1 - x0 + b0;
	v.addColorStop(0, 'rgba(0,0,0,0)');
	v.addColorStop(Math.max(0.0001, (2 * b0) / L), 'rgba(0,0,0,1)');
	v.addColorStop(Math.min(0.9999, 1 - (2 * b1) / L), 'rgba(0,0,0,1)');
	v.addColorStop(1, 'rgba(0,0,0,0)');
	q.fillStyle = v;
	q.fillRect(0, 0, W, H);
	g.drawImage(t, 0, 0);
};

let lager: null | {stadt: HTMLCanvasElement; epochen: HTMLCanvasElement; alt: HTMLCanvasElement; linien: HTMLCanvasElement; geteilt: () => HTMLCanvasElement} = null;
const vorrat = () => {
	if (lager) return lager;
	const stadt = zeichne((g) => {
		himmel(g, 0, W, '#071238', '#3A5FA8');
		for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(220,235,255,${0.2 + 0.5 * hash(i)})`; g.fillRect(W * hash(i * 3 + 1), H * 0.5 * hash(i * 5 + 2), 2, 2); }
		for (const [mx, k, f] of [[620, 1.1, 0.3], [3480, 1.1, 0.3]] as const) skyline(g, mx, H * 0.8, k, '#122450', f, 40);
		skyline(g, W / 2 + 20, H * 0.8, 1.36, '#0C1A3E', 0.42, 7);
		g.fillStyle = '#0A1430';
		for (let x = 0; x < W; x += 46) g.fillRect(x, H * 0.8 - 20 - 34 * hash(x), 44, 60);
		for (let x = 0; x < W; x += 13) { g.fillStyle = hash(x * 3) > 0.5 ? '#FFC979' : '#88B6F5'; if (hash(x) > 0.45) g.fillRect(x, H * 0.8 - 14 * hash(x * 7), 4, 4); }
		fluss(g, 0, W, H * 0.8, ['#1B3A78', '#081633', '#FFC979', '#9CCBFF', '#FF8C5C'], 90);
	});
	const alt = zeichne((g) => altstadt(g, 0, W, 1.42, 50));
	const modern = zeichne((g) => {
		himmel(g, 0, W, '#160B3A', '#6B2E86');
		// Flughafen
		g.fillStyle = '#1A1746';
		g.fillRect(2680, H * 0.69, 520, 90);
		for (let x = 2690; x < 3190; x += 15) for (let j = 0; j < 4; j++) { g.fillStyle = hash(x + j * 7) > 0.35 ? '#BFE4FF' : '#4B5FA8'; g.fillRect(x, H * 0.7 + j * 18, 10, 11); }
		g.fillStyle = '#2A2560'; g.fillRect(2990, H * 0.44, 22, 160); g.beginPath(); g.moveTo(2972, H * 0.44); g.lineTo(3030, H * 0.44); g.lineTo(3018, H * 0.38); g.lineTo(2984, H * 0.38); g.fill();
		g.fillStyle = '#CDEBFF'; g.fillRect(2980, H * 0.4, 42, 14);
		g.save(); g.translate(2990, H * 0.22); g.rotate(-0.16); g.fillStyle = '#EAF2FF'; g.beginPath(); g.ellipse(0, 0, 120, 13, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-96, 0); g.lineTo(-128, -46); g.lineTo(-104, -46); g.lineTo(-62, -4); g.fill(); g.beginPath(); g.moveTo(22, 4); g.lineTo(-46, 54); g.lineTo(-22, 54); g.lineTo(58, 6); g.fill(); g.restore();
		// Stadion
		g.strokeStyle = '#FF5C74'; g.lineWidth = 7;
		for (let i = 0; i < 5; i++) { g.globalAlpha = 0.95 - i * 0.14; g.beginPath(); g.ellipse(3420, H * 0.79, 215 - i * 24, 74 - i * 11, 0, Math.PI, 0); g.stroke(); }
		g.globalAlpha = 1; g.fillStyle = '#2FA45C'; g.beginPath(); g.ellipse(3420, H * 0.8, 112, 17, 0, 0, 7); g.fill();
		for (let i = 0; i < 9; i++) { const x = 3230 + i * 47; g.fillStyle = 'rgba(255,255,255,0.16)'; g.beginPath(); g.moveTo(x, H * 0.61); g.lineTo(3330 + i * 22, H * 0.8); g.lineTo(3352 + i * 22, H * 0.8); g.fill(); g.fillStyle = '#FFFFFF'; g.fillRect(x - 6, H * 0.595, 12, 7); }
		// Techno-Lichtlinien
		for (let i = 0; i < 26; i++) { const c = ['#FF4FD8', '#5FE0FF', '#A46BFF'][i % 3]; g.strokeStyle = c; g.globalAlpha = 0.75; g.lineWidth = 3 + 3 * hash(i); g.beginPath(); g.moveTo(3760 + 10 * i, 14); g.lineTo(3640 + 480 * hash(i * 5), H * 0.86); g.stroke(); }
		g.globalAlpha = 1;
		fluss(g, 0, W, H * 0.85, ['#3B1C66', '#140A30', '#FF7AD8', '#7FE0FF', '#FFC979'], 200);
	});
	const epochen = zeichne((g) => {
		g.drawImage(stadt, 0, 0);
		const a = zeichne((q) => altstadt(q, 0, 1660, 1.4, 300));
		blende(g, a, 0, 1330, 1, 110);
		g.drawImage(modern, 0, 0, 1, 1, 0, 0, 1, 1);
		blende(g, modern, 2770, W, 110, 1);
	});
	const linien = zeichne((g) => {
		g.strokeStyle = '#8FE0FF';
		g.lineWidth = 3.4;
		g.shadowColor = '#4FB8FF';
		g.shadowBlur = 14;
		for (const [mx, k] of [[W / 2 + 20, 1.36], [620, 1.1], [3480, 1.1]] as const) for (const [x, w, h, art] of TUERME) { turmPfad(g, mx + x * k, w * k, h * k, art, H * 0.8); g.stroke(); }
		for (let j = 0; j < 6; j++) { g.globalAlpha = 0.9 - j * 0.12; g.beginPath(); for (let x = 0; x <= W; x += 16) g.lineTo(x, H * 0.82 + j * 13 + 4 * Math.sin(x * 0.012 + j * 1.7)); g.stroke(); }
		g.globalAlpha = 1;
	});
	let halb: HTMLCanvasElement | null = null;
	const geteilt = () => (halb ??= zeichne((g) => {
		g.drawImage(stadt, 0, 0);
		skyline(g, W * 0.72, H * 0.8, 1.5, '#0C1A3E', 0.5, 21);
		fluss(g, W / 2, W, H * 0.8, ['#1B3A78', '#081633', '#FFC979', '#9CCBFF', '#FF8C5C'], 91);
		blende(g, alt, 0, W * 0.49, 1, 50);
	}));
	lager = {stadt, epochen, alt, linien, geteilt};
	return lager;
};

export type Projektion = {/** 0–1 Lichtlinien wandern von der Mitte nach außen. */ linien: number; /** 0–1 Stadtpanorama. */ stadt: number; /** 0–1 drei Epochen. */ epochen: number; /** 0–1 Fachwerkstadt überall. */ alt: number; /** 0–1 Titelbild: links Fachwerkstadt, rechts Skyline. */ geteilt?: number; hell?: number};
let ziel: HTMLCanvasElement | null = null;
export const maleProjektion = (p: Projektion, t: number): HTMLCanvasElement => {
	const v = vorrat();
	ziel ??= flaeche();
	const g = ziel.getContext('2d') as C;
	g.globalAlpha = 1;
	g.globalCompositeOperation = 'source-over';
	g.fillStyle = '#04081A';
	g.fillRect(0, 0, W, H);
	const fenster = (bild: HTMLCanvasElement, u: number, alpha: number) => {
		if (u <= 0.001 || alpha <= 0.001) return;
		const b = (W / 2) * Math.min(1, u);
		g.globalAlpha = alpha;
		g.drawImage(bild, W / 2 - b, 0, 2 * b, H, W / 2 - b, 0, 2 * b, H);
		g.globalAlpha = 1;
	};
	fenster(v.linien, smoothstep(0, 1, p.linien), 1 - 0.75 * p.stadt);
	fenster(v.stadt, p.stadt, smoothstep(0, 0.3, p.stadt));
	if (p.epochen > 0.001) { g.globalAlpha = p.epochen; g.drawImage(v.epochen, 0, 0); g.globalAlpha = 1; }
	if (p.alt > 0.001) { g.globalAlpha = p.alt; g.drawImage(v.alt, 0, 0); g.globalAlpha = 1; }
	if ((p.geteilt ?? 0) > 0.001) { g.globalAlpha = p.geteilt as number; g.drawImage(v.geteilt(), 0, 0); g.globalAlpha = 1; }
	// Lichtwelle über die gesamte Fläche (ruhig, kein Blitzen)
	g.globalCompositeOperation = 'lighter';
	for (const [k, s] of [[0, 0.0011], [0.5, 0.0008]] as const) {
		const x = ((t * s + k) % 1) * (W + 900) - 450;
		const l = g.createLinearGradient(x - 420, 0, x + 420, 0);
		l.addColorStop(0, 'rgba(120,180,255,0)');
		l.addColorStop(0.5, `rgba(150,200,255,${0.11 * Math.max(p.stadt, p.epochen, p.alt)})`);
		l.addColorStop(1, 'rgba(120,180,255,0)');
		g.fillStyle = l;
		g.fillRect(x - 420, 0, 840, H);
	}
	const an = Math.max(p.linien * 0.6, p.stadt, p.epochen, p.alt, p.geteilt ?? 0);
	for (let i = 0; i < 90; i++) {
		const y = H * (0.83 + 0.16 * hash(i * 3));
		const x = (W * hash(i * 7) + t * (0.35 + 0.6 * hash(i))) % W;
		g.fillStyle = `rgba(190,220,255,${0.22 * an * (0.5 + 0.5 * Math.sin(t * 0.05 + i))})`;
		g.fillRect(x, y, 46, 2);
	}
	g.globalCompositeOperation = 'source-over';
	if (p.hell !== undefined && p.hell < 1) { g.fillStyle = `rgba(4,8,26,${1 - p.hell})`; g.fillRect(0, 0, W, H); }
	return ziel;
};
