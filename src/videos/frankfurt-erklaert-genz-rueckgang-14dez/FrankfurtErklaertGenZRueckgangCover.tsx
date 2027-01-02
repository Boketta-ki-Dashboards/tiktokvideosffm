import React from 'react';
import {ensureFontsLoaded} from '../../theme/fonts';
import {RueckgangCover, RueckgangInfografik} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Titelbild „GEN Z REGELT: WARUM KOMMEN IMMER WENIGER?“ (Export FrankfurtRedNews_GenZ_Teilnehmerrueckgang_Ursachen_14Dez2026_THUMBNAIL.png) –
 * dieselbe Komponente wie die erste Videoszene (Frame 0), zusätzlich die Standzeile.
 */
export const FrankfurtErklaertGenZRueckgangCover: React.FC = () => <RueckgangCover thumbnail />;

/** Übersicht (Export FrankfurtRedNews_GenZ_Teilnehmerrueckgang_Uebersicht_14Dez2026.png) – gleiche Daten (data/verlauf.ts) wie das Video. */
export const FrankfurtErklaertGenZRueckgangInfografik: React.FC = () => <RueckgangInfografik />;
