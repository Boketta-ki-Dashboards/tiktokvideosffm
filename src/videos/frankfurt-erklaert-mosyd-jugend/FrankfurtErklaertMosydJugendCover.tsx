import React from 'react';
import {ensureFontsLoaded} from '../../theme/fonts';
import {JugendCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Titelbild „FRANKFURTS JUGEND / 2002 VS. 2026“ (Export FrankfurtRedNews_MoSyD_Frankfurts_Jugend_2002_vs_2026_07Dez2026_THUMBNAIL.png) –
 * dieselbe Komponente wie die erste Videoszene (Frame 0), zusätzlich die Quellenzeile „LAUT FRANKFURTER DROGENTRENDSTUDIE MoSyD · STAND 07.12.2026“.
 */
export const FrankfurtErklaertMosydJugendCover: React.FC = () => <JugendCover thumbnail />;
