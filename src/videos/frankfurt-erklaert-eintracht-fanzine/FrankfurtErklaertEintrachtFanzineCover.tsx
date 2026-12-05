import React from 'react';
import {ensureFontsLoaded} from '../../theme/fonts';
import {FanzineCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Titelbild „EINTRACHT-FANZINE VOR GERICHT?“ (Export FrankfurtRedNews_Eintracht_Fanzine_SchwarzAufWeiss_Anklage_05Dez2026_THUMBNAIL.png) –
 * dieselbe Komponente wie die erste Videoszene (Frame 0), zusätzlich die Themenzeile „TATVORWURF LAUT STAATSANWALTSCHAFT · STAND 05.12.2026“.
 */
export const FrankfurtErklaertEintrachtFanzineCover: React.FC = () => <FanzineCover thumbnail />;
