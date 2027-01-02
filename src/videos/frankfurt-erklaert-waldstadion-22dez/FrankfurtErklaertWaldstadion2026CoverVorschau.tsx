import React from 'react';
import {Sequence} from 'remotion';
import {BrandLogo} from '../../components/brand/BrandLogo';
import {CoverPreviewSheet} from '../../formats/frankfurt-erklaert/CoverPreview';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {JanCover} from '../frankfurt-erklaert-genz-silvester-januar-20dez/scenes/Scenes';
import {SmartCover} from '../frankfurt-erklaert-schueler-smartcity-21dez/scenes/Scenes';
import {TIKTOK_TITEL, VORSCHAU} from './content';
import {erklaertWaldstadionDefaultProps, FrankfurtErklaertWaldstadion2026, WALD_EPISODE} from './FrankfurtErklaertWaldstadion2026';
import {WaldCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Prüfbogen Titelbild „80.000 FANS? – NEUES WALDSTADION?“ (Export …_COVER_VORSCHAU.png, nicht zur Veröffentlichung).
 * Profilbild = offizielles Logo (unverändert), Account = @frankfurtrednews (BRAND_NEWS); Vorgänger im Raster: #40 und #39.
 */
export const FrankfurtErklaertWaldstadion2026CoverVorschau: React.FC = () => (
	<CoverPreviewSheet
		title={TIKTOK_TITEL}
		caption={`${VORSCHAU} 60.100 Plätze heute … mehr`}
		cover={<WaldCover thumbnail />}
		avatar={(s) => <BrandLogo size={s} border={false} />}
		handle={handleWithAt('news')}
		videoFrame={
			<Sequence from={-15}>
				<FrankfurtErklaertWaldstadion2026 {...erklaertWaldstadionDefaultProps} timeline={erklaertTimeline(WALD_EPISODE, erklaertWaldstadionDefaultProps.voiceover, VIDEO.fps)} />
			</Sequence>
		}
		previous={[
			{node: <SmartCover thumbnail />, label: 'SCHÜLER · SMART CITY'},
			{node: <JanCover thumbnail />, label: 'GEN Z · 16. JANUAR'},
		]}
	/>
);
