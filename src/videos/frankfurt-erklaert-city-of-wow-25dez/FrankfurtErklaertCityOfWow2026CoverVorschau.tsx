import React from 'react';
import {Sequence} from 'remotion';
import {BrandLogo} from '../../components/brand/BrandLogo';
import {CoverPreviewSheet} from '../../formats/frankfurt-erklaert/CoverPreview';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {ForumCover} from '../frankfurt-erklaert-genz-zukunftsforum-23dez/scenes/Scenes';
import {HalloCover} from '../frankfurt-erklaert-halloween-update-24dez/scenes/Scenes';
import {TIKTOK_TITEL, VORSCHAU} from './content';
import {erklaertWowDefaultProps, FrankfurtErklaertCityOfWow2026, WOW_EPISODE} from './FrankfurtErklaertCityOfWow2026';
import {WowCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Prüfbogen Titelbild „800 JAHRE FRANKFURT“ (Export …_COVER_VORSCHAU.png, nicht zur Veröffentlichung).
 * Profilbild = offizielles Logo (unverändert), Account = @frankfurtrednews (BRAND_NEWS); Vorgänger im Raster: #43 und #42.
 */
export const FrankfurtErklaertCityOfWow2026CoverVorschau: React.FC = () => (
	<CoverPreviewSheet
		title={TIKTOK_TITEL}
		caption={`${VORSCHAU} … mehr`}
		cover={<WowCover thumbnail />}
		avatar={(s) => <BrandLogo size={s} border={false} />}
		handle={handleWithAt('news')}
		videoFrame={
			<Sequence from={-15}>
				<FrankfurtErklaertCityOfWow2026 {...erklaertWowDefaultProps} timeline={erklaertTimeline(WOW_EPISODE, erklaertWowDefaultProps.voiceover, VIDEO.fps)} />
			</Sequence>
		}
		previous={[
			{node: <HalloCover thumbnail />, label: 'HALLOWEEN-UPDATE'},
			{node: <ForumCover thumbnail />, label: 'GEN Z + POLITIK'},
		]}
	/>
);
