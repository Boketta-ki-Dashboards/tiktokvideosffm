import React from 'react';
import {ensureFontsLoaded} from '../../theme/fonts';
import {KlinikCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Titelbild „WENIGER ALKOHOL / MEHR KLINIKFÄLLE?“ (Export FrankfurtRedNews_Alkoholvergiftungen_Hessen_Frankfurt_08Dez2026_THUMBNAIL.png) –
 * dieselbe Komponente wie die erste Videoszene (Frame 0), zusätzlich die Quellenzeile „LAUT DAK-GESUNDHEIT · DATEN: STATISTISCHES LANDESAMT · STAND 08.12.2026“.
 */
export const FrankfurtErklaertAlkoholKlinikCover: React.FC = () => <KlinikCover thumbnail />;
