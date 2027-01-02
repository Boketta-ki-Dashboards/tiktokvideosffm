import React from 'react';
import {Sequence} from 'remotion';
import {BrandLogo} from '../../components/brand/BrandLogo';
import {CoverPreviewSheet} from '../../formats/frankfurt-erklaert/CoverPreview';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {SilCover} from '../frankfurt-erklaert-genz-silvester-16dez/scenes/Scenes';
import {WinterCover} from '../frankfurt-erklaert-winterkalender-17dez/scenes/Scenes';
import {VORSCHAU} from './content';
import {erklaertWeekendDefaultProps, FrankfurtErklaertWeekend19Dez2026, WEEKEND_EPISODE} from './FrankfurtErklaertWeekend19Dez2026';
import {WeekendCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Prüfbogen Titelbild „WAS GEHT AM WOCHENENDE?“ (Export …_COVER_VORSCHAU.png, nicht zur Veröffentlichung).
 * Profilbild = offizielles Logo (unverändert), Account = @frankfurtrednews (BRAND_NEWS); Vorgänger im Raster: #37 und #36.
 */
export const FrankfurtErklaertWeekend19Dez2026CoverVorschau: React.FC = () => (
	<CoverPreviewSheet
		title="Was geht dieses Wochenende in Frankfurt? Ein Tipp ist sogar gratis!"
		caption={`${VORSCHAU} hr3 Weihnachtssingen, Live-Show im Gutleut … mehr`}
		cover={<WeekendCover thumbnail />}
		avatar={(s) => <BrandLogo size={s} border={false} />}
		handle={handleWithAt('news')}
		videoFrame={
			<Sequence from={-15}>
				<FrankfurtErklaertWeekend19Dez2026 {...erklaertWeekendDefaultProps} timeline={erklaertTimeline(WEEKEND_EPISODE, erklaertWeekendDefaultProps.voiceover, VIDEO.fps)} />
			</Sequence>
		}
		previous={[
			{node: <WinterCover thumbnail />, label: 'WINTERKALENDER 2026'},
			{node: <SilCover thumbnail />, label: 'GEN Z AN SILVESTER?'},
		]}
	/>
);
