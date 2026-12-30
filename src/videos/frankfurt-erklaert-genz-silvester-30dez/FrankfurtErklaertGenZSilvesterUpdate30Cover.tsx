import React from 'react';
import {ensureFontsLoaded} from '../../theme/fonts';
import {SilvesterCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Titelbild „490 KRÄFTE FÜR SILVESTER“ (Export FrankfurtRedNews_490Einsatzkraefte_27Dez2026_Thumbnail.png) – klassischer Stil ohne Rahmen, gleiche Grafik wie
 * der Videoanfang: Löschfahrzeug und Rettungswagen auf einer Bühne über dem Main vor dem Bankenviertel (Frankfurt World 2.0, ILLUSTRATION).
 */
export const FrankfurtErklaertGenZSilvesterUpdate30Cover: React.FC = () => <SilvesterCover />;
