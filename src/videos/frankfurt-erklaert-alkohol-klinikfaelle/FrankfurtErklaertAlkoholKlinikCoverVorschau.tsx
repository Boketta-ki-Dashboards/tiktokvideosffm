import React from 'react';
import {Sequence} from 'remotion';
import {BrandLogo} from '../../components/brand/BrandLogo';
import {CoverPreviewSheet} from '../../formats/frankfurt-erklaert/CoverPreview';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {FanzineCover} from '../frankfurt-erklaert-eintracht-fanzine/scenes/Scenes';
import {JugendCover} from '../frankfurt-erklaert-mosyd-jugend/scenes/Scenes';
import {VORSCHAU} from './content';
import {erklaertKlinikDefaultProps, FrankfurtErklaertAlkoholKlinik, KLINIK_EPISODE} from './FrankfurtErklaertAlkoholKlinik';
import {KlinikCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Prüfbogen Titelbild „WENIGER ALKOHOL / MEHR KLINIKFÄLLE?“ (Export …_COVER_VORSCHAU.png, nicht zur Veröffentlichung).
 * Profilbild = offizielles Logo (unverändert), Account = @frankfurtrednews (BRAND_NEWS); Vorgänger im Raster: #28 und #27 (Abgrenzung zu #28 sichtbar).
 */
export const FrankfurtErklaertAlkoholKlinikCoverVorschau: React.FC = () => (
	<CoverPreviewSheet
		title="Weniger Alkohol, mehr Klinikfälle?"
		caption={`${VORSCHAU} – DAK-Zahlen für Hessen 2025 … mehr`}
		cover={<KlinikCover thumbnail />}
		avatar={(s) => <BrandLogo size={s} border={false} />}
		handle={handleWithAt('news')}
		videoFrame={
			<Sequence from={-15}>
				<FrankfurtErklaertAlkoholKlinik {...erklaertKlinikDefaultProps} timeline={erklaertTimeline(KLINIK_EPISODE, erklaertKlinikDefaultProps.voiceover, VIDEO.fps)} />
			</Sequence>
		}
		previous={[
			{node: <JugendCover thumbnail />, label: 'FRANKFURTS JUGEND'},
			{node: <FanzineCover thumbnail />, label: 'EINTRACHT-FANZINE'},
		]}
	/>
);
