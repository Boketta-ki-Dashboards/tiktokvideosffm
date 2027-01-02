import React from 'react';
import {Sequence} from 'remotion';
import {BrandLogo} from '../../components/brand/BrandLogo';
import {CoverPreviewSheet} from '../../formats/frankfurt-erklaert/CoverPreview';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {WeekendCover} from '../frankfurt-erklaert-weekend-19dez/scenes/Scenes';
import {JanCover} from '../frankfurt-erklaert-genz-silvester-januar-20dez/scenes/Scenes';
import {TIKTOK_TITEL, VORSCHAU} from './content';
import {erklaertSchuelerSmartCityDefaultProps, FrankfurtErklaertSchuelerSmartCity2027, SMART_EPISODE} from './FrankfurtErklaertSchuelerSmartCity2027';
import {SmartCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Prüfbogen Titelbild „SCHÜLER PLANEN FRANKFURTS ZUKUNFT“ (Export …_COVER_VORSCHAU.png, nicht zur Veröffentlichung).
 * Profilbild = offizielles Logo (unverändert), Account = @frankfurtrednews (BRAND_NEWS); Vorgänger im Raster: #39 und #38.
 */
export const FrankfurtErklaertSchuelerSmartCity2027CoverVorschau: React.FC = () => (
	<CoverPreviewSheet
		title={TIKTOK_TITEL}
		caption={`${VORSCHAU} Stadtdaten, vier Schulen, Kurzvideos … mehr`}
		cover={<SmartCover thumbnail />}
		avatar={(s) => <BrandLogo size={s} border={false} />}
		handle={handleWithAt('news')}
		videoFrame={
			<Sequence from={-15}>
				<FrankfurtErklaertSchuelerSmartCity2027 {...erklaertSchuelerSmartCityDefaultProps} timeline={erklaertTimeline(SMART_EPISODE, erklaertSchuelerSmartCityDefaultProps.voiceover, VIDEO.fps)} />
			</Sequence>
		}
		previous={[
			{node: <JanCover thumbnail />, label: 'GEN Z · SILVESTER/16. JANUAR'},
			{node: <WeekendCover thumbnail />, label: 'WOCHENENDE 19.–20.12.'},
		]}
	/>
);
