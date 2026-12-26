import React from 'react';
import {ensureFontsLoaded} from '../../theme/fonts';
import {SmartProjektuebersicht} from './scenes/Infografik';
import {SmartCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Titelbild „SCHÜLER PLANEN FRANKFURTS ZUKUNFT“ (Export FrankfurtRedNews_SchuelerSmartCity_21Dez2026_THUMBNAIL.png) – dieselbe Komponente
 * wie die erste Videoszene (Frame 0), zusätzlich die Themen-/Standzeile. Keine Folgennummer.
 */
export const FrankfurtErklaertSchuelerSmartCity2027Cover: React.FC = () => <SmartCover thumbnail />;

/** Projektübersicht (Export FrankfurtRedNews_SchuelerSmartCity_21Dez2026_PROJEKTUEBERSICHT.png) – gleiche Daten (data/fakten.ts) wie das Video. */
export const FrankfurtErklaertSchuelerSmartCity2027Infografik: React.FC = () => <SmartProjektuebersicht />;
