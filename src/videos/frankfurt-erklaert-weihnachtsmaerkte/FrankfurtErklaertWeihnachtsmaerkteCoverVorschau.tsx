import React from 'react';
import {Sequence} from 'remotion';
import {BrandLogo} from '../../components/brand/BrandLogo';
import {CoverPreviewSheet} from '../../formats/frankfurt-erklaert/CoverPreview';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {WocheCover} from '../frankfurt-erklaert-eine-woche-danach/scenes/Scenes';
import {GratisCover} from '../frankfurt-erklaert-gratis-nahverkehr/scenes/Scenes';
import {erklaertXmasDefaultProps, FrankfurtErklaertWeihnachtsmaerkte, XMAS_EPISODE} from './FrankfurtErklaertWeihnachtsmaerkte';
import {XmasCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Prüfbogen Titelbild „Mehr als nur der Römerberg“ (Export …_COVER_VORSCHAU.png, nicht zur Veröffentlichung).
 * Profilbild = offizielles Logo (unverändert), Account = @frankfurtrednews (BRAND_NEWS); Vorgänger im Raster: #20 und #19.
 */
export const FrankfurtErklaertWeihnachtsmaerkteCoverVorschau: React.FC = () => (
	<CoverPreviewSheet
		title="Christmas Edition"
		caption="FRANKFURT HAT MEHR WEIHNACHTSMÄRKTE, ALS DU DENKST! … mehr"
		cover={<XmasCover thumbnail />}
		avatar={(s) => <BrandLogo size={s} border={false} />}
		handle={handleWithAt('news')}
		videoFrame={
			<Sequence from={-15}>
				<FrankfurtErklaertWeihnachtsmaerkte {...erklaertXmasDefaultProps} timeline={erklaertTimeline(XMAS_EPISODE, erklaertXmasDefaultProps.voiceover, VIDEO.fps)} />
			</Sequence>
		}
		previous={[
			{node: <WocheCover thumbnail />, label: 'EINE WOCHE DANACH'},
			{node: <GratisCover thumbnail />, label: 'GRATIS-NAHVERKEHR'},
		]}
	/>
);
