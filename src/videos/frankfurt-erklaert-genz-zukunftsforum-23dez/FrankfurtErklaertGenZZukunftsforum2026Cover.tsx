import React from 'react';
import {ensureFontsLoaded} from '../../theme/fonts';
import {ForumUebersicht} from './scenes/Infografik';
import {ForumCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Titelbild „GEN Z TRIFFT DIE POLITIK – WAS KAM RAUS?“ (Export FrankfurtRedNews_GenZ_Zukunftsforum_23Dez2026_THUMBNAIL.png) – dieselbe Komponente wie
 * die erste Videoszene; im PNG steht der Gesprächstisch vor Hauptwache und Skyline, im Video beginnt dieselbe Titelgrafik über der Skyline am Main.
 */
export const FrankfurtErklaertGenZZukunftsforum2026Cover: React.FC = () => <ForumCover thumbnail />;

/** Übersicht (Export FrankfurtRedNews_GenZ_Zukunftsforum_23Dez2026_UEBERSICHT.png) – gleiche Daten (data/fakten.ts) wie das Video. */
export const FrankfurtErklaertGenZZukunftsforum2026Infografik: React.FC = () => <ForumUebersicht />;
