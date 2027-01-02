import React from 'react';
import {Sequence} from 'remotion';
import {BrandLogo} from '../../components/brand/BrandLogo';
import {CoverPreviewSheet} from '../../formats/frankfurt-erklaert/CoverPreview';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {SilvesterCover as UpdateCover} from '../frankfurt-erklaert-genz-silvester-30dez/scenes/Scenes';
import {SilvesterCover as KraefteCover} from '../frankfurt-erklaert-silvester-kraefte-27dez/scenes/Scenes';
import {TIKTOK_TITEL, VORSCHAU} from './content';
import {erklaertBilanz27DefaultProps, FrankfurtErklaertSilvesterBilanz2027, BILANZ_EPISODE} from './FrankfurtErklaertSilvesterBilanz2027';
import {BilanzCover} from './scenes/Scenes';

ensureFontsLoaded();

/** Prüfbogen Titelbild (Export …_COVER_VORSCHAU.png, nicht zur Veröffentlichung); Vorgänger im Raster: #47 und #46. */
export const FrankfurtErklaertSilvesterBilanz2027CoverVorschau: React.FC = () => (
	<CoverPreviewSheet
		title={TIKTOK_TITEL}
		caption={`${VORSCHAU} … mehr`}
		cover={<BilanzCover />}
		avatar={(s) => <BrandLogo size={s} border={false} />}
		handle={handleWithAt('news')}
		videoFrame={
			<Sequence from={-15}>
				<FrankfurtErklaertSilvesterBilanz2027 {...erklaertBilanz27DefaultProps} timeline={erklaertTimeline(BILANZ_EPISODE, erklaertBilanz27DefaultProps.voiceover, VIDEO.fps)} />
			</Sequence>
		}
		previous={[
			{node: <UpdateCover />, label: 'GEN Z AN SILVESTER'},
			{node: <KraefteCover />, label: '490 KRÄFTE'},
		]}
	/>
);
