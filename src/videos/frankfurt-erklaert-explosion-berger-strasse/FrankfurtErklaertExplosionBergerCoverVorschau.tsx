import React from 'react';
import {Sequence} from 'remotion';
import {BrandLogo} from '../../components/brand/BrandLogo';
import {CoverPreviewSheet} from '../../formats/frankfurt-erklaert/CoverPreview';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {AchtCover} from '../frankfurt-erklaert-acht-polizisten-anklage/scenes/Scenes';
import {SilvesterCover} from '../frankfurt-erklaert-silvester-2026/scenes/Scenes';
import {EXPLOSION_EPISODE, erklaertExplosionDefaultProps, FrankfurtErklaertExplosionBerger} from './FrankfurtErklaertExplosionBerger';
import {ExplosionCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Prüfbogen Titelbild „SCHON WIEDER EINE EXPLOSION!“ (Export …_COVER_VORSCHAU.png, nicht zur Veröffentlichung).
 * Profilbild = offizielles Logo (unverändert), Account = @frankfurtrednews (BRAND_NEWS); Vorgänger im Raster: #24 und #23.
 */
export const FrankfurtErklaertExplosionBergerCoverVorschau: React.FC = () => (
	<CoverPreviewSheet
		title="Erneute Explosion Berger Straße"
		caption="SCHON WIEDER EINE EXPLOSION – GEWALT AUF BESTELLUNG? … mehr"
		cover={<ExplosionCover thumbnail />}
		avatar={(s) => <BrandLogo size={s} border={false} />}
		handle={handleWithAt('news')}
		videoFrame={
			<Sequence from={-15}>
				<FrankfurtErklaertExplosionBerger {...erklaertExplosionDefaultProps} timeline={erklaertTimeline(EXPLOSION_EPISODE, erklaertExplosionDefaultProps.voiceover, VIDEO.fps)} />
			</Sequence>
		}
		previous={[
			{node: <AchtCover thumbnail />, label: '8 POLIZISTEN ANGEKLAGT'},
			{node: <SilvesterCover thumbnail />, label: 'SILVESTER'},
		]}
	/>
);
