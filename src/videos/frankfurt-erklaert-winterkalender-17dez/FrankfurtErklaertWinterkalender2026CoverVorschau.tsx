import React from 'react';
import {Sequence} from 'remotion';
import {BrandLogo} from '../../components/brand/BrandLogo';
import {CoverPreviewSheet} from '../../formats/frankfurt-erklaert/CoverPreview';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {SchCover} from '../frankfurt-erklaert-20euro-schein-15dez/scenes/Frankfurt';
import {SilCover} from '../frankfurt-erklaert-genz-silvester-16dez/scenes/Scenes';
import {VORSCHAU} from './content';
import {erklaertWinterkalenderDefaultProps, FrankfurtErklaertWinterkalender2026, WINTER_EPISODE} from './FrankfurtErklaertWinterkalender2026';
import {WinterCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Prüfbogen Titelbild „FRANKFURT – 4 TIPPS BIS JAHRESENDE“ (Export …_COVER_VORSCHAU.png, nicht zur Veröffentlichung).
 * Profilbild = offizielles Logo (unverändert), Account = @frankfurtrednews (BRAND_NEWS); Vorgänger im Raster: #36 und #35.
 */
export const FrankfurtErklaertWinterkalender2026CoverVorschau: React.FC = () => (
	<CoverPreviewSheet
		title="Diese 4 Dinge solltest du 2026 noch in Frankfurt machen"
		caption={`${VORSCHAU} Weihnachtsmarkt, Stadtgeläute, DFF, Winterlichter … mehr`}
		cover={<WinterCover thumbnail />}
		avatar={(s) => <BrandLogo size={s} border={false} />}
		handle={handleWithAt('news')}
		videoFrame={
			<Sequence from={-15}>
				<FrankfurtErklaertWinterkalender2026 {...erklaertWinterkalenderDefaultProps} timeline={erklaertTimeline(WINTER_EPISODE, erklaertWinterkalenderDefaultProps.voiceover, VIDEO.fps)} />
			</Sequence>
		}
		previous={[
			{node: <SilCover thumbnail />, label: 'GEN Z AN SILVESTER?'},
			{node: <SchCover thumbnail />, label: 'NEUER 20-EURO-SCHEIN'},
		]}
	/>
);
