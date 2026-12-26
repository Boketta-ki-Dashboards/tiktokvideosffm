import type {WeltInhalt} from './gl/renderer.ts';
import {LANDMARKEN, type Landmarke} from './landmarks.ts';
import {baueBruecken} from './models/bridges.ts';
import {baueAltstadt} from './models/oldtown.ts';
import {baueSkyline} from './models/skyline.ts';
import {baueBoden, baueGebaeude, baueGelaender, dekodiere, flussAbstand, type LandmarkStil, lesePunkte} from './stadt.ts';

/** Unterschiedliche Fassaden innerhalb eines Wahrzeichens (amtliche Gebäudeteile nach Höhe/Lage unterschieden). */
const TEILE: Record<string, NonNullable<LandmarkStil['teil']>> = {
	maintower: (h) => (h > 185 ? {stil: 'maintower'} : h > 100 ? {stil: 'maintower_quader', farbe: '#6F7C8A'} : {stil: 'altbau', farbe: '#C9BCA4'}),
	westendstrasse1: (h) => (h > 200 ? {stil: 'westend_kern', farbe: '#B4B9BE'} : h > 190 ? {stil: 'westendstrasse'} : h > 60 ? {stil: 'westend_kern', farbe: '#A9AEB3'} : {stil: 'buero', farbe: '#C3BDB2'}),
	silberturm: (h) => (h > 160 ? {stil: 'silber_kern', farbe: '#D5DADE'} : {stil: 'silberturm'}),
	taunusturm: (h) => (h > 100 ? null : {stil: 'altbau', farbe: '#CFC3AE'}),
	japancenter: (h) => (h > 60 ? null : {stil: 'buero', farbe: '#9C6A5C'}),
	tower185: (h) => (h > 150 ? null : {stil: 'opernturm', farbe: '#CFC6B4'}),
	mainplaza: () => ({stil: 'henninger', farbe: '#A9553F'}),
};

/** Baut den vollständigen Welt-Inhalt (Stadt, Boden, Wahrzeichen, Vegetation, Lichter) aus der Stadtdatei. */
export const baueWelt = (buf: ArrayBuffer): WeltInhalt => {
	const d = dekodiere(buf);
	const stile = new Map<string, LandmarkStil>();
	for (const l of LANDMARKEN as readonly Landmarke[]) if (l.stil && l.farbe) stile.set(l.id, {id: l.id, stil: l.stil, farbe: l.farbe, flut: l.flut});
	for (const [id, teil] of Object.entries(TEILE)) {
		const l = stile.get(id);
		if (l) l.teil = teil;
	}
	const {kacheln, wahrzeichen} = baueGebaeude(d, stile);
	const {schichten, mauern} = baueBoden(d);
	const {meshes, punkte} = baueSkyline();
	for (const [id, m] of meshes) wahrzeichen.set(id, m);
	for (const teil of [baueBruecken(), baueAltstadt()]) {
		for (const [id, m] of teil.meshes) wahrzeichen.set(id, m);
		for (const [id, l] of teil.punkte) punkte.set(id, l);
	}
	return {
		kacheln,
		wahrzeichen,
		schichten,
		feste: [
			{mesh: mauern, spiegelt: true},
			{mesh: baueGelaender(d), spiegelt: false},
		],
		baeume: lesePunkte(d, 'baeume'),
		lampen: lesePunkte(d, 'lampen'),
		punkte,
		uferAbstand: flussAbstand,
	};
};
