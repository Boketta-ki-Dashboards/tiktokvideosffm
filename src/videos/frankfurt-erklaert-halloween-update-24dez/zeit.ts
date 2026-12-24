import videos from '../../../config/videos.json';
import {erklaertTimelineFor} from '../../formats/frankfurt-erklaert/timeline.ts';
import type {VoiceoverManifest} from '../../lib/script-timing';
import {VIDEO} from '../../theme/tokens';
import {pfade} from './fahrten.ts';
import {HALLO_SCENES} from './plan';
import script from './script.json';
import voiceover from './voiceover.json';

/** Kamerapfade #43 aus der echten Adam-Timeline (Modulebene, stabil über alle Szenen). */
const tl = erklaertTimelineFor(HALLO_SCENES, {tailMs: script.tailMs, maxDurationMs: script.maxDurationMs}, voiceover as VoiceoverManifest, VIDEO.fps, videos.FrankfurtErklaertHalloweenUpdate2026.maxSeconds, false);
export const PFADE = pfade(tl.scenes);
