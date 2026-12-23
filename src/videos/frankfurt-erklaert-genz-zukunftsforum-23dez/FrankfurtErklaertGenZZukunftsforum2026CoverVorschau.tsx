import React from 'react';
import {Sequence} from 'remotion';
import {BrandLogo} from '../../components/brand/BrandLogo';
import {CoverPreviewSheet} from '../../formats/frankfurt-erklaert/CoverPreview';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {SmartCover} from '../frankfurt-erklaert-schueler-smartcity-21dez/scenes/Scenes';
import {WaldCover} from '../frankfurt-erklaert-waldstadion-22dez/scenes/Scenes';
import {TIKTOK_TITEL, VORSCHAU} from './content';
import {erklaertZukunftsforumDefaultProps, FrankfurtErklaertGenZZukunftsforum2026, FORUM_EPISODE} from './FrankfurtErklaertGenZZukunftsforum2026';
import {ForumCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Prüfbogen Titelbild „GEN Z TRIFFT DIE POLITIK“ (Export …_COVER_VORSCHAU.png, nicht zur Veröffentlichung).
 * Profilbild = offizielles Logo (unverändert), Account = @frankfurtrednews (BRAND_NEWS); Vorgänger im Raster: #41 und #40.
 */
export const FrankfurtErklaertGenZZukunftsforum2026CoverVorschau: React.FC = () => (
	<CoverPreviewSheet
		title={TIKTOK_TITEL}
		caption={`${VORSCHAU} … mehr`}
		cover={<ForumCover thumbnail />}
		avatar={(s) => <BrandLogo size={s} border={false} />}
		handle={handleWithAt('news')}
		videoFrame={
			<Sequence from={-15}>
				<FrankfurtErklaertGenZZukunftsforum2026 {...erklaertZukunftsforumDefaultProps} timeline={erklaertTimeline(FORUM_EPISODE, erklaertZukunftsforumDefaultProps.voiceover, VIDEO.fps)} />
			</Sequence>
		}
		previous={[
			{node: <WaldCover thumbnail />, label: 'NEUES WALDSTADION?'},
			{node: <SmartCover thumbnail />, label: 'SCHÜLER · SMART CITY'},
		]}
	/>
);
