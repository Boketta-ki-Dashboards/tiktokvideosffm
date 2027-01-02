import React from 'react';
import {ensureFontsLoaded} from '../../theme/fonts';
import {WeekendInfografik} from './scenes/Infografik';
import {WeekendCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Titelbild „WAS GEHT AM WOCHENENDE?“ (Export FrankfurtRedNews_Wochenendtipps_19bis20Dez2026_THUMBNAIL.png) – dieselbe Komponente wie die
 * erste Videoszene (Frame 0), zusätzlich die Themen-/Standzeile. Keine Folgennummer, kein Freitag.
 */
export const FrankfurtErklaertWeekend19Dez2026Cover: React.FC = () => <WeekendCover thumbnail />;

/** Wochenendübersicht (Export FrankfurtRedNews_Wochenendtipps_19bis20Dez2026_UEBERSICHT.png) – gleiche Daten (data/fakten.ts) wie das Video. */
export const FrankfurtErklaertWeekend19Dez2026Infografik: React.FC = () => <WeekendInfografik />;
