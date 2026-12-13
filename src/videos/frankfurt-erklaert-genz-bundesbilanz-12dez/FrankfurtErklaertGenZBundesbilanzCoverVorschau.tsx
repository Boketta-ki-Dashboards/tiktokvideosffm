import React from 'react';
import {Sequence} from 'remotion';
import {BrandLogo} from '../../components/brand/BrandLogo';
import {CoverPreviewSheet} from '../../formats/frankfurt-erklaert/CoverPreview';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {BilanzCover} from '../frankfurt-erklaert-genz-behoerdenbilanz-12dez/scenes/Scenes';
import {RouteCover} from '../frankfurt-erklaert-genz-demoroute-12dez/scenes/Scenes';
import {VORSCHAU} from './content';
import {BUNDESBILANZ_EPISODE, erklaertBundesbilanzDefaultProps, FrankfurtErklaertGenZBundesbilanz} from './FrankfurtErklaertGenZBundesbilanz';
import {BundesCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Prüfbogen Titelbild „GEN Z REGELT – WIE VIELE KAMEN WIRKLICH?“ (Export …_COVER_VORSCHAU.png, nicht zur Veröffentlichung).
 * Profilbild = offizielles Logo (unverändert), Account = @frankfurtrednews (BRAND_NEWS); Vorgänger im Raster: #32 und #31.
 */
export const FrankfurtErklaertGenZBundesbilanzCoverVorschau: React.FC = () => (
	<CoverPreviewSheet
		title="Gen Z regelt: wie viele kamen wirklich?"
		caption={`${VORSCHAU} Leipzig, Hamburg, der Süden, Frankfurt – erwartet, gemeldet, offen … mehr`}
		cover={<BundesCover thumbnail />}
		avatar={(s) => <BrandLogo size={s} border={false} />}
		handle={handleWithAt('news')}
		videoFrame={
			<Sequence from={-15}>
				<FrankfurtErklaertGenZBundesbilanz {...erklaertBundesbilanzDefaultProps} timeline={erklaertTimeline(BUNDESBILANZ_EPISODE, erklaertBundesbilanzDefaultProps.voiceover, VIDEO.fps)} />
			</Sequence>
		}
		previous={[
			{node: <BilanzCover thumbnail />, label: 'WAS ERWARTEN DIE BEHÖRDEN?'},
			{node: <RouteCover thumbnail />, label: 'DIE DEMOROUTE STEHT'},
		]}
	/>
);
