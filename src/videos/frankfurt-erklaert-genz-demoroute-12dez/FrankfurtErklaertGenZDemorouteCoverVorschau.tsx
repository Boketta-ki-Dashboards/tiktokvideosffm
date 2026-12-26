import React from 'react';
import {Sequence} from 'remotion';
import {BrandLogo} from '../../components/brand/BrandLogo';
import {CoverPreviewSheet} from '../../formats/frankfurt-erklaert/CoverPreview';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {ZeilCover} from '../frankfurt-erklaert-abschiebung-zeil/scenes/Scenes';
import {KlinikCover} from '../frankfurt-erklaert-alkohol-klinikfaelle/scenes/Scenes';
import {VORSCHAU} from './content';
import {DEMOROUTE_EPISODE, erklaertDemorouteDefaultProps, FrankfurtErklaertGenZDemoroute} from './FrankfurtErklaertGenZDemoroute';
import {RouteCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Prüfbogen Titelbild „DIE NEUE DEMOROUTE STEHT!“ (Export …_COVER_VORSCHAU.png, nicht zur Veröffentlichung).
 * Profilbild = offizielles Logo (unverändert), Account = @frankfurtrednews (BRAND_NEWS); Vorgänger im Raster: #30 und #29.
 */
export const FrankfurtErklaertGenZDemorouteCoverVorschau: React.FC = () => (
	<CoverPreviewSheet
		title="Die neue Demoroute steht!"
		caption={`${VORSCHAU} Alle Angaben laut Veranstaltungsleitung … mehr`}
		cover={<RouteCover thumbnail />}
		avatar={(s) => <BrandLogo size={s} border={false} />}
		handle={handleWithAt('news')}
		videoFrame={
			<Sequence from={-15}>
				<FrankfurtErklaertGenZDemoroute {...erklaertDemorouteDefaultProps} timeline={erklaertTimeline(DEMOROUTE_EPISODE, erklaertDemorouteDefaultProps.voiceover, VIDEO.fps)} />
			</Sequence>
		}
		previous={[
			{node: <ZeilCover thumbnail />, label: 'ERSTE ABSCHIEBUNG'},
			{node: <KlinikCover thumbnail />, label: 'ALKOHOL & KLINIKFÄLLE'},
		]}
	/>
);
