import React from 'react';
import {ensureFontsLoaded} from '../../theme/fonts';
import {JanuarFaktencheck} from './scenes/Infografik';
import {JanCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Titelbild „GEN Z IN FRANKFURT – WAS IST BELEGT?“ (Export FrankfurtRedNews_GenZ_Silvester_16Januar_20Dez2026_THUMBNAIL.png) – dieselbe Komponente
 * wie die erste Videoszene (Frame 0), zusätzlich die Themen-/Standzeile. Keine Folgennummer, kein „ABGESAGT“.
 */
export const FrankfurtErklaertGenZSilvesterJanuar2026Cover: React.FC = () => <JanCover thumbnail />;

/** Faktencheck (Export FrankfurtRedNews_GenZ_Silvester_16Januar_20Dez2026_FAKTENCHECK.png) – gleiche Daten (data/fakten.ts) wie das Video. */
export const FrankfurtErklaertGenZSilvesterJanuar2026Infografik: React.FC = () => <JanuarFaktencheck />;
