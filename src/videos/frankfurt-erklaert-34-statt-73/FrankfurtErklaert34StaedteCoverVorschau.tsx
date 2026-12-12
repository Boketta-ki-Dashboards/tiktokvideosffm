import React from 'react';
import {Sequence} from 'remotion';
import {BrandLogo} from '../../components/brand/BrandLogo';
import {CoverPreviewSheet} from '../../formats/frankfurt-erklaert/CoverPreview';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {WocheCover} from '../frankfurt-erklaert-eine-woche-danach/scenes/Scenes';
import {XmasCover} from '../frankfurt-erklaert-weihnachtsmaerkte/scenes/Scenes';
import {erklaert34DefaultProps, FrankfurtErklaert34Staedte, STAEDTE_EPISODE} from './FrankfurtErklaert34Staedte';
import {StaedteCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Prüfbogen Titelbild „Nur noch 34 Städte?“ (Export …_COVER_VORSCHAU.png, nicht zur Veröffentlichung).
 * Profilbild = offizielles Logo (unverändert), Account = @frankfurtrednews (BRAND_NEWS); Vorgänger im Raster: #21 und #20.
 */
export const FrankfurtErklaert34StaedteCoverVorschau: React.FC = () => (
	<CoverPreviewSheet
		title="Nur noch 34 Städte?"
		caption="GEN Z REGELT: NUR NOCH 34 STATT 73 STÄDTE? … mehr"
		cover={<StaedteCover thumbnail />}
		avatar={(s) => <BrandLogo size={s} border={false} />}
		handle={handleWithAt('news')}
		videoFrame={
			<Sequence from={-15}>
				<FrankfurtErklaert34Staedte {...erklaert34DefaultProps} timeline={erklaertTimeline(STAEDTE_EPISODE, erklaert34DefaultProps.voiceover, VIDEO.fps)} />
			</Sequence>
		}
		previous={[
			{node: <XmasCover thumbnail />, label: 'WEIHNACHTSMÄRKTE'},
			{node: <WocheCover thumbnail />, label: 'EINE WOCHE DANACH'},
		]}
	/>
);
