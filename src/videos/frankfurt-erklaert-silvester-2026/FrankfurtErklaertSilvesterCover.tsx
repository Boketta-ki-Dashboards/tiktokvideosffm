import React from 'react';
import {ensureFontsLoaded} from '../../theme/fonts';
import {SilvesterCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Titelbild „Frankfurt verschärft Feuerwerksverbot!“ (Export FrankfurtRedNews_Silvester_Feuerwerksverbot_Halloween_01Dez2026_THUMBNAIL.png) –
 * dieselbe Komponente wie die erste Videoszene (Frame 0), zusätzlich die Themenzeile „ZEIL + MAINUFER · 31.12., 20 BIS 6 UHR“ im Untertitel-Band.
 */
export const FrankfurtErklaertSilvesterCover: React.FC = () => <SilvesterCover thumbnail />;
