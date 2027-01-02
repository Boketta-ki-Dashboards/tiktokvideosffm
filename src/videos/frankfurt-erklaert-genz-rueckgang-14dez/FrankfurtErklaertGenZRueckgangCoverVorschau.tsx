import React from 'react';
import {Sequence} from 'remotion';
import {BrandLogo} from '../../components/brand/BrandLogo';
import {CoverPreviewSheet} from '../../formats/frankfurt-erklaert/CoverPreview';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {BilanzCover} from '../frankfurt-erklaert-genz-behoerdenbilanz-12dez/scenes/Scenes';
import {BundesCover} from '../frankfurt-erklaert-genz-bundesbilanz-12dez/scenes/Scenes';
import {VORSCHAU} from './content';
import {erklaertRueckgangDefaultProps, FrankfurtErklaertGenZRueckgang, RUECKGANG_EPISODE} from './FrankfurtErklaertGenZRueckgang';
import {RueckgangCover} from './scenes/Scenes';

ensureFontsLoaded();

/**
 * Prüfbogen Titelbild „GEN Z REGELT: WARUM KOMMEN IMMER WENIGER?“ (Export …_COVER_VORSCHAU.png, nicht zur Veröffentlichung).
 * Profilbild = offizielles Logo (unverändert), Account = @frankfurtrednews (BRAND_NEWS); Vorgänger im Raster: #33 und #32.
 */
export const FrankfurtErklaertGenZRueckgangCoverVorschau: React.FC = () => (
	<CoverPreviewSheet
		title="Gen Z regelt: warum kommen immer weniger?"
		caption={`${VORSCHAU} Frankfurt, Leipzig, München – und mögliche Gründe … mehr`}
		cover={<RueckgangCover thumbnail />}
		avatar={(s) => <BrandLogo size={s} border={false} />}
		handle={handleWithAt('news')}
		videoFrame={
			<Sequence from={-15}>
				<FrankfurtErklaertGenZRueckgang {...erklaertRueckgangDefaultProps} timeline={erklaertTimeline(RUECKGANG_EPISODE, erklaertRueckgangDefaultProps.voiceover, VIDEO.fps)} />
			</Sequence>
		}
		previous={[
			{node: <BundesCover thumbnail />, label: 'SO LIEF DER PROTESTTAG'},
			{node: <BilanzCover thumbnail />, label: 'WAS ERWARTEN DIE BEHÖRDEN?'},
		]}
	/>
);
