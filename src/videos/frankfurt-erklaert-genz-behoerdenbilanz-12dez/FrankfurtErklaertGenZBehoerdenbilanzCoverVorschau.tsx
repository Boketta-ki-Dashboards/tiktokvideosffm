import React from 'react';
import {Sequence} from 'remotion';
import {BrandLogo} from '../../components/brand/BrandLogo';
import {CoverPreviewSheet} from '../../formats/frankfurt-erklaert/CoverPreview';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {ZeilCover} from '../frankfurt-erklaert-abschiebung-zeil/scenes/Scenes';
import {RouteCover} from '../frankfurt-erklaert-genz-demoroute-12dez/scenes/Scenes';
import {VORSCHAU} from './content';
import {BILANZ_EPISODE, erklaertBehoerdenbilanzDefaultProps, FrankfurtErklaertGenZBehoerdenbilanz} from './FrankfurtErklaertGenZBehoerdenbilanz';
import {BilanzCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Prüfbogen Titelbild „GEN Z: DIE BILANZ DER BEHÖRDEN“ (Export …_COVER_VORSCHAU.png, nicht zur Veröffentlichung).
 * Profilbild = offizielles Logo (unverändert), Account = @frankfurtrednews (BRAND_NEWS); Vorgänger im Raster: #31 und #30.
 */
export const FrankfurtErklaertGenZBehoerdenbilanzCoverVorschau: React.FC = () => (
	<CoverPreviewSheet
		title="Gen Z: die Bilanz der Behörden"
		caption={`${VORSCHAU} Was die Behörden erwartet hatten – und was bekannt wurde … mehr`}
		cover={<BilanzCover thumbnail />}
		avatar={(s) => <BrandLogo size={s} border={false} />}
		handle={handleWithAt('news')}
		videoFrame={
			<Sequence from={-15}>
				<FrankfurtErklaertGenZBehoerdenbilanz {...erklaertBehoerdenbilanzDefaultProps} timeline={erklaertTimeline(BILANZ_EPISODE, erklaertBehoerdenbilanzDefaultProps.voiceover, VIDEO.fps)} />
			</Sequence>
		}
		previous={[
			{node: <RouteCover thumbnail />, label: 'DIE DEMOROUTE STEHT'},
			{node: <ZeilCover thumbnail />, label: 'ERSTE ABSCHIEBUNG'},
		]}
	/>
);
