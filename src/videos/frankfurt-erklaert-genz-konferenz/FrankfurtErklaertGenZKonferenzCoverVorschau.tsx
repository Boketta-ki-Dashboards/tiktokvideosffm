import React from 'react';
import {Sequence} from 'remotion';
import {BrandLogo} from '../../components/brand/BrandLogo';
import {CoverPreviewSheet} from '../../formats/frankfurt-erklaert/CoverPreview';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {AchtCover} from '../frankfurt-erklaert-acht-polizisten-anklage/scenes/Scenes';
import {ExplosionCover} from '../frankfurt-erklaert-explosion-berger-strasse/scenes/Scenes';
import {erklaertKonferenzDefaultProps, FrankfurtErklaertGenZKonferenz, KONFERENZ_EPISODE} from './FrankfurtErklaertGenZKonferenz';
import {KonferenzCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Prüfbogen Titelbild „GEN Z TRIFFT SICH IN FRANKFURT!“ (Export …_COVER_VORSCHAU.png, nicht zur Veröffentlichung).
 * Profilbild = offizielles Logo (unverändert), Account = @frankfurtrednews (BRAND_NEWS); Vorgänger im Raster: #25 und #24.
 */
export const FrankfurtErklaertGenZKonferenzCoverVorschau: React.FC = () => (
	<CoverPreviewSheet
		title="Gen Z regelt: Bundesweite Konferenz"
		caption="GEN Z TRIFFT SICH IN FRANKFURT – BUNDESWEITE KONFERENZ … mehr"
		cover={<KonferenzCover thumbnail />}
		avatar={(s) => <BrandLogo size={s} border={false} />}
		handle={handleWithAt('news')}
		videoFrame={
			<Sequence from={-15}>
				<FrankfurtErklaertGenZKonferenz {...erklaertKonferenzDefaultProps} timeline={erklaertTimeline(KONFERENZ_EPISODE, erklaertKonferenzDefaultProps.voiceover, VIDEO.fps)} />
			</Sequence>
		}
		previous={[
			{node: <ExplosionCover thumbnail />, label: 'EXPLOSION BERGER STR.'},
			{node: <AchtCover thumbnail />, label: '8 POLIZISTEN ANGEKLAGT'},
		]}
	/>
);
