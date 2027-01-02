export interface BrandIntro {
	locked: boolean;
	segmentId: string;
	displayText: string;
	subtitleText: string;
	spokenText: string;
	voice: {name: string; voiceId: string; profile: string; speed: number};
	referenzAufnahme: {cacheKey: string; sha256?: string; vorlage?: string};
	verboteneBegruessungen: string[];
	ausnahmen: {ohneBegruessung: string[]; altesTempo: string[]; andereAufnahme?: string[]};
}
export function loadBrandIntro(): BrandIntro;
export function loadVoiceConfig(): Record<string, unknown>;
export function displayOf(text: string): string;
export function spokenOf(text: string, voiceConfig: unknown, videoId: string): string;
export function introExemption(intro: BrandIntro, comp: string): string | null;
export function checkBrandIntro(o: {
	comp: string;
	videoId: string;
	intro?: BrandIntro;
	voiceConfig?: unknown;
	script?: unknown;
	manifest?: unknown;
	vorVertonung?: boolean;
}): {errors: string[]; infos: string[]; exempt: string | null};
