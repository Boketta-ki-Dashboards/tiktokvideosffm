import React from 'react';
import {Sequence} from 'remotion';
import {BrandLogo} from '../../components/brand/BrandLogo';
import {CoverPreviewSheet} from '../../formats/frankfurt-erklaert/CoverPreview';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {FanzineCover} from '../frankfurt-erklaert-eintracht-fanzine/scenes/Scenes';
import {KonferenzCover} from '../frankfurt-erklaert-genz-konferenz/scenes/Scenes';
import {erklaertJugendDefaultProps, FrankfurtErklaertMosydJugend, JUGEND_EPISODE} from './FrankfurtErklaertMosydJugend';
import {JugendCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Prüfbogen Titelbild „FRANKFURTS JUGEND / 2002 VS. 2026“ (Export …_COVER_VORSCHAU.png, nicht zur Veröffentlichung).
 * Profilbild = offizielles Logo (unverändert), Account = @frankfurtrednews (BRAND_NEWS); Vorgänger im Raster: #27 und #26.
 */
export const FrankfurtErklaertMosydJugendCoverVorschau: React.FC = () => (
	<CoverPreviewSheet
		title="Frankfurts Jugend 2002 vs. 2026"
		caption="FRANKFURTS JUGEND 2002 VS. 2026 – WIE SICH EINE GENERATION VERÄNDERT … mehr"
		cover={<JugendCover thumbnail />}
		avatar={(s) => <BrandLogo size={s} border={false} />}
		handle={handleWithAt('news')}
		videoFrame={
			<Sequence from={-15}>
				<FrankfurtErklaertMosydJugend {...erklaertJugendDefaultProps} timeline={erklaertTimeline(JUGEND_EPISODE, erklaertJugendDefaultProps.voiceover, VIDEO.fps)} />
			</Sequence>
		}
		previous={[
			{node: <FanzineCover thumbnail />, label: 'EINTRACHT-FANZINE'},
			{node: <KonferenzCover thumbnail />, label: 'GEN Z KONFERENZ'},
		]}
	/>
);
