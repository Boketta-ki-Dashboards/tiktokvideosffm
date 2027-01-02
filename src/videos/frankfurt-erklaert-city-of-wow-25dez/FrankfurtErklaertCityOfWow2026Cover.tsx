import React from 'react';
import {ensureFontsLoaded} from '../../theme/fonts';
import {WowCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Titelbild „800 JAHRE FRANKFURT · IM BANKARCHIV?“ (Export FrankfurtRedNews_CityOfWOW_800JahreFrankfurt_Thumbnail.png) – dieselbe Titelgrafik wie die
 * erste Videoszene; im PNG steht die 3D-Zahl 800 in der Projektionshalle zwischen Fachwerkstadt und Skyline, im Video über dem Main.
 */
export const FrankfurtErklaertCityOfWow2026Cover: React.FC = () => <WowCover thumbnail />;
