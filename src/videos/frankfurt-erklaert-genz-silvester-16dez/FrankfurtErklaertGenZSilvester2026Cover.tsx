import React from 'react';
import {ensureFontsLoaded} from '../../theme/fonts';
import {SilCover} from './scenes/Scenes';
import {SilInfografik} from './scenes/Infografik';

ensureFontsLoaded();

/**
 * Titelbild „GEN Z REGELT AN SILVESTER?“ (Export FrankfurtRedNews_GenZ_Silvester_AktuellerStand_16Dez2026_THUMBNAIL.png) –
 * dieselbe Komponente wie die erste Videoszene (Frame 0), zusätzlich die Standzeile.
 */
export const FrankfurtErklaertGenZSilvester2026Cover: React.FC = () => <SilCover thumbnail />;

/** Statusübersicht (Export FrankfurtRedNews_GenZ_Silvester_Statusuebersicht_16Dez2026.png) – gleiche Daten (data/fakten.ts) wie das Video. */
export const FrankfurtErklaertGenZSilvester2026Infografik: React.FC = () => <SilInfografik />;
