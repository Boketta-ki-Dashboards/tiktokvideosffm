import React from 'react';
import {Sequence} from 'remotion';
import {BrandLogo} from '../../components/brand/BrandLogo';
import {CoverPreviewSheet} from '../../formats/frankfurt-erklaert/CoverPreview';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {SchCover} from '../frankfurt-erklaert-20euro-schein-15dez/scenes/Frankfurt';
import {RueckgangCover} from '../frankfurt-erklaert-genz-rueckgang-14dez/scenes/Scenes';
import {VORSCHAU} from './content';
import {erklaertGenZSilvesterDefaultProps, FrankfurtErklaertGenZSilvester2026, GENZ_SILVESTER_EPISODE} from './FrankfurtErklaertGenZSilvester2026';
import {SilCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Prüfbogen Titelbild „GEN Z REGELT AN SILVESTER?“ (Export …_COVER_VORSCHAU.png, nicht zur Veröffentlichung).
 * Profilbild = offizielles Logo (unverändert), Account = @frankfurtrednews (BRAND_NEWS); Vorgänger im Raster: #35 und #34.
 */
export const FrankfurtErklaertGenZSilvester2026CoverVorschau: React.FC = () => (
	<CoverPreviewSheet
		title="Gen Z regelt an Silvester? Das ist der aktuelle Stand"
		caption={`${VORSCHAU} Instagram, Aktionsseite, Feuerwerksverbot … mehr`}
		cover={<SilCover thumbnail />}
		avatar={(s) => <BrandLogo size={s} border={false} />}
		handle={handleWithAt('news')}
		videoFrame={
			<Sequence from={-15}>
				<FrankfurtErklaertGenZSilvester2026 {...erklaertGenZSilvesterDefaultProps} timeline={erklaertTimeline(GENZ_SILVESTER_EPISODE, erklaertGenZSilvesterDefaultProps.voiceover, VIDEO.fps)} />
			</Sequence>
		}
		previous={[
			{node: <SchCover thumbnail />, label: 'NEUER 20-EURO-SCHEIN'},
			{node: <RueckgangCover thumbnail />, label: 'WARUM KOMMEN WENIGER?'},
		]}
	/>
);
