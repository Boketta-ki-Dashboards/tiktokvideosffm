import React from 'react';
import {ensureFontsLoaded} from '../../theme/fonts';
import {FondsCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Titelbild „EIN KINO IN DER BRÜCKE?“ (Export FrankfurtRedNews_Innenstadtfonds_26Dez2026_Thumbnail.png) – dieselbe Titelgrafik wie die erste Videoszene:
 * Alte Brücke in Frankfurt World 2.0 mit schematischem Schnitt durch den nördlichen Pfeiler, etwas näher und mit Zusatzzeile.
 */
export const FrankfurtErklaertInnenstadtfonds2026Cover: React.FC = () => <FondsCover thumbnail />;
