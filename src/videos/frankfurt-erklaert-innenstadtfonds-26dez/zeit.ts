import videos from '../../../config/videos.json';
import {erklaertTimelineFor} from '../../formats/frankfurt-erklaert/timeline.ts';
import type {VoiceoverManifest} from '../../lib/script-timing';
import {VIDEO} from '../../theme/tokens';
import {pfade} from './fahrten.ts';
import {FONDS_SCENES} from './plan';
import script from './script.json';
import voiceover from './voiceover.json';

/** Kamerapfade #45 aus der echten Adam-Timeline (Modulebene, stabil über alle Szenen). */
const tl = erklaertTimelineFor(FONDS_SCENES, {tailMs: script.tailMs, maxDurationMs: script.maxDurationMs}, voiceover as VoiceoverManifest, VIDEO.fps, videos.FrankfurtErklaertInnenstadtfonds2026.maxSeconds, false);
export const PFADE = pfade(tl.scenes);
