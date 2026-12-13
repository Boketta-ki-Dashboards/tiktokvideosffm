import React from 'react';
import {ensureFontsLoaded} from '../../theme/fonts';
import {BundesCover, BundesInfografik} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Titelbild „GEN Z REGELT – WIE VIELE KAMEN WIRKLICH?“ (Export FrankfurtRedNews_GenZ_Bundesweite_Protestbilanz_12Dezember_Veroeffentlichung_13Dez2026_THUMBNAIL.png) –
 * dieselbe Komponente wie die erste Videoszene (Frame 0), zusätzlich die Standzeile.
 */
export const FrankfurtErklaertGenZBundesbilanzCover: React.FC = () => <BundesCover thumbnail />;

/** Städte-Übersicht (Export FrankfurtRedNews_GenZ_Bundesweite_Protestbilanz_Staedte_12Dezember2026.png) – gleiche Daten (data/staedte.ts) wie das Video. */
export const FrankfurtErklaertGenZBundesbilanzInfografik: React.FC = () => <BundesInfografik />;
