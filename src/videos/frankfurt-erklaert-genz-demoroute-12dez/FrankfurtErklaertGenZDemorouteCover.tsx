import React from 'react';
import {ensureFontsLoaded} from '../../theme/fonts';
import {RouteCover, VeranstalterInfografik} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Titelbild „DIE NEUE DEMOROUTE STEHT!“ (Export FrankfurtRedNews_GenZ_FFM_Demoroute_12Dezember_Veranstalterauskunft_10Dez2026_THUMBNAIL.png) –
 * dieselbe Komponente wie die erste Videoszene (Frame 0), zusätzlich „ALLE ANGABEN LAUT VERANSTALTUNGSLEITUNG · STAND 10.12.2026“.
 */
export const FrankfurtErklaertGenZDemorouteCover: React.FC = () => <RouteCover thumbnail />;

/** Infografik „Veranstalterangaben“ (Export FrankfurtRedNews_GenZ_FFM_Veranstalterangaben_12Dez2026.png) – gleiche Daten wie das Video. */
export const FrankfurtErklaertGenZDemorouteInfografik: React.FC = () => <VeranstalterInfografik />;
