/**
 * #44 FrankfurtErklaertCityOfWow2026 – „800 Jahre Frankfurt in einem alten Bankarchiv – Frankfurt: City of WOW!“ (Fr 25.12.2026).
 * Eine Datenquelle (data/fakten.ts): Anlass = VERLÄNGERUNG bis 12.01.2027 (keine Neueröffnung) · 60 Min. Gesamtbesuch, DAVON 20 Min. Show ·
 * 18.000+ nur laut Frankfurt Live · kein Preis im Video · alle Räume eigene Illustrationen · Information exakt 60 s (a1 → Kommentarfrage).
 */
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import {gunzipSync} from 'node:zlib';
import {voiceSettingsFor} from '../scripts/lib/aussprache.mjs';
import {resolveSourceLine} from '../src/formats/frankfurt-erklaert/source-line.ts';
import {COVER_ZONE, FORMAT} from '../src/formats/frankfurt-erklaert/theme.ts';
import {erklaertTimelineFor} from '../src/formats/frankfurt-erklaert/timeline.ts';
import {audioEngineForEpisode, LEGACY_ERKLAERT_EPISODES} from '../src/lib/audio-engine.ts';
import {type VoiceoverManifest} from '../src/lib/script-timing.ts';
import {handleWithAt} from '../src/theme/brand.ts';
import {COVER, SOURCE_LINE, TIKTOK_TITEL, TITEL, VORSCHAU} from '../src/videos/frankfurt-erklaert-city-of-wow-25dez/content.ts';
import {WOW_COVER_LAYOUT as L} from '../src/videos/frankfurt-erklaert-city-of-wow-25dez/cover-layout.ts';
import {AUSSTELLUNG, BESUCH, BESUCHER, DAUER, FRUEHER, GESCHLOSSEN, HINWEIS, LAUFZEIT, monatsRaster, QUELLEN, STAND, TECHNIK, THEMEN} from '../src/videos/frankfurt-erklaert-city-of-wow-25dez/data/fakten.ts';
import {pfade, PRUEFPUNKTE} from '../src/videos/frankfurt-erklaert-city-of-wow-25dez/fahrten.ts';
import {WOW_KEYWORDS, WOW_SCENES} from '../src/videos/frankfurt-erklaert-city-of-wow-25dez/plan.ts';
import {checkCamera} from '../src/world/camera/engine.ts';
import {dekodiere} from '../src/world/stadt.ts';

const dir = '../src/videos/frankfurt-erklaert-city-of-wow-25dez/';
const ref = '../references/frankfurt-erklaert-city-of-wow-25dez/';
const read = (f: string) => readFileSync(new URL(f, import.meta.url), 'utf8');
const script = JSON.parse(read(`${dir}script.json`));
const manifest: VoiceoverManifest = JSON.parse(read(`${dir}voiceover.json`));
const cfg = JSON.parse(read('../config/videos.json')).FrankfurtErklaertCityOfWow2026;
const brandIntro = JSON.parse(read('../config/brand-intro.json'));
const voice = {...JSON.parse(read('../config/voice.json')), ...JSON.parse(read('../config/voice-regeln.json'))};
const sources = read(`${ref}sources.md`);
const scenesSrc = read(`${dir}scenes/Scenes.tsx`);
const visualsSrc = ['raum.ts', 'Raum3D.tsx', 'bau.ts', 'halle.ts', 'leinwand.ts', 'mittelalter.ts', 'flughafen.ts', 'stadion.ts', 'techno.ts', 'achthundert.ts'].map((f) => read(`${dir}visuals/${f}`)).join('\n');
const compSrc = read(`${dir}FrankfurtErklaertCityOfWow2026.tsx`);
/** Anzeigeform; geschützte Leerzeichen (halten „12. Januar 2027“ zusammen) zählen als normale. */
const display = (t: string) => t.replace(/\{([^|}]*)\|[^}]*\}/g, '$1').replace(/\u00A0/g, ' ');
const segText = (id: string) => script.segments.find((s: {id: string}) => s.id === id)?.text as string;
const seg = (id: string) => display(segText(id));
const all = script.segments.map((s: {text: string}) => display(s.text)).join(' ');
const code = (t: string) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/^import .*$/gm, '');
const visible = [all, code(scenesSrc), code(read(`${dir}content.ts`)), code(read(`${dir}data/fakten.ts`))].join(' ');
const szene = (name: string) => {
	const a = scenesSrc.indexOf(`export const ${name}`);
	assert.ok(a >= 0, name);
	const b = scenesSrc.indexOf('\nexport const ', a + 10);
	return scenesSrc.slice(a, b < 0 ? undefined : b);
};
const timeline = () => erklaertTimelineFor(WOW_SCENES, script, manifest, 30, cfg.maxSeconds);

test('Dramaturgie: Skyline → Archiv → Halle → 270° → Epochen → Dauer → Besucher → Kalender → Besuch → Frage → Abo', () => {
	assert.deepEqual(WOW_SCENES.map((s) => s.id), ['einstieg', 'archiv', 'halle', 'grad', 'mittelalter', 'finanzen', 'flughafen', 'stadion', 'techno', 'dauer', 'besucher', 'kalender', 'besuch', 'frage', 'outro']);
	assert.deepEqual(WOW_SCENES.flatMap((s) => s.segmentIds), script.segments.map((s: {id: string}) => s.id), 'jedes Segment genau einer Szene');
	const words = manifest.captions.map((c) => c.text.trim().replace(/[.,:;!?„“]/g, '').toLowerCase());
	for (const sc of WOW_SCENES) {
		const kw = WOW_KEYWORDS[sc.id] ?? [];
		assert.ok(kw.length >= 3, `Wort-Cues für ${sc.id}`);
		for (const k of kw) assert.ok(words.some((w) => w.startsWith(k.replace(/[.,:;!?]/g, '').toLowerCase())), `Cue „${k}“ kommt im Ton vor`);
	}
});

test('Ort und Ausstellung: Gutleutstraße 324, früher Aktenlager der Dresdner Bank, richtige Lage in der Welt', () => {
	assert.equal(seg('b1'), 'Im Gutleutviertel, in der Gutleutstraße 324, lagerte die Dresdner Bank früher ihre Akten.');
	assert.equal(seg('b2'), 'Heute steckt darin die Ausstellung „Frankfurt: City of WOW!“');
	assert.deepEqual([AUSSTELLUNG.name, AUSSTELLUNG.adresse, FRUEHER.kopf, FRUEHER.wer], ['Frankfurt: City of WOW!', 'Gutleutstraße 324', 'FRÜHER: AKTENLAGER', 'Dresdner Bank']);
	assert.match(visualsSrc, /GEBAEUDE: V3 = \[-2918, 6, -1324\]/);
	assert.doesNotMatch(visible, /Neueröffnung|neu eröffnet|Städtische[nr]? Bühnen/i);
});

test('Technische Angaben laut Veranstalter: 270°, zehn Meter, 1.200 m² als Show, nicht als Grundfläche', () => {
	assert.equal(seg('c1'), 'Auf 1.200 Quadratmetern umgeben dich laut Veranstalter rund zehn Meter hohe Projektionen auf 270 Grad.');
	assert.deepEqual([TECHNIK.grad, TECHNIK.hoeheM, TECHNIK.flaeche, TECHNIK.flaecheSub, TECHNIK.wer], [270, 10, '1.200 M²', 'IMMERSIVE SHOW', 'LAUT VERANSTALTER']);
	assert.match(szene('GradScene'), /HINWEIS\.schema/);
	assert.doesNotMatch(visible, /360/, 'keine Rundum-Projektion behauptet');
});

test('Themen: nur belegte Kapitel, keine erfundenen Clubs, Spieler, Jahre', () => {
	assert.deepEqual(Object.keys(THEMEN), ['mittelalter', 'finanzen', 'flughafen', 'eintracht', 'techno']);
	assert.match(seg('d1'), /mittelalterliche Frankfurt, als Handel und Messen die Stadt prägten\.$/);
	assert.doesNotMatch(visible, /Omen|Dorian Gray|Sven Väth|Cocoon|80\.000|Lufthansa|Karl der Große|\b(794|1240|1330)\b/);
	assert.doesNotMatch(visible, /Commerzbank|Deutsche Bank|Helaba/);
});

test('Besuchsdauer: 60 Minuten gesamt, DAVON 20 Minuten Show = ein Drittel, nie 80', () => {
	assert.match(seg('f1'), /gesamten Besuch.*ungefähr eine Stunde/);
	assert.match(seg('f2'), /Hauptshow selbst dauert rund 20 Minuten/);
	assert.equal(DAUER.show / DAUER.gesamt, 1 / 3);
	assert.match(DAUER.showText, /^DAVON/);
	assert.doesNotMatch(visible, /\b80 ?Min/i);
	assert.match(read(`${dir}visuals/halle.ts`), /drittel/);
});

test('Besucherzahl nur laut Frankfurt Live mit Stand, kein Hochzählen, 20.000 nie als erreicht', () => {
	assert.equal(seg('f3'), 'Über 18.000 Menschen waren laut Frankfurt Live bereits dort.');
	assert.deepEqual([BESUCHER.zahl, BESUCHER.stand], ['18.000+', 'Laut Frankfurt Live · 21.12.2026']);
	assert.match(szene('BesucherScene'), /BESUCHER\.stand/);
	assert.doesNotMatch(szene('BesucherScene'), /Math\.round|toLocaleString|CountUp/);
	assert.doesNotMatch(visible, /20\.000/);
});

test('Verlängerung bis Dienstag, 12. Januar 2027; Kalender mathematisch richtig', () => {
	assert.equal(seg('g1'), 'Eigentlich sollte die Ausstellung zum Jahresende schließen.');
	assert.equal(seg('g2'), 'Jetzt wurde sie bis zum 12. Januar 2027 verlängert.');
	assert.equal(LAUFZEIT.neu, '12. JANUAR 2027');
	assert.equal(new Date(Date.UTC(LAUFZEIT.jahr, LAUFZEIT.monat - 1, LAUFZEIT.tag)).getUTCDay(), 2, 'Dienstag');
	assert.equal(LAUFZEIT.wochentag, 'DIENSTAG');
	assert.deepEqual(monatsRaster(2027, 1)[0], [null, null, null, null, 1, 2, 3], '1. Januar 2027 = Freitag');
	assert.equal(monatsRaster(2027, 1)[2][1], 12, '12. Januar in der Dienstagsspalte');
	assert.equal(monatsRaster(2026, 12).flat().indexOf(31) % 7, 3, '31. Dezember 2026 = Donnerstag');
	assert.equal(monatsRaster(2026, 12).flat().indexOf(25) % 7, 4, '25. Dezember 2026 = Freitag');
	assert.doesNotMatch(visible, /letzte Chance|nur noch|Restkarten|ausverkauft|Countdown/i, 'keine künstliche Verknappung');
});

test('Besuchsinfos: Fever, Zeitfenster, warm anziehen, Silvester zu – kein Preis und keine URL im Video', () => {
	assert.equal(seg('h1'), 'Tickets mit Zeitfenster bekommt ihr beim Anbieter Fever.');
	assert.equal(seg('h2'), 'Und zieht euch warm an, das Gebäude ist nur teilweise beheizt.');
	assert.deepEqual(BESUCH.map((b) => b.kopf), ['GUTLEUTSTRASSE 324', 'TICKETS ÜBER FEVER', 'WARM ANZIEHEN']);
	assert.equal(GESCHLOSSEN, '31.12. GESCHLOSSEN');
	assert.doesNotMatch(visible, /€|\bEuro\b|https?:\/\/|QR-Code/);
	const b = timeline().scenes.find((s) => s.id === 'besuch')!;
	assert.ok(b.durationInFrames >= 150, 'Informationskarten mindestens 5 s');
});

test('Frankfurt World 2.0 + Camera Engine 2.0: v2 aktiv, keine Legacy-Kamera, eine Fahrt je Szenengruppe', () => {
	assert.equal(cfg.welt, 'v2');
	const src = scenesSrc + visualsSrc + read(`${dir}fahrten.ts`);
	assert.doesNotMatch(src, /interpolateWorldCam|MainWelt|EraSkyline|ZeilWelt|IsoCity|Math\.random|Date\.now/);
	assert.doesNotMatch(read('../references/frankfurt-world-2/legacy-nutzer.json'), /city-of-wow/);
	for (const [s, p] of [['EinstiegScene', 'anflug'], ['HalleScene', 'lager'], ['GradScene', 'lager'], ['MittelalterScene', 'gasse'], ['FinanzenScene', 'turm'], ['FlughafenScene', 'flug'], ['StadionScene', 'arena'], ['TechnoScene', 'club'], ['BesuchScene', 'ruf'], ['FrageScene', 'ruf'], ['OutroScene', 'ruf']]) assert.match(szene(s), new RegExp(`PFADE\\.${p}`), `${s} liest ${p}`);
	for (const s of ['DauerScene', 'BesucherScene', 'KalenderScene']) assert.match(szene(s), /<HallenBild/, s);
	assert.match(scenesSrc, /licht: 'night', jahreszeit: 'winter'/);
	assert.doesNotMatch(src, /weihnachtsmarkt|schnee|strobe/i);
	assert.doesNotMatch(compSrc, /zoomThrough|flashCut/, 'nur Überblendungen ohne Zusatzzoom');
});

test('Kameraprüfung: alle Fahrten ohne Befund, kein Flug durch Gebäude oder Boden', () => {
	const P = pfade(timeline().scenes);
	for (const k of ['anflug', 'lager', 'gasse', 'turm', 'flug', 'arena', 'club', 'zeit', 'ruf'] as const) assert.deepEqual(checkCamera(P[k], PRUEFPUNKTE[k], {}).befunde, [], `Pfad ${k}`);
	assert.deepEqual(checkCamera(P.fassade, [[0, 5, 0], [0, 20, 0], [-5, 30, 0], [5, 40, 0]], {}).befunde, [], 'Pfad fassade');
	const raw = gunzipSync(readFileSync(new URL('../public/world/frankfurt-stadt.bin', import.meta.url)));
	const d = dekodiere(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength) as ArrayBuffer);
	const und = (n: string) => {
		const a = d.sek(n);
		const o = new Float32Array(a.length);
		let v = 0;
		for (let i = 0; i < a.length; i++) {
			v += a[i] & 1 ? -((a[i] + 1) / 2) : a[i] / 2;
			o[i] = v / 10;
		}
		return o;
	};
	const [X, Z, Y] = [und('v_x'), und('v_z'), und('v_y')];
	const nv = d.sek('p_nv');
	const haeuser: {x: number[]; z: number[]; h: number}[] = [];
	let v = 0;
	for (let i = 0; i < nv.length; i++) {
		haeuser.push({x: Array.from(X.subarray(v, v + nv[i])), z: Array.from(Z.subarray(v, v + nv[i])), h: Math.max(...Y.subarray(v, v + nv[i]))});
		v += nv[i];
	}
	const dach = (px: number, pz: number) => {
		let hoch = 0;
		for (const g of haeuser) {
			let innen = false;
			for (let i = 0, j = g.x.length - 1; i < g.x.length; j = i++) if (g.z[i] > pz !== g.z[j] > pz && px < ((g.x[j] - g.x[i]) * (pz - g.z[i])) / (g.z[j] - g.z[i]) + g.x[i]) innen = !innen;
			if (innen) hoch = Math.max(hoch, g.h);
		}
		return hoch;
	};
	for (const k of ['anflug', 'turm', 'ruf'] as const) {
		for (let f = P[k].from; f <= P[k].to; f += 3) {
			const c = P[k].at(f);
			assert.ok(c.y - 5.6 - dach(c.x, c.z) >= 10, `${k} Frame ${f}: ${(c.y - 5.6 - dach(c.x, c.z)).toFixed(1)} m über Dach/Boden`);
		}
	}
});

test('Illustrationen gekennzeichnet; keine Marken, Personen, Fotos', () => {
	const p = {EinstiegScene: 'welt', ArchivScene: 'archiv', HalleScene: 'halle', MittelalterScene: 'historisch', FinanzenScene: 'welt', FlughafenScene: 'welt', StadionScene: 'stadion', TechnoScene: 'techno', DauerScene: 'halle', BesucherScene: 'halle', KalenderScene: 'welt', FrageScene: 'welt'};
	for (const [s, h] of Object.entries(p)) assert.match(szene(s), new RegExp(`<Hinweis text=\\{HINWEIS\\.${h}\\}`), s);
	assert.match(szene('BesuchScene'), /GEBÄUDE SCHEMATISCH/);
	assert.match(HINWEIS.halle, /KEINE ORIGINALPROJEKTION/);
	assert.match(COVER.thumb, /ILLUSTRATION/);
	assert.doesNotMatch(visible, /AfD|CDU|SPD|Gen Z|Halloween|Krawall/);
	assert.doesNotMatch(code(scenesSrc + visualsSrc), /<Img |staticFile\(/);
});

test('Sprechertext: Adam kurzformat-60 (1,20 einmal), geprüfte Begrüßung, Pausen ≤ 400 ms, Information exakt 60 s', () => {
	assert.equal(script.voice?.profile, 'kurzformat-60');
	assert.equal(voiceSettingsFor(voice, script).speed, 1.2);
	assert.equal(segText('hook1'), '{Ewa|Eywa,} Frankfurt!');
	assert.ok(brandIntro.anzeigeOhneKomma.kompositionen.includes('FrankfurtErklaertCityOfWow2026'));
	const mp3 = readFileSync(new URL('../voice-cache/elevenlabs/frankfurt-erklaert-city-of-wow-25dez/f50850868202c0738f23.mp3', import.meta.url));
	assert.equal(createHash('sha256').update(mp3).digest('hex'), '220af92710121b220a7ee786cbdc0c4f70a19160f8c97a03f318710934ccc759');
	assert.equal((all.match(/Ewa Frankfurt!/g) ?? []).length, 1);
	assert.doesNotMatch(visible, /Eywa/);
	assert.equal(seg('q1'), "Welche Zeit in Frankfurt würdet ihr gerne selbst erleben? Schreibt's in die Kommentare!");
	assert.ok(cfg.sonderausnahme && !cfg.sonderausgabe && !cfg.sonderausgabeLang);
	assert.equal(cfg.maxSeconds, FORMAT.specialMaxSeconds);
	assert.ok(String(manifest.source).startsWith('elevenlabs'));
	const byId = Object.fromEntries(manifest.segments.map((s) => [s.id, s]));
	assert.equal(byId.q1.startMs - byId.a1.startMs, 60000, 'exakt 60 s = 1.800 Frames');
	for (let i = 1; i < manifest.segments.length; i++) assert.ok(manifest.segments[i].startMs - manifest.segments[i - 1].endMs <= 400, `Pause vor ${manifest.segments[i].id}`);
	for (const c of manifest.captions) assert.doesNotMatch(c.text, /Eywa|tausend|hundert|zwölfte|Fiewer|Rett|\.\./, `Untertitel „${c.text}“`);
	assert.equal(manifest.captions[0].text.trim(), 'Ewa');
	for (const n of ['800\u00A0Jahre', '1.200\u00A0Quadratmetern', '270\u00A0Grad', '20\u00A0Minuten', '18.000\u00A0Menschen', '12.\u00A0Januar\u00A02027', 'Fever', 'FrankfurtRedNews']) assert.ok(manifest.captions.some((c) => c.text.includes(n)), `Untertitel ${n} als eine Einheit`);
	const tl = timeline();
	assert.ok(tl.durationInFrames >= 67 * 30 && tl.durationInFrames <= 72 * 30, `${tl.durationInFrames} Frames`);
});

test('Audio Engine V1: nicht sensibel, keine Schnitt-Whooshes, keine Alarm- oder Menschenmengengeräusche', () => {
	assert.ok(!LEGACY_ERKLAERT_EPISODES.includes('#44'));
	assert.equal(audioEngineForEpisode('#44'), 'v1');
	assert.match(compSrc, /episode: '#44'/);
	assert.match(compSrc, /sensitive: false/);
	assert.match(compSrc, /cuts: false/);
	const sfx = [...scenesSrc.matchAll(/<Sfx name="([a-z.]+)"/g)].map((m) => m[1]);
	assert.ok(sfx.length >= 10 && sfx.length <= 24, `${sfx.length} Effekte`);
	assert.doesNotMatch(scenesSrc + compSrc, /(siren|impact\.deep|atmo\.crowd|atmo\.murmur|explosion|glass|cash|coin)/i);
});

test('FrankfurtRedNews, keine Folgennummer, Export-Namen, Titelbild nach COVER_ZONE, Quellenzeile', () => {
	assert.match(scenesSrc, /BrandLogo/);
	assert.ok(handleWithAt('news').includes('frankfurtrednews'));
	assert.equal(cfg.outputName, 'FrankfurtRedNews_CityOfWOW_800JahreFrankfurt_25Dez2026');
	assert.equal(cfg.thumbnailName, 'FrankfurtRedNews_CityOfWOW_800JahreFrankfurt_Thumbnail');
	assert.match(compSrc, /badgePlacement: 'top-right'/);
	assert.match(compSrc, /hideEpisodeNumber: true/);
	assert.doesNotMatch(TITEL + VORSCHAU + COVER.zeilen.join(' ') + COVER.thumb + TIKTOK_TITEL, /#\d|Folge/);
	assert.deepEqual([...COVER.zeilen, COVER.frage], ['800 JAHRE', 'FRANKFURT', 'IM BANKARCHIV?']);
	const order = [L.brandTop, L.brandBottom, L.line1Top, L.line1Bottom, L.line2Top, L.line2Bottom, L.subTop, L.subBottom, L.motivTop, L.motivBottom, L.metaTop, L.metaBottom, L.thumbTop, L.thumbBottom];
	for (let i = 1; i < order.length; i++) assert.ok(order[i] >= order[i - 1], `Cover-Reihenfolge an Position ${i}`);
	assert.ok(L.brandTop >= COVER_ZONE.coreTop + 50 && L.brandTop <= 400);
	assert.ok(L.metaBottom <= COVER_ZONE.videoBottom && L.thumbBottom <= COVER_ZONE.coreBottom && L.sideMin >= COVER_ZONE.side);
	assert.ok(L.rahmenTop <= L.brandTop && L.rahmenBottom - L.subBottom <= 30, 'enger Rahmen ohne Leerfläche');
	const tl = timeline();
	for (const s of SOURCE_LINE) {
		assert.ok(s.text.length <= 112, `Quellenzeile zu lang (${s.text.length}): ${s.text}`);
		assert.ok(script.segments.some((x: {id: string}) => x.id === s.from), `Segment ${s.from}`);
	}
	assert.equal(SOURCE_LINE.find((s) => s.from === 'f3')?.text, QUELLEN.live, 'Besucherzahl mit Frankfurt Live');
	assert.ok(resolveSourceLine([...SOURCE_LINE], manifest, 30, {start: 48, end: tl.durationInFrames}).length >= 6);
});

test('Quellenbericht und TikTok-Text: Recherchestand, Bewusst NICHT verwendet, Titel ≤ 90, Caption 1.600–1.800, genau fünf Hashtags', () => {
	assert.ok(sources.includes(STAND.replace('Recherchestand ', '')));
	assert.match(sources, /Bewusst NICHT verwendet/);
	for (const u of ['cityofwow.com', 'frankfurt-live.com/frankfurt-city-of-wow', 'visitfrankfurt.travel', 'erlebnisraum-frankfurt.de', 'HTTP 403', '20.000']) assert.ok(sources.includes(u), u);
	const blocks = read(`${ref}tiktok-text.md`).split('```');
	const title = (blocks[1] ?? '').trim();
	const caption = (blocks[3] ?? '').trim();
	assert.equal(title, TIKTOK_TITEL);
	assert.ok(title.length <= 90, `Titel ${title.length}`);
	for (const n of [caption.length, [...caption].length]) assert.ok(n >= 1600 && n <= 1800, `Caption ${n} Zeichen`);
	assert.deepEqual(caption.match(/#[A-Za-zÄÖÜäöüß0-9]+/g), ['#Frankfurt', '#FrankfurtAmMain', '#CityOfWOW', '#FrankfurtRedNews', '#FYP']);
	for (const m of ['12. Januar 2027', 'mehr als 18.000 Menschen', 'Stand 25.12.2026', 'laut ErlebnisRaum Frankfurt 21 €']) assert.ok(caption.includes(m), m);
	assert.doesNotMatch(caption, /Eywa|20\.000|letzte Chance/);
});

test('Fertige Folgen unverändert: Änderungen nur in #44', () => {
	let changed = '';
	try {
		changed = execFileSync('git', ['diff', '--name-only', 'HEAD', '--', 'src/videos', 'public/voiceover'], {cwd: new URL('..', import.meta.url), encoding: 'utf8'});
	} catch {
		return;
	}
	for (const f of changed.split('\n').filter(Boolean)) assert.match(f, /frankfurt-erklaert-city-of-wow-25dez/, `nur #44 geändert: ${f}`);
});
