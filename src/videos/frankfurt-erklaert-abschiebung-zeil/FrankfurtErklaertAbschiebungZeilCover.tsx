import React from 'react';
import {ensureFontsLoaded} from '../../theme/fonts';
import {ZeilCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Titelbild „ABGESCHOBEN / WAS WIRD AUS DEM STRAFVERFAHREN?“ (Export FrankfurtRedNews_Zeil_Krawalle_Erste_Abschiebung_Ermittlungsverfahren_09Dez2026_THUMBNAIL.png) –
 * dieselbe Komponente wie die erste Videoszene (Frame 0), zusätzlich die Quellenzeile „LAUT INNENMINISTERIUM · WIESBADENER KURIER · STAND 09.12.2026“.
 */
export const FrankfurtErklaertAbschiebungZeilCover: React.FC = () => <ZeilCover thumbnail />;
