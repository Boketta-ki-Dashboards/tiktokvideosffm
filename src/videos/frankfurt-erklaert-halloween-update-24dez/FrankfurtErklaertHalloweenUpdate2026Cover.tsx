import React from 'react';
import {ensureFontsLoaded} from '../../theme/fonts';
import {HilfeUebersicht} from './scenes/Infografik';
import {HalloCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Titelbild „HALLOWEEN-UPDATE · ZWEITE ABSCHIEBUNG · BIS ZU 600.000 €“ (Export FrankfurtRedNews_Halloween_Update_24Dez2026_THUMBNAIL.png) – dieselbe
 * Titelgrafik wie die erste Videoszene; im PNG steht die Ladenzeile auf der Zeil im Vordergrund, im Video beginnt der Flug über dem Main.
 */
export const FrankfurtErklaertHalloweenUpdate2026Cover: React.FC = () => <HalloCover thumbnail />;

/** Speicherbare Hilfeübersicht (Export FrankfurtRedNews_Halloween_Hilfefonds_24Dez2026_HILFEUEBERSICHT.png) – gleiche Daten wie das Video, nur Förderinformationen. */
export const FrankfurtErklaertHalloweenUpdate2026Infografik: React.FC = () => <HilfeUebersicht />;
