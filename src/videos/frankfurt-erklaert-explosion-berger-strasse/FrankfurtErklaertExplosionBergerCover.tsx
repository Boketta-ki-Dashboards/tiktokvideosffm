import React from 'react';
import {ensureFontsLoaded} from '../../theme/fonts';
import {ExplosionCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Titelbild „SCHON WIEDER EINE EXPLOSION!“ (Export FrankfurtRedNews_Explosion_BergerStrasse_ViolenceAsAService_03Dez2026_THUMBNAIL.png) – dieselbe
 * Komponente wie die erste Videoszene (Frame 0), zusätzlich die Themenzeile „POLIZEI FRANKFURT · 03.12.2026“ im Untertitel-Band.
 */
export const FrankfurtErklaertExplosionBergerCover: React.FC = () => <ExplosionCover thumbnail />;
