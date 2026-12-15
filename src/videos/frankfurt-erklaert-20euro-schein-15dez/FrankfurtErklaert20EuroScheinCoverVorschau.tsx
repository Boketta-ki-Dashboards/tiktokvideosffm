import React from 'react';
import {Sequence} from 'remotion';
import {BrandLogo} from '../../components/brand/BrandLogo';
import {CoverPreviewSheet} from '../../formats/frankfurt-erklaert/CoverPreview';
import {erklaertTimeline} from '../../formats/frankfurt-erklaert/ErklaertFrame';
import {handleWithAt} from '../../theme/brand';
import {ensureFontsLoaded} from '../../theme/fonts';
import {VIDEO} from '../../theme/tokens';
import {BundesCover} from '../frankfurt-erklaert-genz-bundesbilanz-12dez/scenes/Scenes';
import {RueckgangCover} from '../frankfurt-erklaert-genz-rueckgang-14dez/scenes/Scenes';
import {VORSCHAU} from './content';
import {erklaert20EuroDefaultProps, FrankfurtErklaert20EuroSchein, SCHEIN_EPISODE} from './FrankfurtErklaert20EuroSchein';
import {SchCover} from './scenes/Frankfurt';

ensureFontsLoaded();

/**
 * Prüfbogen Titelbild „FRANKFURT KOMMT AUF DEN NEUEN 20-EURO-SCHEIN!“ (Export …_COVER_VORSCHAU.png, nicht zur Veröffentlichung).
 * Profilbild = offizielles Logo (unverändert), Account = @frankfurtrednews (BRAND_NEWS); Vorgänger im Raster: #34 und #33.
 */
export const FrankfurtErklaert20EuroScheinCoverVorschau: React.FC = () => (
	<CoverPreviewSheet
		title="Frankfurt kommt auf den neuen 20-Euro-Schein!"
		caption={`${VORSCHAU} EZB-Hochhaus, Bienenfresser, Entwurf H … mehr`}
		cover={<SchCover thumbnail />}
		avatar={(s) => <BrandLogo size={s} border={false} />}
		handle={handleWithAt('news')}
		videoFrame={
			<Sequence from={-15}>
				<FrankfurtErklaert20EuroSchein {...erklaert20EuroDefaultProps} timeline={erklaertTimeline(SCHEIN_EPISODE, erklaert20EuroDefaultProps.voiceover, VIDEO.fps)} />
			</Sequence>
		}
		previous={[
			{node: <RueckgangCover thumbnail />, label: 'WARUM KOMMEN WENIGER?'},
			{node: <BundesCover thumbnail />, label: 'SO LIEF DER PROTESTTAG'},
		]}
	/>
);
