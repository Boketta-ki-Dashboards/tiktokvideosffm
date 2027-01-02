import React from 'react';
import {ensureFontsLoaded} from '../../theme/fonts';
import {KonferenzCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Titelbild „GEN Z TRIFFT SICH IN FRANKFURT!“ (Export FrankfurtRedNews_GenZ_BundesweiteKonferenz_GenerationAufbruch_04Dez2026_THUMBNAIL.png) –
 * dieselbe Komponente wie die erste Videoszene (Frame 0), zusätzlich die Themenzeile „VERANSTALTERANKÜNDIGUNG · STAND 04.12.2026“.
 */
export const FrankfurtErklaertGenZKonferenzCover: React.FC = () => <KonferenzCover thumbnail />;
