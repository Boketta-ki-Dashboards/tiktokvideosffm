import React from 'react';
import {ensureFontsLoaded} from '../../theme/fonts';
import {SchCover} from './scenes/Frankfurt';
import {SchInfografik} from './scenes/Infografik';

ensureFontsLoaded();

/**
 * Titelbild „FRANKFURT KOMMT AUF DEN NEUEN 20-EURO-SCHEIN!“ (Export FrankfurtRedNews_Neuer_20EuroSchein_EZB_Frankfurt_15Dez2026_THUMBNAIL.png) –
 * dieselbe Komponente wie die erste Videoszene (Frame 0), zusätzlich die Standzeile.
 */
export const FrankfurtErklaert20EuroScheinCover: React.FC = () => <SchCover thumbnail />;

/** Überblick (Export FrankfurtRedNews_Neuer_20EuroSchein_Ueberblick_15Dez2026.png) – gleiche Daten (data/fakten.ts) wie das Video. */
export const FrankfurtErklaert20EuroScheinInfografik: React.FC = () => <SchInfografik />;
