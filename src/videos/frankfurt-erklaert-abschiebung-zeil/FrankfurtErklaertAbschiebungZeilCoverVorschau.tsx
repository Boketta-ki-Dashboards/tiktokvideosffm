import React from 'react';
import {Sequence} from 'remotion';
import {BrandLogo} from '../../components/brand/BrandLogo';
import {CoverPreviewSheet} from '../../formats/frankfurt-erklaert/CoverPreview';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {KlinikCover} from '../frankfurt-erklaert-alkohol-klinikfaelle/scenes/Scenes';
import {JugendCover} from '../frankfurt-erklaert-mosyd-jugend/scenes/Scenes';
import {VORSCHAU} from './content';
import {erklaertZeilDefaultProps, FrankfurtErklaertAbschiebungZeil, ZEIL_EPISODE} from './FrankfurtErklaertAbschiebungZeil';
import {ZeilCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Prüfbogen Titelbild „ABGESCHOBEN / WAS WIRD AUS DEM STRAFVERFAHREN?“ (Export …_COVER_VORSCHAU.png, nicht zur Veröffentlichung).
 * Profilbild = offizielles Logo (unverändert), Account = @frankfurtrednews (BRAND_NEWS); Vorgänger im Raster: #29 und #28.
 */
export const FrankfurtErklaertAbschiebungZeilCoverVorschau: React.FC = () => (
	<CoverPreviewSheet
		title="Abgeschoben – was wird aus dem Strafverfahren?"
		caption={`${VORSCHAU} Neuer Stand vom 9. Dezember … mehr`}
		cover={<ZeilCover thumbnail />}
		avatar={(s) => <BrandLogo size={s} border={false} />}
		handle={handleWithAt('news')}
		videoFrame={
			<Sequence from={-15}>
				<FrankfurtErklaertAbschiebungZeil {...erklaertZeilDefaultProps} timeline={erklaertTimeline(ZEIL_EPISODE, erklaertZeilDefaultProps.voiceover, VIDEO.fps)} />
			</Sequence>
		}
		previous={[
			{node: <KlinikCover thumbnail />, label: 'ALKOHOL & KLINIKFÄLLE'},
			{node: <JugendCover thumbnail />, label: 'FRANKFURTS JUGEND'},
		]}
	/>
);
