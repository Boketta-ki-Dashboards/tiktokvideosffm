import React from 'react';
import {Sequence} from 'remotion';
import {BrandLogo} from '../../components/brand/BrandLogo';
import {CoverPreviewSheet} from '../../formats/frankfurt-erklaert/CoverPreview';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {WowCover} from '../frankfurt-erklaert-city-of-wow-25dez/scenes/Scenes';
import {FondsCover} from '../frankfurt-erklaert-innenstadtfonds-26dez/scenes/Scenes';
import {TIKTOK_TITEL, VORSCHAU} from './content';
import {erklaertKraefteDefaultProps, FrankfurtErklaertGenZSilvesterUpdate30, SILV_EPISODE} from './FrankfurtErklaertGenZSilvesterUpdate30';
import {SilvesterCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Prüfbogen Titelbild „490 KRÄFTE FÜR SILVESTER“ (Export …_COVER_VORSCHAU.png, nicht zur Veröffentlichung).
 * Profilbild = offizielles Logo (unverändert), Account = @frankfurtrednews (BRAND_NEWS); Vorgänger im Raster: #45 und #44.
 */
export const FrankfurtErklaertGenZSilvesterUpdate30CoverVorschau: React.FC = () => (
	<CoverPreviewSheet
		title={TIKTOK_TITEL}
		caption={`${VORSCHAU} … mehr`}
		cover={<SilvesterCover />}
		avatar={(s) => <BrandLogo size={s} border={false} />}
		handle={handleWithAt('news')}
		videoFrame={
			<Sequence from={-15}>
				<FrankfurtErklaertGenZSilvesterUpdate30 {...erklaertKraefteDefaultProps} timeline={erklaertTimeline(SILV_EPISODE, erklaertKraefteDefaultProps.voiceover, VIDEO.fps)} />
			</Sequence>
		}
		previous={[
			{node: <FondsCover />, label: 'EIN KINO IN DER BRÜCKE?'},
			{node: <WowCover thumbnail />, label: '800 JAHRE'},
		]}
	/>
);
