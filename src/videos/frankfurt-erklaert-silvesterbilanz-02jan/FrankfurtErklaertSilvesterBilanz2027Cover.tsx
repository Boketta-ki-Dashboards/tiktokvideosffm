import React from 'react';
import {ensureFontsLoaded} from '../../theme/fonts';
import {BilanzCover} from './scenes/Scenes';

ensureFontsLoaded();

/** Titelbild „SO LIEF SILVESTER! – 484 EINSÄTZE“ (Export FrankfurtRedNews_Silvesterbilanz_02Jan2027_Thumbnail.png), gleiche Bühne und gleicher Stil wie der Videoanfang. */
export const FrankfurtErklaertSilvesterBilanz2027Cover: React.FC = () => <BilanzCover />;
