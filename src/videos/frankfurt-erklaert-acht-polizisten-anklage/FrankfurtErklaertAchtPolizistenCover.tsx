import React from 'react';
import {ensureFontsLoaded} from '../../theme/fonts';
import {AchtCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Titelbild „8 POLIZISTEN ANGEKLAGT!“ (Export FrankfurtRedNews_AchtPolizisten_Anklage_1Polizeirevier_02Dez2026_THUMBNAIL.png) – dieselbe Komponente wie
 * die erste Videoszene (Frame 0), zusätzlich die Themenzeile „STAATSANWALTSCHAFT FRANKFURT · 01.12.2026“ im Untertitel-Band.
 */
export const FrankfurtErklaertAchtPolizistenCover: React.FC = () => <AchtCover thumbnail />;
