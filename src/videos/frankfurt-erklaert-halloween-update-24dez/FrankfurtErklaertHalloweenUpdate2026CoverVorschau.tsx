import React from 'react';
import {Sequence} from 'remotion';
import {BrandLogo} from '../../components/brand/BrandLogo';
import {CoverPreviewSheet} from '../../formats/frankfurt-erklaert/CoverPreview';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {ForumCover} from '../frankfurt-erklaert-genz-zukunftsforum-23dez/scenes/Scenes';
import {WaldCover} from '../frankfurt-erklaert-waldstadion-22dez/scenes/Scenes';
import {TIKTOK_TITEL, VORSCHAU} from './content';
import {erklaertHalloweenDefaultProps, FrankfurtErklaertHalloweenUpdate2026, HALLO_EPISODE} from './FrankfurtErklaertHalloweenUpdate2026';
import {HalloCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Prüfbogen Titelbild „HALLOWEEN-UPDATE“ (Export …_COVER_VORSCHAU.png, nicht zur Veröffentlichung).
 * Profilbild = offizielles Logo (unverändert), Account = @frankfurtrednews (BRAND_NEWS); Vorgänger im Raster: #42 und #41.
 */
export const FrankfurtErklaertHalloweenUpdate2026CoverVorschau: React.FC = () => (
	<CoverPreviewSheet
		title={TIKTOK_TITEL}
		caption={`${VORSCHAU} … mehr`}
		cover={<HalloCover thumbnail />}
		avatar={(s) => <BrandLogo size={s} border={false} />}
		handle={handleWithAt('news')}
		videoFrame={
			<Sequence from={-15}>
				<FrankfurtErklaertHalloweenUpdate2026 {...erklaertHalloweenDefaultProps} timeline={erklaertTimeline(HALLO_EPISODE, erklaertHalloweenDefaultProps.voiceover, VIDEO.fps)} />
			</Sequence>
		}
		previous={[
			{node: <ForumCover thumbnail />, label: 'GEN Z + POLITIK'},
			{node: <WaldCover thumbnail />, label: 'NEUES WALDSTADION?'},
		]}
	/>
);
