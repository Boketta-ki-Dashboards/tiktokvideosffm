import React from 'react';
import {ensureFontsLoaded} from '../../theme/fonts';
import {WaldStadionuebersicht} from './scenes/Infografik';
import {WaldCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Titelbild „80.000 FANS? – NEUES WALDSTADION?“ (Export FrankfurtRedNews_Waldstadion_22Dez2026_THUMBNAIL.png) – dieselbe Komponente wie die erste
 * Videoszene; im PNG steht das beleuchtete Stadion vor der Skyline (Auftrag), im Video beginnt dieselbe Titelgrafik über der Skyline am Main.
 */
export const FrankfurtErklaertWaldstadion2026Cover: React.FC = () => <WaldCover thumbnail />;

/** Stadionübersicht (Export FrankfurtRedNews_Waldstadion_22Dez2026_STADIONUEBERSICHT.png) – gleiche Daten (data/fakten.ts) wie das Video. */
export const FrankfurtErklaertWaldstadion2026Infografik: React.FC = () => <WaldStadionuebersicht />;
