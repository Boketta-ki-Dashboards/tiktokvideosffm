import React from 'react';
import {Sequence} from 'remotion';
import {BrandLogo} from '../../components/brand/BrandLogo';
import {CoverPreviewSheet} from '../../formats/frankfurt-erklaert/CoverPreview';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {StaedteCover} from '../frankfurt-erklaert-34-statt-73/scenes/Scenes';
import {XmasCover} from '../frankfurt-erklaert-weihnachtsmaerkte/scenes/Scenes';
import {erklaertSilvesterDefaultProps, FrankfurtErklaertSilvester, SILVESTER_EPISODE} from './FrankfurtErklaertSilvester';
import {SilvesterCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Prüfbogen Titelbild „Frankfurt verschärft Feuerwerksverbot!“ (Export …_COVER_VORSCHAU.png, nicht zur Veröffentlichung).
 * Profilbild = offizielles Logo (unverändert), Account = @frankfurtrednews (BRAND_NEWS); Vorgänger im Raster: #22 und #21.
 */
export const FrankfurtErklaertSilvesterCoverVorschau: React.FC = () => (
	<CoverPreviewSheet
		title="Silvester: Feuerwerksverbot"
		caption="FRANKFURT VERSCHÄRFT FEUERWERKSVERBOT – SILVESTER 2 MONATE NACH HALLOWEEN … mehr"
		cover={<SilvesterCover thumbnail />}
		avatar={(s) => <BrandLogo size={s} border={false} />}
		handle={handleWithAt('news')}
		videoFrame={
			<Sequence from={-15}>
				<FrankfurtErklaertSilvester {...erklaertSilvesterDefaultProps} timeline={erklaertTimeline(SILVESTER_EPISODE, erklaertSilvesterDefaultProps.voiceover, VIDEO.fps)} />
			</Sequence>
		}
		previous={[
			{node: <StaedteCover thumbnail />, label: '34 STATT 73 STÄDTE'},
			{node: <XmasCover thumbnail />, label: 'WEIHNACHTSMÄRKTE'},
		]}
	/>
);
