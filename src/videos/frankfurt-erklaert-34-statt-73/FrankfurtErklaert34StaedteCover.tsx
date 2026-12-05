import React from 'react';
import {ensureFontsLoaded} from '../../theme/fonts';
import {StaedteCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Titelbild „Nur noch 34 Städte?“ (Export FrankfurtRedNews_GenZ_73_34_Staedte_30Nov2026_THUMBNAIL.png) – dieselbe Komponente wie die erste
 * Videoszene (Frame 0), zusätzlich die Themenzeile „73 STÄDTE – JETZT NUR NOCH 34?“ im Untertitel-Band (im Video steht dort „Ewa, Frankfurt!“).
 */
export const FrankfurtErklaert34StaedteCover: React.FC = () => <StaedteCover thumbnail />;
