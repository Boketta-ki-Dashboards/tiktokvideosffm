import React from 'react';
import {ensureFontsLoaded} from '../../theme/fonts';
import {FondsCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Titelbild „EIN KINO IN DER BRÜCKE?“ (Export FrankfurtRedNews_Innenstadtfonds_26Dez2026_Thumbnail.png) – klassischer Stil der Folgen bis #43
 * (ohne Rahmen, Wunsch des Kanalbetreibers): Alte Brücke in Frankfurt World 2.0 mit schematischem Schnitt durch den nördlichen Pfeiler vor der Skyline.
 */
export const FrankfurtErklaertInnenstadtfonds2026Cover: React.FC = () => <FondsCover />;
