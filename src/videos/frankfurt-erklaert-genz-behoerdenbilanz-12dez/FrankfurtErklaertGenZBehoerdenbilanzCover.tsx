import React from 'react';
import {ensureFontsLoaded} from '../../theme/fonts';
import {BilanzCover, BilanzInfografik} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Titelbild „GEN Z: DIE BILANZ DER BEHÖRDEN“ (Export FrankfurtRedNews_GenZ_FFM_Behoerdenbilanz_12Dezember_Veroeffentlichung_13Dez2026_THUMBNAIL.png) –
 * dieselbe Komponente wie die erste Videoszene (Frame 0), zusätzlich die Standzeile.
 */
export const FrankfurtErklaertGenZBehoerdenbilanzCover: React.FC = () => <BilanzCover thumbnail />;

/** Bilanz-Dashboard (Export FrankfurtRedNews_GenZ_FFM_Bilanz_12Dezember2026.png) – gleiche Daten (data/bilanz.ts) wie das Video. */
export const FrankfurtErklaertGenZBehoerdenbilanzInfografik: React.FC = () => <BilanzInfografik />;
