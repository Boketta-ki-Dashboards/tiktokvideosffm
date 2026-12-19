import React from 'react';
import {ensureFontsLoaded} from '../../theme/fonts';
import {XmasCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Titelbild „Mehr als nur der Römerberg“ (Export FrankfurtRedNews_Weihnachtsmaerkte_ChristmasEdition_28Nov2026_THUMBNAIL.png) –
 * dieselbe Komponente wie die erste Videoszene (Frame 0), zusätzlich die Themenzeile im Untertitel-Band (im Video steht dort „Ewa, Frankfurt!“).
 */
export const FrankfurtErklaertWeihnachtsmaerkteCover: React.FC = () => <XmasCover thumbnail />;
