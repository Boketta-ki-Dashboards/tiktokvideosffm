import React from 'react';
import {Sequence} from 'remotion';
import {BrandLogo} from '../../components/brand/BrandLogo';
import {CoverPreviewSheet} from '../../formats/frankfurt-erklaert/CoverPreview';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {StaedteCover} from '../frankfurt-erklaert-34-statt-73/scenes/Scenes';
import {SilvesterCover} from '../frankfurt-erklaert-silvester-2026/scenes/Scenes';
import {ACHT_EPISODE, erklaertAchtDefaultProps, FrankfurtErklaertAchtPolizisten} from './FrankfurtErklaertAchtPolizisten';
import {AchtCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Prüfbogen Titelbild „8 POLIZISTEN ANGEKLAGT!“ (Export …_COVER_VORSCHAU.png, nicht zur Veröffentlichung).
 * Profilbild = offizielles Logo (unverändert), Account = @frankfurtrednews (BRAND_NEWS); Vorgänger im Raster: #23 und #22.
 */
export const FrankfurtErklaertAchtPolizistenCoverVorschau: React.FC = () => (
	<CoverPreviewSheet
		title="8 Polizisten angeklagt"
		caption="8 POLIZISTEN ANGEKLAGT – WAS WIRD IHNEN VORGEWORFEN? … mehr"
		cover={<AchtCover thumbnail />}
		avatar={(s) => <BrandLogo size={s} border={false} />}
		handle={handleWithAt('news')}
		videoFrame={
			<Sequence from={-15}>
				<FrankfurtErklaertAchtPolizisten {...erklaertAchtDefaultProps} timeline={erklaertTimeline(ACHT_EPISODE, erklaertAchtDefaultProps.voiceover, VIDEO.fps)} />
			</Sequence>
		}
		previous={[
			{node: <SilvesterCover thumbnail />, label: 'SILVESTER'},
			{node: <StaedteCover thumbnail />, label: '34 STATT 73 STÄDTE'},
		]}
	/>
);
