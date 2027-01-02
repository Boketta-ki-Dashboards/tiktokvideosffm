import React from 'react';
import {ensureFontsLoaded} from '../../theme/fonts';
import {WinterCover} from './scenes/Scenes';
import {WinterInfografik} from './scenes/Infografik';

ensureFontsLoaded();

/**
 * Titelbild „FRANKFURT – 4 TIPPS BIS JAHRESENDE“ (Export FrankfurtRedNews_Winterkalender_17Dez2026_THUMBNAIL.png) –
 * dieselbe Komponente wie die erste Videoszene (Frame 0), zusätzlich die Themen-/Standzeile. Keine Folgennummer.
 */
export const FrankfurtErklaertWinterkalender2026Cover: React.FC = () => <WinterCover thumbnail />;

/** Kalenderübersicht (Export FrankfurtRedNews_Winterkalender_17Dez2026_KALENDERUEBERSICHT.png) – gleiche Daten (data/fakten.ts) wie das Video. */
export const FrankfurtErklaertWinterkalender2026Infografik: React.FC = () => <WinterInfografik />;
