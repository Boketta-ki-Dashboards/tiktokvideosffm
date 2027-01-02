import {hash} from '../math.ts';
import type {Jahreszeit} from '../lighting.ts';

/** Baum-Atlas (4 Varianten à 256 px + Straßenlaterne), deterministisch gezeichnet: Winter = kahle Kronen, Sommer/Herbst = Laub. */
export const baumAtlas = (saison: Jahreszeit): HTMLCanvasElement => {
	const S = 256;
	const c = document.createElement('canvas');
	c.width = S * 5;
	c.height = S;
	const g = c.getContext('2d') as CanvasRenderingContext2D;
	let k = saison === 'winter' ? 11 : saison === 'sommer' ? 500 : 900;
	const r = () => hash(k++ * 7717);
	for (let v = 0; v < 4; v++) {
		g.save();
		g.beginPath();
		g.rect(v * S, 0, S, S);
		g.clip();
		g.translate(v * S + S / 2, S - 2);
		const ast = (x: number, y: number, a: number, l: number, w: number, d: number) => {
			let x1 = x + Math.cos(a) * l;
			let y1 = y - Math.sin(a) * l;
			// Krone als leicht unregelmäßige Ellipse: Zweige enden vor dem Zellenrand (sonst wirkt der Baum rechteckig beschnitten)
			let ende = false;
			if (saison === 'winter' && Math.hypot(x1 / (S * 0.45), (y1 + S * 0.6) / (S * 0.36)) > 0.9 + 0.12 * r()) {
				const kurz = d > 2 ? 0.45 : 0.75;
				x1 = Math.max(-S * 0.47, Math.min(S * 0.47, x + Math.cos(a) * l * kurz));
				y1 = Math.max(-S * 0.97, y - Math.sin(a) * l * kurz);
				ende = d > 0;
			}
			g.lineWidth = w;
			g.strokeStyle = saison === 'winter' ? (d > 4 ? '#6b625c' : '#574c46') : '#4a3d33';
			g.beginPath();
			g.moveTo(x, y);
			g.quadraticCurveTo(x + Math.cos(a + 0.18 * (r() - 0.5)) * l * 0.55, y - Math.sin(a) * l * 0.55, x1, y1);
			g.stroke();
			if (ende || d >= (saison === 'winter' ? 7 : 4) || l < 3.5) return;
			const n = d < 2 ? 3 : r() < 0.65 ? 2 : 3;
			for (let i = 0; i < n; i++) ast(x1, y1, a + (i - (n - 1) / 2) * (0.62 + 0.25 * r()) + (r() - 0.5) * 0.3 + (Math.PI / 2 - a) * 0.08, l * (0.7 + 0.14 * r()), Math.max(0.9, w * 0.62), d + 1);
		};
		g.lineCap = 'round';
		if (saison === 'winter') {
			// zarte Zweigmasse, damit die Krone in der Ferne nicht verschwindet
			const gr = g.createRadialGradient(0, -S * 0.57, 8, 0, -S * 0.57, S * 0.34);
			gr.addColorStop(0, 'rgba(112,102,96,0.42)');
			gr.addColorStop(0.7, 'rgba(112,102,96,0.3)');
			gr.addColorStop(1, 'rgba(112,102,96,0)');
			g.fillStyle = gr;
			g.beginPath();
			g.ellipse(0, -S * 0.57, S * 0.36, S * 0.36, 0, 0, 7);
			g.fill();
			ast(0, 0, Math.PI / 2 + (r() - 0.5) * 0.08, S * 0.25, 9, 0);
		} else {
			ast(0, 0, Math.PI / 2 + (r() - 0.5) * 0.06, S * 0.27, 10, 0);
			const pal = saison === 'sommer' ? ['#2f4a2a', '#3d5f33', '#4d7440', '#628a4c', '#7aa05a'] : ['#6b3f22', '#8a5427', '#a66a2e', '#c28238', '#d79c4a'];
			const cy = -S * 0.6;
			for (let layer = 0; layer < 5; layer++) {
				g.fillStyle = pal[layer];
				const m = 46 - layer * 5;
				for (let i = 0; i < m; i++) {
					const a = r() * Math.PI * 2;
					const q = Math.sqrt(r()) * (1 - layer * 0.09);
					const x = Math.cos(a) * q * S * 0.34 - layer * 3;
					const y = cy + Math.sin(a) * q * S * 0.3 - layer * 6;
					g.beginPath();
					g.ellipse(x, y, S * (0.075 - layer * 0.009) * (0.7 + 0.6 * r()), S * (0.06 - layer * 0.007) * (0.7 + 0.6 * r()), r() * 3, 0, 7);
					g.fill();
				}
			}
		}
		g.restore();
	}
	// Spalte 5: Straßenlaterne (Mast, Ausleger, Leuchte)
	g.save();
	g.translate(4 * S + S / 2, S - 2);
	g.strokeStyle = '#8f9a9c';
	g.lineCap = 'round';
	g.lineWidth = 9;
	g.beginPath();
	g.moveTo(0, 0);
	g.lineTo(0, -S * 0.9);
	g.stroke();
	g.lineWidth = 15;
	g.beginPath();
	g.moveTo(0, 0);
	g.lineTo(0, -S * 0.14);
	g.stroke();
	g.fillStyle = '#a7b1b2';
	g.fillRect(-16, -S * 0.93, 32, 9);
	g.fillStyle = '#ffffff';
	g.beginPath();
	g.moveTo(-15, -S * 0.9);
	g.lineTo(15, -S * 0.9);
	g.lineTo(10, -S * 0.83);
	g.lineTo(-10, -S * 0.83);
	g.fill();
	g.restore();
	return c;
};
