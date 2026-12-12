import React from 'react';
import {Sequence} from 'remotion';
import {BrandLogo} from '../../components/brand/BrandLogo';
import {CoverPreviewSheet} from '../../formats/frankfurt-erklaert/CoverPreview';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {ExplosionCover} from '../frankfurt-erklaert-explosion-berger-strasse/scenes/Scenes';
import {KonferenzCover} from '../frankfurt-erklaert-genz-konferenz/scenes/Scenes';
import {erklaertFanzineDefaultProps, FANZINE_EPISODE, FrankfurtErklaertEintrachtFanzine} from './FrankfurtErklaertEintrachtFanzine';
import {FanzineCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Prüfbogen Titelbild „EINTRACHT-FANZINE VOR GERICHT?“ (Export …_COVER_VORSCHAU.png, nicht zur Veröffentlichung).
 * Profilbild = offizielles Logo (unverändert), Account = @frankfurtrednews (BRAND_NEWS); Vorgänger im Raster: #26 und #25.
 */
export const FrankfurtErklaertEintrachtFanzineCoverVorschau: React.FC = () => (
	<CoverPreviewSheet
		title="Eintracht-Fanzine vor Gericht?"
		caption="EINTRACHT-FANZINE VOR GERICHT? – ANKLAGE WEGEN TEXT VON 2023 … mehr"
		cover={<FanzineCover thumbnail />}
		avatar={(s) => <BrandLogo size={s} border={false} />}
		handle={handleWithAt('news')}
		videoFrame={
			<Sequence from={-15}>
				<FrankfurtErklaertEintrachtFanzine {...erklaertFanzineDefaultProps} timeline={erklaertTimeline(FANZINE_EPISODE, erklaertFanzineDefaultProps.voiceover, VIDEO.fps)} />
			</Sequence>
		}
		previous={[
			{node: <KonferenzCover thumbnail />, label: 'GEN Z KONFERENZ'},
			{node: <ExplosionCover thumbnail />, label: 'EXPLOSION BERGER STR.'},
		]}
	/>
);
