import React from 'react';
import {Sequence} from 'remotion';
import {BrandLogo} from '../../components/brand/BrandLogo';
import {CoverPreviewSheet} from '../../formats/frankfurt-erklaert/CoverPreview';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {WeekendCover} from '../frankfurt-erklaert-weekend-19dez/scenes/Scenes';
import {WinterCover} from '../frankfurt-erklaert-winterkalender-17dez/scenes/Scenes';
import {TIKTOK_TITEL, VORSCHAU} from './content';
import {erklaertGenZSilvesterJanuarDefaultProps, FrankfurtErklaertGenZSilvesterJanuar2026, JANUAR_EPISODE} from './FrankfurtErklaertGenZSilvesterJanuar2026';
import {JanCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Prüfbogen Titelbild „GEN Z IN FRANKFURT – WAS IST BELEGT?“ (Export …_COVER_VORSCHAU.png, nicht zur Veröffentlichung).
 * Profilbild = offizielles Logo (unverändert), Account = @frankfurtrednews (BRAND_NEWS); Vorgänger im Raster: #38 und #37.
 */
export const FrankfurtErklaertGenZSilvesterJanuar2026CoverVorschau: React.FC = () => (
	<CoverPreviewSheet
		title={TIKTOK_TITEL}
		caption={`${VORSCHAU} Lokaler Aufruf, Bundesinitiative, Behördenstand … mehr`}
		cover={<JanCover thumbnail />}
		avatar={(s) => <BrandLogo size={s} border={false} />}
		handle={handleWithAt('news')}
		videoFrame={
			<Sequence from={-15}>
				<FrankfurtErklaertGenZSilvesterJanuar2026 {...erklaertGenZSilvesterJanuarDefaultProps} timeline={erklaertTimeline(JANUAR_EPISODE, erklaertGenZSilvesterJanuarDefaultProps.voiceover, VIDEO.fps)} />
			</Sequence>
		}
		previous={[
			{node: <WeekendCover thumbnail />, label: 'WOCHENENDE 19.–20.12.'},
			{node: <WinterCover thumbnail />, label: 'WINTERKALENDER 2026'},
		]}
	/>
);
