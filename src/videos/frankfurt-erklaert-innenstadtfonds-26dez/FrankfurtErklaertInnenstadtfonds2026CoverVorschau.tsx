import React from 'react';
import {Sequence} from 'remotion';
import {BrandLogo} from '../../components/brand/BrandLogo';
import {CoverPreviewSheet} from '../../formats/frankfurt-erklaert/CoverPreview';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {WowCover} from '../frankfurt-erklaert-city-of-wow-25dez/scenes/Scenes';
import {HalloCover} from '../frankfurt-erklaert-halloween-update-24dez/scenes/Scenes';
import {TIKTOK_TITEL, VORSCHAU} from './content';
import {erklaertFondsDefaultProps, FrankfurtErklaertInnenstadtfonds2026, FONDS_EPISODE} from './FrankfurtErklaertInnenstadtfonds2026';
import {FondsCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Prüfbogen Titelbild „EIN KINO IN DER BRÜCKE?“ (Export …_COVER_VORSCHAU.png, nicht zur Veröffentlichung).
 * Profilbild = offizielles Logo (unverändert), Account = @frankfurtrednews (BRAND_NEWS); Vorgänger im Raster: #44 und #43.
 */
export const FrankfurtErklaertInnenstadtfonds2026CoverVorschau: React.FC = () => (
	<CoverPreviewSheet
		title={TIKTOK_TITEL}
		caption={`${VORSCHAU} … mehr`}
		cover={<FondsCover thumbnail />}
		avatar={(s) => <BrandLogo size={s} border={false} />}
		handle={handleWithAt('news')}
		videoFrame={
			<Sequence from={-15}>
				<FrankfurtErklaertInnenstadtfonds2026 {...erklaertFondsDefaultProps} timeline={erklaertTimeline(FONDS_EPISODE, erklaertFondsDefaultProps.voiceover, VIDEO.fps)} />
			</Sequence>
		}
		previous={[
			{node: <WowCover thumbnail />, label: '800 JAHRE'},
			{node: <HalloCover thumbnail />, label: 'HALLOWEEN-UPDATE'},
		]}
	/>
);
