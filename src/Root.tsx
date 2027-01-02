import React from 'react';
import {Composition, Folder, Still} from 'remotion';
import {VIDEO} from './theme/tokens';
import {
	AudioDemoLegacy,
	AudioDemoV1,
	audioDemoDefaultProps,
	audioDemoSchema,
	calculateAudioDemoLegacyMetadata,
	calculateAudioDemoV1Metadata,
} from './videos/audio-demo/AudioDemo';
import {ComponentShowcase, SHOWCASE_DURATION} from './showcase/ComponentShowcase';
import {TEIL_1, TEIL_2} from './showcase/world/camera-test.ts';
import {FrankfurtWorldCameraTest} from './showcase/world/FrankfurtWorldCameraTest';
import {FrankfurtWorldShowcase} from './showcase/world/FrankfurtWorldShowcase';
import {LICHT_SIZE, SKYLINE_SIZE, UFER_SIZE, VORHER_NACHHER_SIZE, WAHR_SIZE, WorldBeforeAfter, WorldLandmarks, WorldLighting, WorldMainufer, WorldSkyline} from './showcase/world/FrankfurtWorldVergleich';
import {SHOWCASE_FRAMES} from './showcase/world/plan.ts';
import {VORLAGE_FRAMES, WeltVorlage} from './showcase/world/WeltVorlage';
import {
	calculateFrankfurtMetadata,
	FrankfurtHeadlines,
	frankfurtDefaultProps,
	frankfurtSchema,
} from './videos/frankfurt-2026-10-31/FrankfurtHeadlines';
import {FrankfurtCover} from './videos/frankfurt-2026-10-31/FrankfurtCover';
import {
	calculateShopsMetadata,
	FrankfurtShops,
	shopsDefaultProps,
	shopsSchema,
} from './videos/frankfurt-2026-10-31-geschaefte/FrankfurtShops';
import {FrankfurtShopsCover} from './videos/frankfurt-2026-10-31-geschaefte/FrankfurtShopsCover';
import {
	calculateNextDemoMetadata,
	FrankfurtNextDemo,
	nextDemoDefaultProps,
	nextDemoSchema,
} from './videos/frankfurt-2026-11-04-naechste-demo/FrankfurtNextDemo';
import {FrankfurtNextDemoCover} from './videos/frankfurt-2026-11-04-naechste-demo/FrankfurtNextDemoCover';
import {
	calculateWorldwideMetadata,
	FrankfurtWorldwide,
	worldwideDefaultProps,
	worldwideSchema,
} from './videos/frankfurt-2026-10-31-international/FrankfurtWorldwide';
import {FrankfurtWorldwideCover} from './videos/frankfurt-2026-10-31-international/FrankfurtWorldwideCover';
import {
	calculateNov20Metadata,
	FrankfurtNov20Forecast,
	nov20DefaultProps,
	nov20Schema,
} from './videos/frankfurt-2026-11-20-ausblick/FrankfurtNov20Forecast';
import {FrankfurtNov20Cover} from './videos/frankfurt-2026-11-20-ausblick/FrankfurtNov20Cover';
import {FrankfurtNov20ForecastPremium} from './videos/frankfurt-2026-11-20-ausblick/FrankfurtNov20ForecastPremium';
import {FrankfurtNov20PremiumCover} from './videos/frankfurt-2026-11-20-ausblick/FrankfurtNov20PremiumCover';
import {
	calculatePoliceRightsMetadata,
	FrankfurtPoliceRights,
	policeRightsDefaultProps,
	policeRightsSchema,
} from './videos/frankfurt-2026-11-polizeikontrollen/FrankfurtPoliceRights';
import {FrankfurtPoliceRightsCover} from './videos/frankfurt-2026-11-polizeikontrollen/FrankfurtPoliceRightsCover';
import {
	calculateErklaertDemoFilmenMetadata,
	erklaertDemoFilmenDefaultProps,
	erklaertDemoFilmenSchema,
	FrankfurtErklaertDemoFilmen,
} from './videos/frankfurt-erklaert-01-demo-filmen/FrankfurtErklaertDemoFilmen';
import {FrankfurtErklaertDemoFilmenCover} from './videos/frankfurt-erklaert-01-demo-filmen/FrankfurtErklaertDemoFilmenCover';
import {
	calculateErklaert76Metadata,
	erklaert76DefaultProps,
	erklaert76Schema,
	FrankfurtErklaert76Fragen,
} from './videos/frankfurt-erklaert-76-fragen-landtag/FrankfurtErklaert76Fragen';
import {FrankfurtErklaert76FragenCover} from './videos/frankfurt-erklaert-76-fragen-landtag/FrankfurtErklaert76FragenCover';
import {
	calculateErklaert76Teil2Metadata,
	erklaert76Teil2DefaultProps,
	erklaert76Teil2Schema,
	FrankfurtErklaert76FragenTeil2,
} from './videos/frankfurt-erklaert-76-fragen-teil2/FrankfurtErklaert76FragenTeil2';
import {FrankfurtErklaert76FragenTeil2Cover} from './videos/frankfurt-erklaert-76-fragen-teil2/FrankfurtErklaert76FragenTeil2Cover';
import {
	calculateErklaert76Teil3Metadata,
	erklaert76Teil3DefaultProps,
	erklaert76Teil3Schema,
	FrankfurtErklaert76FragenTeil3,
} from './videos/frankfurt-erklaert-76-fragen-teil3/FrankfurtErklaert76FragenTeil3';
import {FrankfurtErklaert76FragenTeil3Cover} from './videos/frankfurt-erklaert-76-fragen-teil3/FrankfurtErklaert76FragenTeil3Cover';
import {FrankfurtErklaert76FragenTeil3CoverVorschau} from './videos/frankfurt-erklaert-76-fragen-teil3/FrankfurtErklaert76FragenTeil3CoverVorschau';
import {COVER_PREVIEW_SIZE} from './formats/frankfurt-erklaert/CoverPreview';
import {
	calculateErklaert76Teil4Metadata,
	erklaert76Teil4DefaultProps,
	erklaert76Teil4Schema,
	FrankfurtErklaert76FragenTeil4,
} from './videos/frankfurt-erklaert-76-fragen-teil4/FrankfurtErklaert76FragenTeil4';
import {FrankfurtErklaert76FragenTeil4Cover} from './videos/frankfurt-erklaert-76-fragen-teil4/FrankfurtErklaert76FragenTeil4Cover';
import {FrankfurtErklaert76FragenTeil4CoverVorschau} from './videos/frankfurt-erklaert-76-fragen-teil4/FrankfurtErklaert76FragenTeil4CoverVorschau';
import {
	calculateErklaert14NovemberMetadata,
	erklaert14NovemberDefaultProps,
	erklaert14NovemberSchema,
	FrankfurtErklaert14November,
} from './videos/frankfurt-erklaert-14-november-2026/FrankfurtErklaert14November';
import {FrankfurtErklaert14NovemberCover} from './videos/frankfurt-erklaert-14-november-2026/FrankfurtErklaert14NovemberCover';
import {FrankfurtErklaert14NovemberCoverVorschau} from './videos/frankfurt-erklaert-14-november-2026/FrankfurtErklaert14NovemberCoverVorschau';
import {
	calculateErklaertGenZPhase2Metadata,
	erklaertGenZPhase2DefaultProps,
	erklaertGenZPhase2Schema,
	FrankfurtErklaertGenZPhase2,
} from './videos/frankfurt-erklaert-genz-phase2-2026-11-14/FrankfurtErklaertGenZPhase2';
import {FrankfurtErklaertGenZPhase2Cover} from './videos/frankfurt-erklaert-genz-phase2-2026-11-14/FrankfurtErklaertGenZPhase2Cover';
import {FrankfurtErklaertGenZPhase2CoverVorschau} from './videos/frankfurt-erklaert-genz-phase2-2026-11-14/FrankfurtErklaertGenZPhase2CoverVorschau';
import {
	calculateErklaert13DemonstrantenMetadata,
	erklaert13DemonstrantenDefaultProps,
	erklaert13DemonstrantenSchema,
	FrankfurtErklaert13Demonstranten,
} from './videos/frankfurt-erklaert-13-demonstranten-2026-11-14/FrankfurtErklaert13Demonstranten';
import {FrankfurtErklaert13DemonstrantenCover} from './videos/frankfurt-erklaert-13-demonstranten-2026-11-14/FrankfurtErklaert13DemonstrantenCover';
import {FrankfurtErklaert13DemonstrantenCoverVorschau} from './videos/frankfurt-erklaert-13-demonstranten-2026-11-14/FrankfurtErklaert13DemonstrantenCoverVorschau';
import {
	calculateErklaert20NovemberMetadata,
	erklaert20NovemberDefaultProps,
	erklaert20NovemberSchema,
	FrankfurtErklaert20NovemberDreiProteste,
} from './videos/frankfurt-erklaert-20nov-drei-proteste/FrankfurtErklaert20NovemberDreiProteste';
import {FrankfurtErklaert20NovemberDreiProtesteCover} from './videos/frankfurt-erklaert-20nov-drei-proteste/FrankfurtErklaert20NovemberDreiProtesteCover';
import {FrankfurtErklaert20NovemberDreiProtesteCoverVorschau} from './videos/frankfurt-erklaert-20nov-drei-proteste/FrankfurtErklaert20NovemberDreiProtesteCoverVorschau';
import {FrankfurtErklaert20NovemberDreiProtesteOverlayCheck} from './videos/frankfurt-erklaert-20nov-drei-proteste/FrankfurtErklaert20NovemberDreiProtesteOverlayCheck';
import {
	calculateErklaertDemoUpdateMetadata,
	erklaertDemoUpdateDefaultProps,
	erklaertDemoUpdateSchema,
	FrankfurtErklaert20NovemberDemoUpdate,
} from './videos/frankfurt-erklaert-20nov-demo-update/FrankfurtErklaert20NovemberDemoUpdate';
import {FrankfurtErklaert20NovemberDemoUpdateCover} from './videos/frankfurt-erklaert-20nov-demo-update/FrankfurtErklaert20NovemberDemoUpdateCover';
import {FrankfurtErklaert20NovemberDemoUpdateCoverVorschau} from './videos/frankfurt-erklaert-20nov-demo-update/FrankfurtErklaert20NovemberDemoUpdateCoverVorschau';
import {FrankfurtErklaert20NovemberDemoUpdateOverlayCheck} from './videos/frankfurt-erklaert-20nov-demo-update/FrankfurtErklaert20NovemberDemoUpdateOverlayCheck';
import {
	calculateErklaertOepnvMetadata,
	erklaertOepnvDefaultProps,
	erklaertOepnvSchema,
	FrankfurtErklaert20NovemberOepnv,
} from './videos/frankfurt-erklaert-20nov-oepnv/FrankfurtErklaert20NovemberOepnv';
import {FrankfurtErklaert20NovemberOepnvCover} from './videos/frankfurt-erklaert-20nov-oepnv/FrankfurtErklaert20NovemberOepnvCover';
import {FrankfurtErklaert20NovemberOepnvCoverVorschau} from './videos/frankfurt-erklaert-20nov-oepnv/FrankfurtErklaert20NovemberOepnvCoverVorschau';
import {FrankfurtErklaert20NovemberOepnvOverlayCheck} from './videos/frankfurt-erklaert-20nov-oepnv/FrankfurtErklaert20NovemberOepnvOverlayCheck';
import {
	calculateErklaertKontrollenMetadata,
	erklaertKontrollenDefaultProps,
	erklaertKontrollenSchema,
	FrankfurtErklaert2150Kontrollen,
} from './videos/frankfurt-erklaert-2150-kontrollen/FrankfurtErklaert2150Kontrollen';
import {FrankfurtErklaert2150KontrollenCover} from './videos/frankfurt-erklaert-2150-kontrollen/FrankfurtErklaert2150KontrollenCover';
import {FrankfurtErklaert2150KontrollenCoverVorschau} from './videos/frankfurt-erklaert-2150-kontrollen/FrankfurtErklaert2150KontrollenCoverVorschau';
import {
	FrankfurtErklaert2150KontrollenOverlayCheck,
	FrankfurtErklaert2150KontrollenSourceCheck,
} from './videos/frankfurt-erklaert-2150-kontrollen/FrankfurtErklaert2150KontrollenOverlayCheck';
import {
	calculateErklaertBundesweitMetadata,
	erklaertBundesweitDefaultProps,
	erklaertBundesweitSchema,
	FrankfurtErklaert20NovemberBundesweit,
} from './videos/frankfurt-erklaert-20nov-bundesweit/FrankfurtErklaert20NovemberBundesweit';
import {FrankfurtErklaert20NovemberBundesweitCover} from './videos/frankfurt-erklaert-20nov-bundesweit/FrankfurtErklaert20NovemberBundesweitCover';
import {FrankfurtErklaert20NovemberBundesweitCoverVorschau} from './videos/frankfurt-erklaert-20nov-bundesweit/FrankfurtErklaert20NovemberBundesweitCoverVorschau';
import {
	FrankfurtErklaert20NovemberBundesweitOverlayCheck,
	FrankfurtErklaert20NovemberBundesweitSourceCheck,
	SOURCE_CHECK_SIZE,
} from './videos/frankfurt-erklaert-20nov-bundesweit/FrankfurtErklaert20NovemberBundesweitOverlayCheck';
import {
	calculateErklaertVorbilanzMetadata,
	erklaertVorbilanzDefaultProps,
	erklaertVorbilanzSchema,
	FrankfurtErklaert20NovemberVorbilanz,
} from './videos/frankfurt-erklaert-20nov-vorbilanz/FrankfurtErklaert20NovemberVorbilanz';
import {FrankfurtErklaert20NovemberVorbilanzCover} from './videos/frankfurt-erklaert-20nov-vorbilanz/FrankfurtErklaert20NovemberVorbilanzCover';
import {FrankfurtErklaert20NovemberVorbilanzCoverVorschau} from './videos/frankfurt-erklaert-20nov-vorbilanz/FrankfurtErklaert20NovemberVorbilanzCoverVorschau';
import {
	FrankfurtErklaert20NovemberVorbilanzOverlayCheck,
	FrankfurtErklaert20NovemberVorbilanzSourceCheck,
} from './videos/frankfurt-erklaert-20nov-vorbilanz/FrankfurtErklaert20NovemberVorbilanzOverlayCheck';
import {
	calculateErklaertStaedteMetadata,
	erklaertStaedteDefaultProps,
	erklaertStaedteSchema,
	FrankfurtErklaert20NovemberStaedte,
} from './videos/frankfurt-erklaert-20nov-staedte/FrankfurtErklaert20NovemberStaedte';
import {FrankfurtErklaert20NovemberStaedteCover} from './videos/frankfurt-erklaert-20nov-staedte/FrankfurtErklaert20NovemberStaedteCover';
import {FrankfurtErklaert20NovemberStaedteCoverVorschau} from './videos/frankfurt-erklaert-20nov-staedte/FrankfurtErklaert20NovemberStaedteCoverVorschau';
import {
	FrankfurtErklaert20NovemberStaedteOverlayCheck,
	FrankfurtErklaert20NovemberStaedteSourceCheck,
} from './videos/frankfurt-erklaert-20nov-staedte/FrankfurtErklaert20NovemberStaedteOverlayCheck';
import {
	calculateErklaertAusblickMetadata,
	erklaertAusblickDefaultProps,
	erklaertAusblickSchema,
	FrankfurtErklaert12DezemberAusblick,
} from './videos/frankfurt-erklaert-12dez-ausblick/FrankfurtErklaert12DezemberAusblick';
import {FrankfurtErklaert12DezemberAusblickCover} from './videos/frankfurt-erklaert-12dez-ausblick/FrankfurtErklaert12DezemberAusblickCover';
import {FrankfurtErklaert12DezemberAusblickCoverVorschau} from './videos/frankfurt-erklaert-12dez-ausblick/FrankfurtErklaert12DezemberAusblickCoverVorschau';
import {
	FrankfurtErklaert12DezemberAusblickOverlayCheck,
	FrankfurtErklaert12DezemberAusblickSourceCheck,
} from './videos/frankfurt-erklaert-12dez-ausblick/FrankfurtErklaert12DezemberAusblickOverlayCheck';
import {
	calculateErklaertCondorMetadata,
	erklaertCondorDefaultProps,
	erklaertCondorSchema,
	FrankfurtErklaertCondorFluege,
} from './videos/frankfurt-erklaert-condor-fluege/FrankfurtErklaertCondorFluege';
import {FrankfurtErklaertCondorFluegeCover} from './videos/frankfurt-erklaert-condor-fluege/FrankfurtErklaertCondorFluegeCover';
import {FrankfurtErklaertCondorFluegeCoverVorschau} from './videos/frankfurt-erklaert-condor-fluege/FrankfurtErklaertCondorFluegeCoverVorschau';
import {
	FrankfurtErklaertCondorFluegeOverlayCheck,
	FrankfurtErklaertCondorFluegeSourceCheck,
} from './videos/frankfurt-erklaert-condor-fluege/FrankfurtErklaertCondorFluegeOverlayCheck';
import {
	calculateErklaertPlanungMetadata,
	erklaertPlanungDefaultProps,
	erklaertPlanungSchema,
	FrankfurtErklaertGenZPlanungstreffen,
} from './videos/frankfurt-erklaert-genz-planungstreffen/FrankfurtErklaertGenZPlanungstreffen';
import {FrankfurtErklaertGenZPlanungstreffenCover} from './videos/frankfurt-erklaert-genz-planungstreffen/FrankfurtErklaertGenZPlanungstreffenCover';
import {FrankfurtErklaertGenZPlanungstreffenCoverVorschau} from './videos/frankfurt-erklaert-genz-planungstreffen/FrankfurtErklaertGenZPlanungstreffenCoverVorschau';
import {
	FrankfurtErklaertGenZPlanungstreffenOverlayCheck,
	FrankfurtErklaertGenZPlanungstreffenSourceCheck,
} from './videos/frankfurt-erklaert-genz-planungstreffen/FrankfurtErklaertGenZPlanungstreffenOverlayCheck';
import {
	calculateErklaertGratisMetadata,
	erklaertGratisDefaultProps,
	erklaertGratisSchema,
	FrankfurtErklaertGratisNahverkehr,
} from './videos/frankfurt-erklaert-gratis-nahverkehr/FrankfurtErklaertGratisNahverkehr';
import {FrankfurtErklaertGratisNahverkehrCover} from './videos/frankfurt-erklaert-gratis-nahverkehr/FrankfurtErklaertGratisNahverkehrCover';
import {FrankfurtErklaertGratisNahverkehrCoverVorschau} from './videos/frankfurt-erklaert-gratis-nahverkehr/FrankfurtErklaertGratisNahverkehrCoverVorschau';
import {
	FrankfurtErklaertGratisNahverkehrOverlayCheck,
	FrankfurtErklaertGratisNahverkehrSourceCheck,
} from './videos/frankfurt-erklaert-gratis-nahverkehr/FrankfurtErklaertGratisNahverkehrOverlayCheck';
import {
	calculateErklaertWocheMetadata,
	erklaertWocheDefaultProps,
	erklaertWocheSchema,
	FrankfurtErklaertEineWocheDanach,
} from './videos/frankfurt-erklaert-eine-woche-danach/FrankfurtErklaertEineWocheDanach';
import {FrankfurtErklaertEineWocheDanachCover} from './videos/frankfurt-erklaert-eine-woche-danach/FrankfurtErklaertEineWocheDanachCover';
import {FrankfurtErklaertEineWocheDanachCoverVorschau} from './videos/frankfurt-erklaert-eine-woche-danach/FrankfurtErklaertEineWocheDanachCoverVorschau';
import {
	FrankfurtErklaertEineWocheDanachInfografik,
	FrankfurtErklaertEineWocheDanachOverlayCheck,
	FrankfurtErklaertEineWocheDanachSourceCheck,
} from './videos/frankfurt-erklaert-eine-woche-danach/FrankfurtErklaertEineWocheDanachOverlayCheck';
import {
	calculateErklaertXmasMetadata,
	erklaertXmasDefaultProps,
	erklaertXmasSchema,
	FrankfurtErklaertWeihnachtsmaerkte,
} from './videos/frankfurt-erklaert-weihnachtsmaerkte/FrankfurtErklaertWeihnachtsmaerkte';
import {FrankfurtErklaertWeihnachtsmaerkteCover} from './videos/frankfurt-erklaert-weihnachtsmaerkte/FrankfurtErklaertWeihnachtsmaerkteCover';
import {FrankfurtErklaertWeihnachtsmaerkteCoverVorschau} from './videos/frankfurt-erklaert-weihnachtsmaerkte/FrankfurtErklaertWeihnachtsmaerkteCoverVorschau';
import {
	FrankfurtErklaertWeihnachtsmaerkteOverlayCheck,
	FrankfurtErklaertWeihnachtsmaerkteSourceCheck,
	FrankfurtErklaertWeihnachtsmaerkteSzenenbilder,
	SZENENBILDER as XMAS_SZENENBILDER,
} from './videos/frankfurt-erklaert-weihnachtsmaerkte/FrankfurtErklaertWeihnachtsmaerkteOverlayCheck';
import {
	calculateErklaert34Metadata,
	erklaert34DefaultProps,
	erklaert34Schema,
	FrankfurtErklaert34Staedte,
} from './videos/frankfurt-erklaert-34-statt-73/FrankfurtErklaert34Staedte';
import {FrankfurtErklaert34StaedteCover} from './videos/frankfurt-erklaert-34-statt-73/FrankfurtErklaert34StaedteCover';
import {FrankfurtErklaert34StaedteCoverVorschau} from './videos/frankfurt-erklaert-34-statt-73/FrankfurtErklaert34StaedteCoverVorschau';
import {
	FrankfurtErklaert34StaedteOverlayCheck,
	FrankfurtErklaert34StaedteSourceCheck,
	FrankfurtErklaert34StaedteSzenenbilder,
	SZENENBILDER as STAEDTE_SZENENBILDER,
} from './videos/frankfurt-erklaert-34-statt-73/FrankfurtErklaert34StaedteOverlayCheck';
import {
	calculateErklaertSilvesterMetadata,
	erklaertSilvesterDefaultProps,
	erklaertSilvesterSchema,
	FrankfurtErklaertSilvester,
} from './videos/frankfurt-erklaert-silvester-2026/FrankfurtErklaertSilvester';
import {FrankfurtErklaertSilvesterCover} from './videos/frankfurt-erklaert-silvester-2026/FrankfurtErklaertSilvesterCover';
import {FrankfurtErklaertSilvesterCoverVorschau} from './videos/frankfurt-erklaert-silvester-2026/FrankfurtErklaertSilvesterCoverVorschau';
import {
	FrankfurtErklaertSilvesterOverlayCheck,
	FrankfurtErklaertSilvesterSourceCheck,
	FrankfurtErklaertSilvesterSzenenbilder,
	SZENENBILDER as SILVESTER_SZENENBILDER,
} from './videos/frankfurt-erklaert-silvester-2026/FrankfurtErklaertSilvesterOverlayCheck';
import {
	calculateErklaertAchtMetadata,
	erklaertAchtDefaultProps,
	erklaertAchtSchema,
	FrankfurtErklaertAchtPolizisten,
} from './videos/frankfurt-erklaert-acht-polizisten-anklage/FrankfurtErklaertAchtPolizisten';
import {FrankfurtErklaertAchtPolizistenCover} from './videos/frankfurt-erklaert-acht-polizisten-anklage/FrankfurtErklaertAchtPolizistenCover';
import {FrankfurtErklaertAchtPolizistenCoverVorschau} from './videos/frankfurt-erklaert-acht-polizisten-anklage/FrankfurtErklaertAchtPolizistenCoverVorschau';
import {
	FrankfurtErklaertAchtPolizistenOverlayCheck,
	FrankfurtErklaertAchtPolizistenSourceCheck,
	FrankfurtErklaertAchtPolizistenSzenenbilder,
	SZENENBILDER as ACHT_SZENENBILDER,
} from './videos/frankfurt-erklaert-acht-polizisten-anklage/FrankfurtErklaertAchtPolizistenOverlayCheck';
import {
	calculateErklaertExplosionMetadata,
	erklaertExplosionDefaultProps,
	erklaertExplosionSchema,
	FrankfurtErklaertExplosionBerger,
} from './videos/frankfurt-erklaert-explosion-berger-strasse/FrankfurtErklaertExplosionBerger';
import {FrankfurtErklaertExplosionBergerCover} from './videos/frankfurt-erklaert-explosion-berger-strasse/FrankfurtErklaertExplosionBergerCover';
import {FrankfurtErklaertExplosionBergerCoverVorschau} from './videos/frankfurt-erklaert-explosion-berger-strasse/FrankfurtErklaertExplosionBergerCoverVorschau';
import {
	FrankfurtErklaertExplosionBergerOverlayCheck,
	FrankfurtErklaertExplosionBergerSourceCheck,
	FrankfurtErklaertExplosionBergerSzenenbilder,
	SZENENBILDER as EXPLOSION_SZENENBILDER,
} from './videos/frankfurt-erklaert-explosion-berger-strasse/FrankfurtErklaertExplosionBergerOverlayCheck';
import {
	calculateErklaertKonferenzMetadata,
	erklaertKonferenzDefaultProps,
	erklaertKonferenzSchema,
	FrankfurtErklaertGenZKonferenz,
} from './videos/frankfurt-erklaert-genz-konferenz/FrankfurtErklaertGenZKonferenz';
import {FrankfurtErklaertGenZKonferenzCover} from './videos/frankfurt-erklaert-genz-konferenz/FrankfurtErklaertGenZKonferenzCover';
import {FrankfurtErklaertGenZKonferenzCoverVorschau} from './videos/frankfurt-erklaert-genz-konferenz/FrankfurtErklaertGenZKonferenzCoverVorschau';
import {
	FrankfurtErklaertGenZKonferenzOverlayCheck,
	FrankfurtErklaertGenZKonferenzSourceCheck,
	FrankfurtErklaertGenZKonferenzSzenenbilder,
	SZENENBILDER as KONFERENZ_SZENENBILDER,
} from './videos/frankfurt-erklaert-genz-konferenz/FrankfurtErklaertGenZKonferenzOverlayCheck';
import {
	calculateErklaertFanzineMetadata,
	erklaertFanzineDefaultProps,
	erklaertFanzineSchema,
	FrankfurtErklaertEintrachtFanzine,
} from './videos/frankfurt-erklaert-eintracht-fanzine/FrankfurtErklaertEintrachtFanzine';
import {FrankfurtErklaertEintrachtFanzineCover} from './videos/frankfurt-erklaert-eintracht-fanzine/FrankfurtErklaertEintrachtFanzineCover';
import {FrankfurtErklaertEintrachtFanzineCoverVorschau} from './videos/frankfurt-erklaert-eintracht-fanzine/FrankfurtErklaertEintrachtFanzineCoverVorschau';
import {
	FrankfurtErklaertEintrachtFanzineOverlayCheck,
	FrankfurtErklaertEintrachtFanzineSourceCheck,
	FrankfurtErklaertEintrachtFanzineSzenenbilder,
	SZENENBILDER as FANZINE_SZENENBILDER,
} from './videos/frankfurt-erklaert-eintracht-fanzine/FrankfurtErklaertEintrachtFanzineOverlayCheck';
import {
	calculateErklaertJugendMetadata,
	erklaertJugendDefaultProps,
	erklaertJugendSchema,
	FrankfurtErklaertMosydJugend,
} from './videos/frankfurt-erklaert-mosyd-jugend/FrankfurtErklaertMosydJugend';
import {FrankfurtErklaertMosydJugendCover} from './videos/frankfurt-erklaert-mosyd-jugend/FrankfurtErklaertMosydJugendCover';
import {FrankfurtErklaertMosydJugendCoverVorschau} from './videos/frankfurt-erklaert-mosyd-jugend/FrankfurtErklaertMosydJugendCoverVorschau';
import {
	FrankfurtErklaertMosydJugendInfografik,
	FrankfurtErklaertMosydJugendOverlayCheck,
	FrankfurtErklaertMosydJugendSourceCheck,
	FrankfurtErklaertMosydJugendSzenenbilder,
	SOURCE_CHECK_SIZE as JUGEND_SOURCE_CHECK_SIZE,
	SZENENBILDER as JUGEND_SZENENBILDER,
} from './videos/frankfurt-erklaert-mosyd-jugend/FrankfurtErklaertMosydJugendOverlayCheck';
import {
	calculateErklaertZeilMetadata,
	erklaertZeilDefaultProps,
	erklaertZeilSchema,
	FrankfurtErklaertAbschiebungZeil,
} from './videos/frankfurt-erklaert-abschiebung-zeil/FrankfurtErklaertAbschiebungZeil';
import {FrankfurtErklaertAbschiebungZeilCover} from './videos/frankfurt-erklaert-abschiebung-zeil/FrankfurtErklaertAbschiebungZeilCover';
import {FrankfurtErklaertAbschiebungZeilCoverVorschau} from './videos/frankfurt-erklaert-abschiebung-zeil/FrankfurtErklaertAbschiebungZeilCoverVorschau';
import {
	FrankfurtErklaertAbschiebungZeilOverlayCheck,
	FrankfurtErklaertAbschiebungZeilSourceCheck,
	FrankfurtErklaertAbschiebungZeilSzenenbilder,
	SOURCE_CHECK_SIZE as ZEIL_SOURCE_CHECK_SIZE,
	SZENENBILDER as ZEIL_SZENENBILDER,
} from './videos/frankfurt-erklaert-abschiebung-zeil/FrankfurtErklaertAbschiebungZeilOverlayCheck';
import {
	calculateErklaertKlinikMetadata,
	erklaertKlinikDefaultProps,
	erklaertKlinikSchema,
	FrankfurtErklaertAlkoholKlinik,
} from './videos/frankfurt-erklaert-alkohol-klinikfaelle/FrankfurtErklaertAlkoholKlinik';
import {FrankfurtErklaertAlkoholKlinikCover} from './videos/frankfurt-erklaert-alkohol-klinikfaelle/FrankfurtErklaertAlkoholKlinikCover';
import {FrankfurtErklaertAlkoholKlinikCoverVorschau} from './videos/frankfurt-erklaert-alkohol-klinikfaelle/FrankfurtErklaertAlkoholKlinikCoverVorschau';
import {
	FrankfurtErklaertAlkoholKlinikInfografik,
	FrankfurtErklaertAlkoholKlinikOverlayCheck,
	FrankfurtErklaertAlkoholKlinikSourceCheck,
	FrankfurtErklaertAlkoholKlinikSzenenbilder,
	SOURCE_CHECK_SIZE as KLINIK_SOURCE_CHECK_SIZE,
	SZENENBILDER as KLINIK_SZENENBILDER,
} from './videos/frankfurt-erklaert-alkohol-klinikfaelle/FrankfurtErklaertAlkoholKlinikOverlayCheck';
import {
	calculateErklaertWinterkalenderMetadata,
	erklaertWinterkalenderDefaultProps,
	erklaertWinterkalenderSchema,
	FrankfurtErklaertWinterkalender2026,
} from './videos/frankfurt-erklaert-winterkalender-17dez/FrankfurtErklaertWinterkalender2026';
import {FrankfurtErklaertWinterkalender2026Cover, FrankfurtErklaertWinterkalender2026Infografik} from './videos/frankfurt-erklaert-winterkalender-17dez/FrankfurtErklaertWinterkalender2026Cover';
import {FrankfurtErklaertWinterkalender2026CoverVorschau} from './videos/frankfurt-erklaert-winterkalender-17dez/FrankfurtErklaertWinterkalender2026CoverVorschau';
import {
	FrankfurtErklaertWinterkalender2026OverlayCheck,
	FrankfurtErklaertWinterkalender2026SourceCheck,
	FrankfurtErklaertWinterkalender2026Szenenbilder,
	WINTER_SOURCE_CHECK_SIZE,
	SZENENBILDER as WINTER_SZENENBILDER,
} from './videos/frankfurt-erklaert-winterkalender-17dez/FrankfurtErklaertWinterkalender2026OverlayCheck';
import {
	calculateErklaertWeekendMetadata,
	erklaertWeekendDefaultProps,
	erklaertWeekendSchema,
	FrankfurtErklaertWeekend19Dez2026,
} from './videos/frankfurt-erklaert-weekend-19dez/FrankfurtErklaertWeekend19Dez2026';
import {FrankfurtErklaertWeekend19Dez2026Cover, FrankfurtErklaertWeekend19Dez2026Infografik} from './videos/frankfurt-erklaert-weekend-19dez/FrankfurtErklaertWeekend19Dez2026Cover';
import {FrankfurtErklaertWeekend19Dez2026CoverVorschau} from './videos/frankfurt-erklaert-weekend-19dez/FrankfurtErklaertWeekend19Dez2026CoverVorschau';
import {
	FrankfurtErklaertWeekend19Dez2026OverlayCheck,
	FrankfurtErklaertWeekend19Dez2026SourceCheck,
	FrankfurtErklaertWeekend19Dez2026Szenenbilder,
	WEEKEND_SOURCE_CHECK_SIZE,
	SZENENBILDER as WEEKEND_SZENENBILDER,
} from './videos/frankfurt-erklaert-weekend-19dez/FrankfurtErklaertWeekend19Dez2026OverlayCheck';
import {
	calculateErklaertGenZSilvesterMetadata,
	erklaertGenZSilvesterDefaultProps,
	erklaertGenZSilvesterSchema,
	FrankfurtErklaertGenZSilvester2026,
} from './videos/frankfurt-erklaert-genz-silvester-16dez/FrankfurtErklaertGenZSilvester2026';
import {FrankfurtErklaertGenZSilvester2026Cover, FrankfurtErklaertGenZSilvester2026Infografik} from './videos/frankfurt-erklaert-genz-silvester-16dez/FrankfurtErklaertGenZSilvester2026Cover';
import {FrankfurtErklaertGenZSilvester2026CoverVorschau} from './videos/frankfurt-erklaert-genz-silvester-16dez/FrankfurtErklaertGenZSilvester2026CoverVorschau';
import {
	FrankfurtErklaertGenZSilvester2026OverlayCheck,
	FrankfurtErklaertGenZSilvester2026SourceCheck,
	FrankfurtErklaertGenZSilvester2026Szenenbilder,
	GENZ_SILVESTER_SOURCE_CHECK_SIZE,
	SZENENBILDER as GENZ_SILVESTER_SZENENBILDER,
} from './videos/frankfurt-erklaert-genz-silvester-16dez/FrankfurtErklaertGenZSilvester2026OverlayCheck';
import {
	calculateErklaert20EuroMetadata,
	erklaert20EuroDefaultProps,
	erklaert20EuroSchema,
	FrankfurtErklaert20EuroSchein,
} from './videos/frankfurt-erklaert-20euro-schein-15dez/FrankfurtErklaert20EuroSchein';
import {FrankfurtErklaert20EuroScheinCover, FrankfurtErklaert20EuroScheinInfografik} from './videos/frankfurt-erklaert-20euro-schein-15dez/FrankfurtErklaert20EuroScheinCover';
import {FrankfurtErklaert20EuroScheinCoverVorschau} from './videos/frankfurt-erklaert-20euro-schein-15dez/FrankfurtErklaert20EuroScheinCoverVorschau';
import {
	FrankfurtErklaert20EuroScheinOverlayCheck,
	FrankfurtErklaert20EuroScheinSourceCheck,
	FrankfurtErklaert20EuroScheinSzenenbilder,
	SCHEIN_SOURCE_CHECK_SIZE,
	SZENENBILDER as SCHEIN_SZENENBILDER,
} from './videos/frankfurt-erklaert-20euro-schein-15dez/FrankfurtErklaert20EuroScheinOverlayCheck';
import {
	calculateErklaertRueckgangMetadata,
	erklaertRueckgangDefaultProps,
	erklaertRueckgangSchema,
	FrankfurtErklaertGenZRueckgang,
} from './videos/frankfurt-erklaert-genz-rueckgang-14dez/FrankfurtErklaertGenZRueckgang';
import {FrankfurtErklaertGenZRueckgangCover, FrankfurtErklaertGenZRueckgangInfografik} from './videos/frankfurt-erklaert-genz-rueckgang-14dez/FrankfurtErklaertGenZRueckgangCover';
import {FrankfurtErklaertGenZRueckgangCoverVorschau} from './videos/frankfurt-erklaert-genz-rueckgang-14dez/FrankfurtErklaertGenZRueckgangCoverVorschau';
import {
	FrankfurtErklaertGenZRueckgangOverlayCheck,
	FrankfurtErklaertGenZRueckgangSourceCheck,
	FrankfurtErklaertGenZRueckgangSzenenbilder,
	RUECKGANG_SOURCE_CHECK_SIZE,
	SZENENBILDER as RUECKGANG_SZENENBILDER,
} from './videos/frankfurt-erklaert-genz-rueckgang-14dez/FrankfurtErklaertGenZRueckgangOverlayCheck';
import {
	calculateErklaertBundesbilanzMetadata,
	erklaertBundesbilanzDefaultProps,
	erklaertBundesbilanzSchema,
	FrankfurtErklaertGenZBundesbilanz,
} from './videos/frankfurt-erklaert-genz-bundesbilanz-12dez/FrankfurtErklaertGenZBundesbilanz';
import {FrankfurtErklaertGenZBundesbilanzCover, FrankfurtErklaertGenZBundesbilanzInfografik} from './videos/frankfurt-erklaert-genz-bundesbilanz-12dez/FrankfurtErklaertGenZBundesbilanzCover';
import {FrankfurtErklaertGenZBundesbilanzCoverVorschau} from './videos/frankfurt-erklaert-genz-bundesbilanz-12dez/FrankfurtErklaertGenZBundesbilanzCoverVorschau';
import {
	BUNDESBILANZ_SOURCE_CHECK_SIZE,
	FrankfurtErklaertGenZBundesbilanzOverlayCheck,
	FrankfurtErklaertGenZBundesbilanzSourceCheck,
	FrankfurtErklaertGenZBundesbilanzSzenenbilder,
	SZENENBILDER as BUNDESBILANZ_SZENENBILDER,
} from './videos/frankfurt-erklaert-genz-bundesbilanz-12dez/FrankfurtErklaertGenZBundesbilanzOverlayCheck';
import {
	calculateErklaertBehoerdenbilanzMetadata,
	erklaertBehoerdenbilanzDefaultProps,
	erklaertBehoerdenbilanzSchema,
	FrankfurtErklaertGenZBehoerdenbilanz,
} from './videos/frankfurt-erklaert-genz-behoerdenbilanz-12dez/FrankfurtErklaertGenZBehoerdenbilanz';
import {FrankfurtErklaertGenZBehoerdenbilanzCover, FrankfurtErklaertGenZBehoerdenbilanzInfografik} from './videos/frankfurt-erklaert-genz-behoerdenbilanz-12dez/FrankfurtErklaertGenZBehoerdenbilanzCover';
import {FrankfurtErklaertGenZBehoerdenbilanzCoverVorschau} from './videos/frankfurt-erklaert-genz-behoerdenbilanz-12dez/FrankfurtErklaertGenZBehoerdenbilanzCoverVorschau';
import {
	BILANZ_SOURCE_CHECK_SIZE,
	FrankfurtErklaertGenZBehoerdenbilanzOverlayCheck,
	FrankfurtErklaertGenZBehoerdenbilanzSourceCheck,
	FrankfurtErklaertGenZBehoerdenbilanzSzenenbilder,
	SZENENBILDER as BILANZ_SZENENBILDER,
} from './videos/frankfurt-erklaert-genz-behoerdenbilanz-12dez/FrankfurtErklaertGenZBehoerdenbilanzOverlayCheck';
import {
	calculateErklaertDemorouteMetadata,
	erklaertDemorouteDefaultProps,
	erklaertDemorouteSchema,
	FrankfurtErklaertGenZDemoroute,
} from './videos/frankfurt-erklaert-genz-demoroute-12dez/FrankfurtErklaertGenZDemoroute';
import {FrankfurtErklaertGenZDemorouteCover, FrankfurtErklaertGenZDemorouteInfografik} from './videos/frankfurt-erklaert-genz-demoroute-12dez/FrankfurtErklaertGenZDemorouteCover';
import {FrankfurtErklaertGenZDemorouteCoverVorschau} from './videos/frankfurt-erklaert-genz-demoroute-12dez/FrankfurtErklaertGenZDemorouteCoverVorschau';
import {
	FrankfurtErklaertGenZDemorouteOverlayCheck,
	FrankfurtErklaertGenZDemorouteSourceCheck,
	FrankfurtErklaertGenZDemorouteSzenenbilder,
	SOURCE_CHECK_SIZE as DEMOROUTE_SOURCE_CHECK_SIZE,
	SZENENBILDER as DEMOROUTE_SZENENBILDER,
} from './videos/frankfurt-erklaert-genz-demoroute-12dez/FrankfurtErklaertGenZDemorouteOverlayCheck';
import {
	calculateErklaertGenZSilvesterJanuarMetadata,
	erklaertGenZSilvesterJanuarDefaultProps,
	erklaertGenZSilvesterJanuarSchema,
	FrankfurtErklaertGenZSilvesterJanuar2026,
} from './videos/frankfurt-erklaert-genz-silvester-januar-20dez/FrankfurtErklaertGenZSilvesterJanuar2026';
import {FrankfurtErklaertGenZSilvesterJanuar2026Cover, FrankfurtErklaertGenZSilvesterJanuar2026Infografik} from './videos/frankfurt-erklaert-genz-silvester-januar-20dez/FrankfurtErklaertGenZSilvesterJanuar2026Cover';
import {FrankfurtErklaertGenZSilvesterJanuar2026CoverVorschau} from './videos/frankfurt-erklaert-genz-silvester-januar-20dez/FrankfurtErklaertGenZSilvesterJanuar2026CoverVorschau';
import {
	FrankfurtErklaertGenZSilvesterJanuar2026OverlayCheck,
	FrankfurtErklaertGenZSilvesterJanuar2026SourceCheck,
	FrankfurtErklaertGenZSilvesterJanuar2026Szenenbilder,
	JANUAR_SOURCE_CHECK_SIZE,
	SZENENBILDER as JANUAR_SZENENBILDER,
} from './videos/frankfurt-erklaert-genz-silvester-januar-20dez/FrankfurtErklaertGenZSilvesterJanuar2026OverlayCheck';
import {
	calculateErklaertSchuelerSmartCityMetadata,
	erklaertSchuelerSmartCityDefaultProps,
	erklaertSchuelerSmartCitySchema,
	FrankfurtErklaertSchuelerSmartCity2027,
} from './videos/frankfurt-erklaert-schueler-smartcity-21dez/FrankfurtErklaertSchuelerSmartCity2027';
import {FrankfurtErklaertSchuelerSmartCity2027Cover, FrankfurtErklaertSchuelerSmartCity2027Infografik} from './videos/frankfurt-erklaert-schueler-smartcity-21dez/FrankfurtErklaertSchuelerSmartCity2027Cover';
import {FrankfurtErklaertSchuelerSmartCity2027CoverVorschau} from './videos/frankfurt-erklaert-schueler-smartcity-21dez/FrankfurtErklaertSchuelerSmartCity2027CoverVorschau';
import {
	FrankfurtErklaertSchuelerSmartCity2027OverlayCheck,
	FrankfurtErklaertSchuelerSmartCity2027SourceCheck,
	FrankfurtErklaertSchuelerSmartCity2027Szenenbilder,
	SMART_SOURCE_CHECK_SIZE,
	SZENENBILDER as SMART_SZENENBILDER,
} from './videos/frankfurt-erklaert-schueler-smartcity-21dez/FrankfurtErklaertSchuelerSmartCity2027OverlayCheck';
import {
	calculateErklaertWaldstadionMetadata,
	erklaertWaldstadionDefaultProps,
	erklaertWaldstadionSchema,
	FrankfurtErklaertWaldstadion2026,
} from './videos/frankfurt-erklaert-waldstadion-22dez/FrankfurtErklaertWaldstadion2026';
import {FrankfurtErklaertWaldstadion2026Cover, FrankfurtErklaertWaldstadion2026Infografik} from './videos/frankfurt-erklaert-waldstadion-22dez/FrankfurtErklaertWaldstadion2026Cover';
import {FrankfurtErklaertWaldstadion2026CoverVorschau} from './videos/frankfurt-erklaert-waldstadion-22dez/FrankfurtErklaertWaldstadion2026CoverVorschau';
import {
	FrankfurtErklaertWaldstadion2026OverlayCheck,
	FrankfurtErklaertWaldstadion2026SourceCheck,
	FrankfurtErklaertWaldstadion2026Szenenbilder,
	WALD_SOURCE_CHECK_SIZE,
	SZENENBILDER as WALD_SZENENBILDER,
} from './videos/frankfurt-erklaert-waldstadion-22dez/FrankfurtErklaertWaldstadion2026OverlayCheck';
import {
	calculateErklaertBilanz27Metadata,
	erklaertBilanz27DefaultProps,
	erklaertBilanz27Schema,
	FrankfurtErklaertSilvesterBilanz2027,
} from './videos/frankfurt-erklaert-silvesterbilanz-02jan/FrankfurtErklaertSilvesterBilanz2027';
import {FrankfurtErklaertSilvesterBilanz2027Cover} from './videos/frankfurt-erklaert-silvesterbilanz-02jan/FrankfurtErklaertSilvesterBilanz2027Cover';
import {FrankfurtErklaertSilvesterBilanz2027CoverVorschau} from './videos/frankfurt-erklaert-silvesterbilanz-02jan/FrankfurtErklaertSilvesterBilanz2027CoverVorschau';
import {
	FrankfurtErklaertSilvesterBilanz2027OverlayCheck,
	FrankfurtErklaertSilvesterBilanz2027SourceCheck,
	FrankfurtErklaertSilvesterBilanz2027Szenenbilder,
	BILANZ27_SOURCE_CHECK_SIZE,
	SZENENBILDER as BILANZ27_SZENENBILDER,
} from './videos/frankfurt-erklaert-silvesterbilanz-02jan/FrankfurtErklaertSilvesterBilanz2027OverlayCheck';
import {
	calculateErklaertSil30Metadata,
	erklaertSil30DefaultProps,
	erklaertSil30Schema,
	FrankfurtErklaertGenZSilvesterUpdate30,
} from './videos/frankfurt-erklaert-genz-silvester-30dez/FrankfurtErklaertGenZSilvesterUpdate30';
import {FrankfurtErklaertGenZSilvesterUpdate30Cover} from './videos/frankfurt-erklaert-genz-silvester-30dez/FrankfurtErklaertGenZSilvesterUpdate30Cover';
import {FrankfurtErklaertGenZSilvesterUpdate30CoverVorschau} from './videos/frankfurt-erklaert-genz-silvester-30dez/FrankfurtErklaertGenZSilvesterUpdate30CoverVorschau';
import {
	FrankfurtErklaertGenZSilvesterUpdate30OverlayCheck,
	FrankfurtErklaertGenZSilvesterUpdate30SourceCheck,
	FrankfurtErklaertGenZSilvesterUpdate30Szenenbilder,
	SIL30_SOURCE_CHECK_SIZE,
	SZENENBILDER as SIL30_SZENENBILDER,
} from './videos/frankfurt-erklaert-genz-silvester-30dez/FrankfurtErklaertGenZSilvesterUpdate30OverlayCheck';
import {
	calculateErklaertKraefteMetadata,
	erklaertKraefteDefaultProps,
	erklaertKraefteSchema,
	FrankfurtErklaertSilvesterKraefte2026,
} from './videos/frankfurt-erklaert-silvester-kraefte-27dez/FrankfurtErklaertSilvesterKraefte2026';
import {FrankfurtErklaertSilvesterKraefte2026Cover} from './videos/frankfurt-erklaert-silvester-kraefte-27dez/FrankfurtErklaertSilvesterKraefte2026Cover';
import {FrankfurtErklaertSilvesterKraefte2026CoverVorschau} from './videos/frankfurt-erklaert-silvester-kraefte-27dez/FrankfurtErklaertSilvesterKraefte2026CoverVorschau';
import {
	FrankfurtErklaertSilvesterKraefte2026OverlayCheck,
	FrankfurtErklaertSilvesterKraefte2026SourceCheck,
	FrankfurtErklaertSilvesterKraefte2026Szenenbilder,
	SILV_SOURCE_CHECK_SIZE,
	SZENENBILDER as SILV_SZENENBILDER,
} from './videos/frankfurt-erklaert-silvester-kraefte-27dez/FrankfurtErklaertSilvesterKraefte2026OverlayCheck';
import {
	calculateErklaertFondsMetadata,
	erklaertFondsDefaultProps,
	erklaertFondsSchema,
	FrankfurtErklaertInnenstadtfonds2026,
} from './videos/frankfurt-erklaert-innenstadtfonds-26dez/FrankfurtErklaertInnenstadtfonds2026';
import {FrankfurtErklaertInnenstadtfonds2026Cover} from './videos/frankfurt-erklaert-innenstadtfonds-26dez/FrankfurtErklaertInnenstadtfonds2026Cover';
import {FrankfurtErklaertInnenstadtfonds2026CoverVorschau} from './videos/frankfurt-erklaert-innenstadtfonds-26dez/FrankfurtErklaertInnenstadtfonds2026CoverVorschau';
import {
	FrankfurtErklaertInnenstadtfonds2026OverlayCheck,
	FrankfurtErklaertInnenstadtfonds2026SourceCheck,
	FrankfurtErklaertInnenstadtfonds2026Szenenbilder,
	FONDS_SOURCE_CHECK_SIZE,
	SZENENBILDER as FONDS_SZENENBILDER,
} from './videos/frankfurt-erklaert-innenstadtfonds-26dez/FrankfurtErklaertInnenstadtfonds2026OverlayCheck';
import {
	calculateErklaertWowMetadata,
	erklaertWowDefaultProps,
	erklaertWowSchema,
	FrankfurtErklaertCityOfWow2026,
} from './videos/frankfurt-erklaert-city-of-wow-25dez/FrankfurtErklaertCityOfWow2026';
import {FrankfurtErklaertCityOfWow2026Cover} from './videos/frankfurt-erklaert-city-of-wow-25dez/FrankfurtErklaertCityOfWow2026Cover';
import {FrankfurtErklaertCityOfWow2026CoverVorschau} from './videos/frankfurt-erklaert-city-of-wow-25dez/FrankfurtErklaertCityOfWow2026CoverVorschau';
import {
	FrankfurtErklaertCityOfWow2026OverlayCheck,
	FrankfurtErklaertCityOfWow2026SourceCheck,
	FrankfurtErklaertCityOfWow2026Szenenbilder,
	WOW_SOURCE_CHECK_SIZE,
	SZENENBILDER as WOW_SZENENBILDER,
} from './videos/frankfurt-erklaert-city-of-wow-25dez/FrankfurtErklaertCityOfWow2026OverlayCheck';
import {
	calculateErklaertHalloweenMetadata,
	erklaertHalloweenDefaultProps,
	erklaertHalloweenSchema,
	FrankfurtErklaertHalloweenUpdate2026,
} from './videos/frankfurt-erklaert-halloween-update-24dez/FrankfurtErklaertHalloweenUpdate2026';
import {FrankfurtErklaertHalloweenUpdate2026Cover, FrankfurtErklaertHalloweenUpdate2026Infografik} from './videos/frankfurt-erklaert-halloween-update-24dez/FrankfurtErklaertHalloweenUpdate2026Cover';
import {FrankfurtErklaertHalloweenUpdate2026CoverVorschau} from './videos/frankfurt-erklaert-halloween-update-24dez/FrankfurtErklaertHalloweenUpdate2026CoverVorschau';
import {
	FrankfurtErklaertHalloweenUpdate2026OverlayCheck,
	FrankfurtErklaertHalloweenUpdate2026SourceCheck,
	FrankfurtErklaertHalloweenUpdate2026Szenenbilder,
	HALLO_SOURCE_CHECK_SIZE,
	SZENENBILDER as HALLO_SZENENBILDER,
} from './videos/frankfurt-erklaert-halloween-update-24dez/FrankfurtErklaertHalloweenUpdate2026OverlayCheck';
import {
	calculateErklaertZukunftsforumMetadata,
	erklaertZukunftsforumDefaultProps,
	erklaertZukunftsforumSchema,
	FrankfurtErklaertGenZZukunftsforum2026,
} from './videos/frankfurt-erklaert-genz-zukunftsforum-23dez/FrankfurtErklaertGenZZukunftsforum2026';
import {FrankfurtErklaertGenZZukunftsforum2026Cover, FrankfurtErklaertGenZZukunftsforum2026Infografik} from './videos/frankfurt-erklaert-genz-zukunftsforum-23dez/FrankfurtErklaertGenZZukunftsforum2026Cover';
import {FrankfurtErklaertGenZZukunftsforum2026CoverVorschau} from './videos/frankfurt-erklaert-genz-zukunftsforum-23dez/FrankfurtErklaertGenZZukunftsforum2026CoverVorschau';
import {
	FrankfurtErklaertGenZZukunftsforum2026OverlayCheck,
	FrankfurtErklaertGenZZukunftsforum2026SourceCheck,
	FrankfurtErklaertGenZZukunftsforum2026Szenenbilder,
	FORUM_SOURCE_CHECK_SIZE,
	SZENENBILDER as FORUM_SZENENBILDER,
} from './videos/frankfurt-erklaert-genz-zukunftsforum-23dez/FrankfurtErklaertGenZZukunftsforum2026OverlayCheck';
import {OVERLAY_CHECK_SIZE} from './formats/frankfurt-erklaert/OverlayCheck';

export const RemotionRoot: React.FC = () => {
	return (
		<>
			<Folder name="Videos">
				{/* Format B #40 – Schüler planen Frankfurts Zukunft (Veröffentlichung 21.12.2026), FrankfurtRedNews; Sonderausnahme ≤ 75 s (Information exakt 60 s von a1 bis zur Kommentarfrage), Audio Engine V1 */}
				<Composition
					id="FrankfurtErklaertSilvesterBilanz2027"
					component={FrankfurtErklaertSilvesterBilanz2027}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1800}
					schema={erklaertBilanz27Schema}
					defaultProps={erklaertBilanz27DefaultProps}
					calculateMetadata={calculateErklaertBilanz27Metadata}
				/>
				<Still id="FrankfurtErklaertSilvesterBilanz2027-Cover" component={FrankfurtErklaertSilvesterBilanz2027Cover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaertSilvesterBilanz2027-CoverVorschau" component={FrankfurtErklaertSilvesterBilanz2027CoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertSilvesterBilanz2027-OverlayCheck" component={FrankfurtErklaertSilvesterBilanz2027OverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertSilvesterBilanz2027-QuellenCheck" component={FrankfurtErklaertSilvesterBilanz2027SourceCheck} width={BILANZ27_SOURCE_CHECK_SIZE.width} height={BILANZ27_SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertSilvesterBilanz2027-Szenenbilder" component={FrankfurtErklaertSilvesterBilanz2027Szenenbilder} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={BILANZ27_SZENENBILDER.length} />
				<Composition
					id="FrankfurtErklaertGenZSilvesterUpdate30"
					component={FrankfurtErklaertGenZSilvesterUpdate30}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1800}
					schema={erklaertSil30Schema}
					defaultProps={erklaertSil30DefaultProps}
					calculateMetadata={calculateErklaertSil30Metadata}
				/>
				<Still id="FrankfurtErklaertGenZSilvesterUpdate30-Cover" component={FrankfurtErklaertGenZSilvesterUpdate30Cover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaertGenZSilvesterUpdate30-CoverVorschau" component={FrankfurtErklaertGenZSilvesterUpdate30CoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertGenZSilvesterUpdate30-OverlayCheck" component={FrankfurtErklaertGenZSilvesterUpdate30OverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertGenZSilvesterUpdate30-QuellenCheck" component={FrankfurtErklaertGenZSilvesterUpdate30SourceCheck} width={SIL30_SOURCE_CHECK_SIZE.width} height={SIL30_SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertGenZSilvesterUpdate30-Szenenbilder" component={FrankfurtErklaertGenZSilvesterUpdate30Szenenbilder} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={SIL30_SZENENBILDER.length} />
				<Composition
					id="FrankfurtErklaertSilvesterKraefte2026"
					component={FrankfurtErklaertSilvesterKraefte2026}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1800}
					schema={erklaertKraefteSchema}
					defaultProps={erklaertKraefteDefaultProps}
					calculateMetadata={calculateErklaertKraefteMetadata}
				/>
				<Still id="FrankfurtErklaertSilvesterKraefte2026-Cover" component={FrankfurtErklaertSilvesterKraefte2026Cover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaertSilvesterKraefte2026-CoverVorschau" component={FrankfurtErklaertSilvesterKraefte2026CoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertSilvesterKraefte2026-OverlayCheck" component={FrankfurtErklaertSilvesterKraefte2026OverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertSilvesterKraefte2026-QuellenCheck" component={FrankfurtErklaertSilvesterKraefte2026SourceCheck} width={SILV_SOURCE_CHECK_SIZE.width} height={SILV_SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertSilvesterKraefte2026-Szenenbilder" component={FrankfurtErklaertSilvesterKraefte2026Szenenbilder} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={SILV_SZENENBILDER.length} />
				<Composition
					id="FrankfurtErklaertInnenstadtfonds2026"
					component={FrankfurtErklaertInnenstadtfonds2026}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1800}
					schema={erklaertFondsSchema}
					defaultProps={erklaertFondsDefaultProps}
					calculateMetadata={calculateErklaertFondsMetadata}
				/>
				<Still id="FrankfurtErklaertInnenstadtfonds2026-Cover" component={FrankfurtErklaertInnenstadtfonds2026Cover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaertInnenstadtfonds2026-CoverVorschau" component={FrankfurtErklaertInnenstadtfonds2026CoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertInnenstadtfonds2026-OverlayCheck" component={FrankfurtErklaertInnenstadtfonds2026OverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertInnenstadtfonds2026-QuellenCheck" component={FrankfurtErklaertInnenstadtfonds2026SourceCheck} width={FONDS_SOURCE_CHECK_SIZE.width} height={FONDS_SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertInnenstadtfonds2026-Szenenbilder" component={FrankfurtErklaertInnenstadtfonds2026Szenenbilder} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={FONDS_SZENENBILDER.length} />
				<Composition
					id="FrankfurtErklaertCityOfWow2026"
					component={FrankfurtErklaertCityOfWow2026}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1800}
					schema={erklaertWowSchema}
					defaultProps={erklaertWowDefaultProps}
					calculateMetadata={calculateErklaertWowMetadata}
				/>
				<Still id="FrankfurtErklaertCityOfWow2026-Cover" component={FrankfurtErklaertCityOfWow2026Cover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaertCityOfWow2026-CoverVorschau" component={FrankfurtErklaertCityOfWow2026CoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertCityOfWow2026-OverlayCheck" component={FrankfurtErklaertCityOfWow2026OverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertCityOfWow2026-QuellenCheck" component={FrankfurtErklaertCityOfWow2026SourceCheck} width={WOW_SOURCE_CHECK_SIZE.width} height={WOW_SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertCityOfWow2026-Szenenbilder" component={FrankfurtErklaertCityOfWow2026Szenenbilder} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={WOW_SZENENBILDER.length} />
				<Composition
					id="FrankfurtErklaertHalloweenUpdate2026"
					component={FrankfurtErklaertHalloweenUpdate2026}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1800}
					schema={erklaertHalloweenSchema}
					defaultProps={erklaertHalloweenDefaultProps}
					calculateMetadata={calculateErklaertHalloweenMetadata}
				/>
				<Still id="FrankfurtErklaertHalloweenUpdate2026-Cover" component={FrankfurtErklaertHalloweenUpdate2026Cover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaertHalloweenUpdate2026-CoverVorschau" component={FrankfurtErklaertHalloweenUpdate2026CoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertHalloweenUpdate2026-OverlayCheck" component={FrankfurtErklaertHalloweenUpdate2026OverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertHalloweenUpdate2026-QuellenCheck" component={FrankfurtErklaertHalloweenUpdate2026SourceCheck} width={HALLO_SOURCE_CHECK_SIZE.width} height={HALLO_SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertHalloweenUpdate2026-Szenenbilder" component={FrankfurtErklaertHalloweenUpdate2026Szenenbilder} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={HALLO_SZENENBILDER.length} />
				<Composition id="FrankfurtErklaertHalloweenUpdate2026-Infografik" component={FrankfurtErklaertHalloweenUpdate2026Infografik} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition
					id="FrankfurtErklaertGenZZukunftsforum2026"
					component={FrankfurtErklaertGenZZukunftsforum2026}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1800}
					schema={erklaertZukunftsforumSchema}
					defaultProps={erklaertZukunftsforumDefaultProps}
					calculateMetadata={calculateErklaertZukunftsforumMetadata}
				/>
				<Still id="FrankfurtErklaertGenZZukunftsforum2026-Cover" component={FrankfurtErklaertGenZZukunftsforum2026Cover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaertGenZZukunftsforum2026-CoverVorschau" component={FrankfurtErklaertGenZZukunftsforum2026CoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertGenZZukunftsforum2026-OverlayCheck" component={FrankfurtErklaertGenZZukunftsforum2026OverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertGenZZukunftsforum2026-QuellenCheck" component={FrankfurtErklaertGenZZukunftsforum2026SourceCheck} width={FORUM_SOURCE_CHECK_SIZE.width} height={FORUM_SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertGenZZukunftsforum2026-Szenenbilder" component={FrankfurtErklaertGenZZukunftsforum2026Szenenbilder} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={FORUM_SZENENBILDER.length} />
				<Composition id="FrankfurtErklaertGenZZukunftsforum2026-Infografik" component={FrankfurtErklaertGenZZukunftsforum2026Infografik} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition
					id="FrankfurtErklaertWaldstadion2026"
					component={FrankfurtErklaertWaldstadion2026}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1800}
					schema={erklaertWaldstadionSchema}
					defaultProps={erklaertWaldstadionDefaultProps}
					calculateMetadata={calculateErklaertWaldstadionMetadata}
				/>
				<Still id="FrankfurtErklaertWaldstadion2026-Cover" component={FrankfurtErklaertWaldstadion2026Cover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaertWaldstadion2026-CoverVorschau" component={FrankfurtErklaertWaldstadion2026CoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertWaldstadion2026-OverlayCheck" component={FrankfurtErklaertWaldstadion2026OverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertWaldstadion2026-QuellenCheck" component={FrankfurtErklaertWaldstadion2026SourceCheck} width={WALD_SOURCE_CHECK_SIZE.width} height={WALD_SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertWaldstadion2026-Szenenbilder" component={FrankfurtErklaertWaldstadion2026Szenenbilder} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={WALD_SZENENBILDER.length} />
				<Composition id="FrankfurtErklaertWaldstadion2026-Infografik" component={FrankfurtErklaertWaldstadion2026Infografik} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition
					id="FrankfurtErklaertSchuelerSmartCity2027"
					component={FrankfurtErklaertSchuelerSmartCity2027}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1800}
					schema={erklaertSchuelerSmartCitySchema}
					defaultProps={erklaertSchuelerSmartCityDefaultProps}
					calculateMetadata={calculateErklaertSchuelerSmartCityMetadata}
				/>
				<Still id="FrankfurtErklaertSchuelerSmartCity2027-Cover" component={FrankfurtErklaertSchuelerSmartCity2027Cover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaertSchuelerSmartCity2027-CoverVorschau" component={FrankfurtErklaertSchuelerSmartCity2027CoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertSchuelerSmartCity2027-OverlayCheck" component={FrankfurtErklaertSchuelerSmartCity2027OverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertSchuelerSmartCity2027-QuellenCheck" component={FrankfurtErklaertSchuelerSmartCity2027SourceCheck} width={SMART_SOURCE_CHECK_SIZE.width} height={SMART_SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertSchuelerSmartCity2027-Szenenbilder" component={FrankfurtErklaertSchuelerSmartCity2027Szenenbilder} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={SMART_SZENENBILDER.length} />
				<Composition id="FrankfurtErklaertSchuelerSmartCity2027-Infografik" component={FrankfurtErklaertSchuelerSmartCity2027Infografik} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={1} />
				{/* Format B #39 – Gen Z in Frankfurt: Was gilt an Silvester, was am 16. Januar? (Veröffentlichung 20.12.2026), FrankfurtRedNews; Sonderausnahme ≤ 75 s (Information exakt 60 s von a1 bis zur Kommentarfrage), Audio Engine V1 */}
				<Composition
					id="FrankfurtErklaertGenZSilvesterJanuar2026"
					component={FrankfurtErklaertGenZSilvesterJanuar2026}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1800}
					schema={erklaertGenZSilvesterJanuarSchema}
					defaultProps={erklaertGenZSilvesterJanuarDefaultProps}
					calculateMetadata={calculateErklaertGenZSilvesterJanuarMetadata}
				/>
				<Still id="FrankfurtErklaertGenZSilvesterJanuar2026-Cover" component={FrankfurtErklaertGenZSilvesterJanuar2026Cover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaertGenZSilvesterJanuar2026-CoverVorschau" component={FrankfurtErklaertGenZSilvesterJanuar2026CoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertGenZSilvesterJanuar2026-OverlayCheck" component={FrankfurtErklaertGenZSilvesterJanuar2026OverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertGenZSilvesterJanuar2026-QuellenCheck" component={FrankfurtErklaertGenZSilvesterJanuar2026SourceCheck} width={JANUAR_SOURCE_CHECK_SIZE.width} height={JANUAR_SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertGenZSilvesterJanuar2026-Szenenbilder" component={FrankfurtErklaertGenZSilvesterJanuar2026Szenenbilder} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={JANUAR_SZENENBILDER.length} />
				<Composition id="FrankfurtErklaertGenZSilvesterJanuar2026-Infografik" component={FrankfurtErklaertGenZSilvesterJanuar2026Infografik} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={1} />
				{/* Format B #38 – Was geht am Wochenende in Frankfurt? (Veröffentlichung 19.12.2026), FrankfurtRedNews; Sonderausnahme ≤ 75 s (Information exakt 60 s von a1 bis zur Kommentarfrage), Audio Engine V1 */}
				<Composition
					id="FrankfurtErklaertWeekend19Dez2026"
					component={FrankfurtErklaertWeekend19Dez2026}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1800}
					schema={erklaertWeekendSchema}
					defaultProps={erklaertWeekendDefaultProps}
					calculateMetadata={calculateErklaertWeekendMetadata}
				/>
				<Still id="FrankfurtErklaertWeekend19Dez2026-Cover" component={FrankfurtErklaertWeekend19Dez2026Cover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaertWeekend19Dez2026-CoverVorschau" component={FrankfurtErklaertWeekend19Dez2026CoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertWeekend19Dez2026-OverlayCheck" component={FrankfurtErklaertWeekend19Dez2026OverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertWeekend19Dez2026-QuellenCheck" component={FrankfurtErklaertWeekend19Dez2026SourceCheck} width={WEEKEND_SOURCE_CHECK_SIZE.width} height={WEEKEND_SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertWeekend19Dez2026-Szenenbilder" component={FrankfurtErklaertWeekend19Dez2026Szenenbilder} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={WEEKEND_SZENENBILDER.length} />
				<Composition id="FrankfurtErklaertWeekend19Dez2026-Infografik" component={FrankfurtErklaertWeekend19Dez2026Infografik} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={1} />
				{/* Format B #37 – Frankfurts Winterkalender 2026: 4 Tipps bis Jahresende (Veröffentlichung 17.12.2026), FrankfurtRedNews; Sonderausnahme ≤ 75 s (Information exakt 60 s von a1 bis zur Kommentarfrage), Audio Engine V1 */}
				<Composition
					id="FrankfurtErklaertWinterkalender2026"
					component={FrankfurtErklaertWinterkalender2026}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1800}
					schema={erklaertWinterkalenderSchema}
					defaultProps={erklaertWinterkalenderDefaultProps}
					calculateMetadata={calculateErklaertWinterkalenderMetadata}
				/>
				<Still id="FrankfurtErklaertWinterkalender2026-Cover" component={FrankfurtErklaertWinterkalender2026Cover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaertWinterkalender2026-CoverVorschau" component={FrankfurtErklaertWinterkalender2026CoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertWinterkalender2026-OverlayCheck" component={FrankfurtErklaertWinterkalender2026OverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertWinterkalender2026-QuellenCheck" component={FrankfurtErklaertWinterkalender2026SourceCheck} width={WINTER_SOURCE_CHECK_SIZE.width} height={WINTER_SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertWinterkalender2026-Szenenbilder" component={FrankfurtErklaertWinterkalender2026Szenenbilder} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={WINTER_SZENENBILDER.length} />
				<Composition id="FrankfurtErklaertWinterkalender2026-Infografik" component={FrankfurtErklaertWinterkalender2026Infografik} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={1} />
				{/* Format B #36 – Gen Z regelt an Silvester? Das ist der aktuelle Stand (Veröffentlichung 16.12.2026), FrankfurtRedNews; Sonderausnahme ≤ 75 s (Information ≈ 60 s nach der Begrüßung), Audio Engine V1 (sensibel) */}
				<Composition
					id="FrankfurtErklaertGenZSilvester2026"
					component={FrankfurtErklaertGenZSilvester2026}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1800}
					schema={erklaertGenZSilvesterSchema}
					defaultProps={erklaertGenZSilvesterDefaultProps}
					calculateMetadata={calculateErklaertGenZSilvesterMetadata}
				/>
				<Still id="FrankfurtErklaertGenZSilvester2026-Cover" component={FrankfurtErklaertGenZSilvester2026Cover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaertGenZSilvester2026-CoverVorschau" component={FrankfurtErklaertGenZSilvester2026CoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertGenZSilvester2026-OverlayCheck" component={FrankfurtErklaertGenZSilvester2026OverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertGenZSilvester2026-QuellenCheck" component={FrankfurtErklaertGenZSilvester2026SourceCheck} width={GENZ_SILVESTER_SOURCE_CHECK_SIZE.width} height={GENZ_SILVESTER_SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertGenZSilvester2026-Szenenbilder" component={FrankfurtErklaertGenZSilvester2026Szenenbilder} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={GENZ_SILVESTER_SZENENBILDER.length} />
				<Composition id="FrankfurtErklaertGenZSilvester2026-Infografik" component={FrankfurtErklaertGenZSilvester2026Infografik} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={1} />
				{/* Format B #35 – Frankfurt kommt auf den neuen 20-Euro-Schein! (Veröffentlichung 15.12.2026), FrankfurtRedNews; Sonderausnahme ≤ 75 s (Information ≈ 63,7 s nach der Begrüßung), Audio Engine V1 */}
				<Composition
					id="FrankfurtErklaert20EuroSchein"
					component={FrankfurtErklaert20EuroSchein}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1800}
					schema={erklaert20EuroSchema}
					defaultProps={erklaert20EuroDefaultProps}
					calculateMetadata={calculateErklaert20EuroMetadata}
				/>
				<Still id="FrankfurtErklaert20EuroSchein-Cover" component={FrankfurtErklaert20EuroScheinCover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaert20EuroSchein-CoverVorschau" component={FrankfurtErklaert20EuroScheinCoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaert20EuroSchein-OverlayCheck" component={FrankfurtErklaert20EuroScheinOverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaert20EuroSchein-QuellenCheck" component={FrankfurtErklaert20EuroScheinSourceCheck} width={SCHEIN_SOURCE_CHECK_SIZE.width} height={SCHEIN_SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaert20EuroSchein-Szenenbilder" component={FrankfurtErklaert20EuroScheinSzenenbilder} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={SCHEIN_SZENENBILDER.length} />
				<Composition id="FrankfurtErklaert20EuroSchein-Infografik" component={FrankfurtErklaert20EuroScheinInfografik} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={1} />
				{/* Format B #34 – Gen Z regelt: warum kommen immer weniger Menschen? (Veröffentlichung 14.12.2026), FrankfurtRedNews; lange Sonderausgabe ≤ 86 s (Information 76 s nach der Begrüßung), Audio Engine V1 (sensibel) */}
				<Composition
					id="FrankfurtErklaertGenZRueckgang"
					component={FrankfurtErklaertGenZRueckgang}
					durationInFrames={2500}
					fps={VIDEO.fps}
					width={VIDEO.width}
					height={VIDEO.height}
					schema={erklaertRueckgangSchema}
					defaultProps={erklaertRueckgangDefaultProps}
					calculateMetadata={calculateErklaertRueckgangMetadata}
				/>
				<Still id="FrankfurtErklaertGenZRueckgang-Cover" component={FrankfurtErklaertGenZRueckgangCover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaertGenZRueckgang-CoverVorschau" component={FrankfurtErklaertGenZRueckgangCoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertGenZRueckgang-OverlayCheck" component={FrankfurtErklaertGenZRueckgangOverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertGenZRueckgang-QuellenCheck" component={FrankfurtErklaertGenZRueckgangSourceCheck} width={RUECKGANG_SOURCE_CHECK_SIZE.width} height={RUECKGANG_SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertGenZRueckgang-Szenenbilder" component={FrankfurtErklaertGenZRueckgangSzenenbilder} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={RUECKGANG_SZENENBILDER.length} />
				<Composition id="FrankfurtErklaertGenZRueckgang-Infografik" component={FrankfurtErklaertGenZRueckgangInfografik} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={1} />
				{/* Format B #33 – Gen Z regelt: so lief der Protesttag bundesweit wirklich ab (Veröffentlichung 13.12.2026), FrankfurtRedNews; verlängerte Sonderausgabe ≤ 80 s (Information 70 s nach der Begrüßung), Audio Engine V1 (sensibel) */}
				<Composition
					id="FrankfurtErklaertGenZBundesbilanz"
					component={FrankfurtErklaertGenZBundesbilanz}
					durationInFrames={2400}
					fps={VIDEO.fps}
					width={VIDEO.width}
					height={VIDEO.height}
					schema={erklaertBundesbilanzSchema}
					defaultProps={erklaertBundesbilanzDefaultProps}
					calculateMetadata={calculateErklaertBundesbilanzMetadata}
				/>
				<Still id="FrankfurtErklaertGenZBundesbilanz-Cover" component={FrankfurtErklaertGenZBundesbilanzCover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaertGenZBundesbilanz-CoverVorschau" component={FrankfurtErklaertGenZBundesbilanzCoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertGenZBundesbilanz-OverlayCheck" component={FrankfurtErklaertGenZBundesbilanzOverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertGenZBundesbilanz-QuellenCheck" component={FrankfurtErklaertGenZBundesbilanzSourceCheck} width={BUNDESBILANZ_SOURCE_CHECK_SIZE.width} height={BUNDESBILANZ_SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertGenZBundesbilanz-Szenenbilder" component={FrankfurtErklaertGenZBundesbilanzSzenenbilder} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={BUNDESBILANZ_SZENENBILDER.length} />
				<Composition id="FrankfurtErklaertGenZBundesbilanz-Infografik" component={FrankfurtErklaertGenZBundesbilanzInfografik} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={1} />
				{/* Format B #32 – Gen Z am 12. Dezember: die Bilanz der Behörden (Veröffentlichung 13.12.2026), FrankfurtRedNews; verlängerte Sonderausgabe ≤ 80 s (Information 65 s nach der Begrüßung), Audio Engine V1 */}
				<Composition
					id="FrankfurtErklaertGenZBehoerdenbilanz"
					component={FrankfurtErklaertGenZBehoerdenbilanz}
					durationInFrames={2400}
					fps={VIDEO.fps}
					width={VIDEO.width}
					height={VIDEO.height}
					schema={erklaertBehoerdenbilanzSchema}
					defaultProps={erklaertBehoerdenbilanzDefaultProps}
					calculateMetadata={calculateErklaertBehoerdenbilanzMetadata}
				/>
				<Still id="FrankfurtErklaertGenZBehoerdenbilanz-Cover" component={FrankfurtErklaertGenZBehoerdenbilanzCover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaertGenZBehoerdenbilanz-CoverVorschau" component={FrankfurtErklaertGenZBehoerdenbilanzCoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertGenZBehoerdenbilanz-OverlayCheck" component={FrankfurtErklaertGenZBehoerdenbilanzOverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertGenZBehoerdenbilanz-QuellenCheck" component={FrankfurtErklaertGenZBehoerdenbilanzSourceCheck} width={BILANZ_SOURCE_CHECK_SIZE.width} height={BILANZ_SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertGenZBehoerdenbilanz-Szenenbilder" component={FrankfurtErklaertGenZBehoerdenbilanzSzenenbilder} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={BILANZ_SZENENBILDER.length} />
				<Composition id="FrankfurtErklaertGenZBehoerdenbilanz-Infografik" component={FrankfurtErklaertGenZBehoerdenbilanzInfografik} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={1} />
				{/* Format B #31 – GEN Z FFM: Die Demoroute für den 12. Dezember steht! (Auskunft der Veranstaltungsleitung, Stand 10.12.2026), FrankfurtRedNews; Sonderausnahme ≤ 75 s (Information ≈ 65 s nach der Begrüßung), Audio Engine V1 */}
				<Composition
					id="FrankfurtErklaertGenZDemoroute"
					component={FrankfurtErklaertGenZDemoroute}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={2250}
					schema={erklaertDemorouteSchema}
					defaultProps={erklaertDemorouteDefaultProps}
					calculateMetadata={calculateErklaertDemorouteMetadata}
				/>
				<Still id="FrankfurtErklaertGenZDemoroute-Cover" component={FrankfurtErklaertGenZDemorouteCover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaertGenZDemoroute-CoverVorschau" component={FrankfurtErklaertGenZDemorouteCoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertGenZDemoroute-OverlayCheck" component={FrankfurtErklaertGenZDemorouteOverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertGenZDemoroute-QuellenCheck" component={FrankfurtErklaertGenZDemorouteSourceCheck} width={DEMOROUTE_SOURCE_CHECK_SIZE.width} height={DEMOROUTE_SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertGenZDemoroute-Szenenbilder" component={FrankfurtErklaertGenZDemorouteSzenenbilder} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={DEMOROUTE_SZENENBILDER.length} />
				<Composition id="FrankfurtErklaertGenZDemoroute-Infografik" component={FrankfurtErklaertGenZDemorouteInfografik} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={1} />
				{/* Format B #30 – Zeil-Krawalle: erster Tatverdächtiger abgeschoben, was wird aus dem Strafverfahren? (Recherchestand 09.12.2026), FrankfurtRedNews; Sonderausnahme ≤ 75 s (Information 60 s nach der Begrüßung), Audio Engine V1 */}
				<Composition
					id="FrankfurtErklaertAbschiebungZeil"
					component={FrankfurtErklaertAbschiebungZeil}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={2250}
					schema={erklaertZeilSchema}
					defaultProps={erklaertZeilDefaultProps}
					calculateMetadata={calculateErklaertZeilMetadata}
				/>
				<Still id="FrankfurtErklaertAbschiebungZeil-Cover" component={FrankfurtErklaertAbschiebungZeilCover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaertAbschiebungZeil-CoverVorschau" component={FrankfurtErklaertAbschiebungZeilCoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertAbschiebungZeil-OverlayCheck" component={FrankfurtErklaertAbschiebungZeilOverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertAbschiebungZeil-QuellenCheck" component={FrankfurtErklaertAbschiebungZeilSourceCheck} width={ZEIL_SOURCE_CHECK_SIZE.width} height={ZEIL_SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertAbschiebungZeil-Szenenbilder" component={FrankfurtErklaertAbschiebungZeilSzenenbilder} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={ZEIL_SZENENBILDER.length} />
				{/* Format B #29 – Weniger Alkohol, aber mehr Krankenhausfälle? DAK/HSL 2025 (Recherchestand 08.12.2026), FrankfurtRedNews; verlängerte Sonderausgabe ≤ 80 s (Information ≈ 70 s nach der Begrüßung) */}
				<Composition
					id="FrankfurtErklaertAlkoholKlinik"
					component={FrankfurtErklaertAlkoholKlinik}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={2400}
					schema={erklaertKlinikSchema}
					defaultProps={erklaertKlinikDefaultProps}
					calculateMetadata={calculateErklaertKlinikMetadata}
				/>
				<Still id="FrankfurtErklaertAlkoholKlinik-Cover" component={FrankfurtErklaertAlkoholKlinikCover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaertAlkoholKlinik-CoverVorschau" component={FrankfurtErklaertAlkoholKlinikCoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertAlkoholKlinik-OverlayCheck" component={FrankfurtErklaertAlkoholKlinikOverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertAlkoholKlinik-QuellenCheck" component={FrankfurtErklaertAlkoholKlinikSourceCheck} width={KLINIK_SOURCE_CHECK_SIZE.width} height={KLINIK_SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertAlkoholKlinik-Szenenbilder" component={FrankfurtErklaertAlkoholKlinikSzenenbilder} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={KLINIK_SZENENBILDER.length} />
				<Composition id="FrankfurtErklaertAlkoholKlinik-Infografik" component={FrankfurtErklaertAlkoholKlinikInfografik} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={1} />
				{/* Format B #28 – Frankfurts Jugend 2002 vs. 2026, MoSyD 2025/26 (Recherchestand 07.12.2026), FrankfurtRedNews; verlängerte Sonderausgabe ≤ 80 s (Information ≈ 69,5 s nach der Begrüßung) */}
				<Composition
					id="FrankfurtErklaertMosydJugend"
					component={FrankfurtErklaertMosydJugend}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={2400}
					schema={erklaertJugendSchema}
					defaultProps={erklaertJugendDefaultProps}
					calculateMetadata={calculateErklaertJugendMetadata}
				/>
				<Still id="FrankfurtErklaertMosydJugend-Cover" component={FrankfurtErklaertMosydJugendCover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaertMosydJugend-CoverVorschau" component={FrankfurtErklaertMosydJugendCoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertMosydJugend-OverlayCheck" component={FrankfurtErklaertMosydJugendOverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertMosydJugend-QuellenCheck" component={FrankfurtErklaertMosydJugendSourceCheck} width={JUGEND_SOURCE_CHECK_SIZE.width} height={JUGEND_SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertMosydJugend-Szenenbilder" component={FrankfurtErklaertMosydJugendSzenenbilder} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={JUGEND_SZENENBILDER.length} />
				<Composition id="FrankfurtErklaertMosydJugend-Infografik" component={FrankfurtErklaertMosydJugendInfografik} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={1} />
				{/* Format B #27 – Eintracht-Fanzine wird zum Fall für die Justiz (Recherchestand 05.12.2026), FrankfurtRedNews; Sonderausnahme ≤ 75 s (Informationsteil 60 s nach der Begrüßung) */}
				<Composition
					id="FrankfurtErklaertEintrachtFanzine"
					component={FrankfurtErklaertEintrachtFanzine}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={2250}
					schema={erklaertFanzineSchema}
					defaultProps={erklaertFanzineDefaultProps}
					calculateMetadata={calculateErklaertFanzineMetadata}
				/>
				<Still id="FrankfurtErklaertEintrachtFanzine-Cover" component={FrankfurtErklaertEintrachtFanzineCover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaertEintrachtFanzine-CoverVorschau" component={FrankfurtErklaertEintrachtFanzineCoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertEintrachtFanzine-OverlayCheck" component={FrankfurtErklaertEintrachtFanzineOverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertEintrachtFanzine-QuellenCheck" component={FrankfurtErklaertEintrachtFanzineSourceCheck} width={SOURCE_CHECK_SIZE.width} height={SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertEintrachtFanzine-Szenenbilder" component={FrankfurtErklaertEintrachtFanzineSzenenbilder} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={FANZINE_SZENENBILDER.length} />
				{/* Format B #26 – Gen Z regelt: Bundesweite Konferenz in Frankfurt / Generation Aufbruch (Recherchestand 04.12.2026), FrankfurtRedNews; verlängerte Sonderausgabe ≤ 80 s (edition) */}
				<Composition
					id="FrankfurtErklaertGenZKonferenz"
					component={FrankfurtErklaertGenZKonferenz}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={2400}
					schema={erklaertKonferenzSchema}
					defaultProps={erklaertKonferenzDefaultProps}
					calculateMetadata={calculateErklaertKonferenzMetadata}
				/>
				<Still id="FrankfurtErklaertGenZKonferenz-Cover" component={FrankfurtErklaertGenZKonferenzCover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaertGenZKonferenz-CoverVorschau" component={FrankfurtErklaertGenZKonferenzCoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertGenZKonferenz-OverlayCheck" component={FrankfurtErklaertGenZKonferenzOverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertGenZKonferenz-QuellenCheck" component={FrankfurtErklaertGenZKonferenzSourceCheck} width={SOURCE_CHECK_SIZE.width} height={SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertGenZKonferenz-Szenenbilder" component={FrankfurtErklaertGenZKonferenzSzenenbilder} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={KONFERENZ_SZENENBILDER.length} />
				{/* Format B #25 – Erneute Explosion Berger Straße / Violence as a Service (Recherchestand 03.12.2026), FrankfurtRedNews; verlängerte Sonderausgabe ≤ 80 s (edition) */}
				<Composition
					id="FrankfurtErklaertExplosionBerger"
					component={FrankfurtErklaertExplosionBerger}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={2400}
					schema={erklaertExplosionSchema}
					defaultProps={erklaertExplosionDefaultProps}
					calculateMetadata={calculateErklaertExplosionMetadata}
				/>
				<Still id="FrankfurtErklaertExplosionBerger-Cover" component={FrankfurtErklaertExplosionBergerCover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaertExplosionBerger-CoverVorschau" component={FrankfurtErklaertExplosionBergerCoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertExplosionBerger-OverlayCheck" component={FrankfurtErklaertExplosionBergerOverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertExplosionBerger-QuellenCheck" component={FrankfurtErklaertExplosionBergerSourceCheck} width={SOURCE_CHECK_SIZE.width} height={SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertExplosionBerger-Szenenbilder" component={FrankfurtErklaertExplosionBergerSzenenbilder} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={EXPLOSION_SZENENBILDER.length} />
				{/* Format B #24 – Acht Frankfurter Polizisten angeklagt (Recherchestand 02.12.2026), FrankfurtRedNews; verlängerte Sonderausgabe ≤ 80 s */}
				<Composition
					id="FrankfurtErklaertAchtPolizisten"
					component={FrankfurtErklaertAchtPolizisten}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={2400}
					schema={erklaertAchtSchema}
					defaultProps={erklaertAchtDefaultProps}
					calculateMetadata={calculateErklaertAchtMetadata}
				/>
				<Still id="FrankfurtErklaertAchtPolizisten-Cover" component={FrankfurtErklaertAchtPolizistenCover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaertAchtPolizisten-CoverVorschau" component={FrankfurtErklaertAchtPolizistenCoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertAchtPolizisten-OverlayCheck" component={FrankfurtErklaertAchtPolizistenOverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertAchtPolizisten-QuellenCheck" component={FrankfurtErklaertAchtPolizistenSourceCheck} width={SOURCE_CHECK_SIZE.width} height={SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertAchtPolizisten-Szenenbilder" component={FrankfurtErklaertAchtPolizistenSzenenbilder} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={ACHT_SZENENBILDER.length} />
				{/* Format B #23 – Silvester zwei Monate nach Halloween: ausgeweitete Feuerwerksverbotszonen (Recherchestand 01.12.2026), FrankfurtRedNews; Sonderausnahme: 60 s Information + Intro + Outro ≤ 75 s */}
				<Composition
					id="FrankfurtErklaertSilvester"
					component={FrankfurtErklaertSilvester}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={2250}
					schema={erklaertSilvesterSchema}
					defaultProps={erklaertSilvesterDefaultProps}
					calculateMetadata={calculateErklaertSilvesterMetadata}
				/>
				<Still id="FrankfurtErklaertSilvester-Cover" component={FrankfurtErklaertSilvesterCover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaertSilvester-CoverVorschau" component={FrankfurtErklaertSilvesterCoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertSilvester-OverlayCheck" component={FrankfurtErklaertSilvesterOverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertSilvester-QuellenCheck" component={FrankfurtErklaertSilvesterSourceCheck} width={SOURCE_CHECK_SIZE.width} height={SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertSilvester-Szenenbilder" component={FrankfurtErklaertSilvesterSzenenbilder} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={SILVESTER_SZENENBILDER.length} />
				{/* Format B #22 – Gen Z regelt: Nur noch 34 statt 73 Städte? (Recherchestand 30.11.2026), FrankfurtRedNews; Sonderausnahme: 60 s Information + Intro + Outro ≤ 75 s */}
				<Composition
					id="FrankfurtErklaert34Staedte"
					component={FrankfurtErklaert34Staedte}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={2250}
					schema={erklaert34Schema}
					defaultProps={erklaert34DefaultProps}
					calculateMetadata={calculateErklaert34Metadata}
				/>
				<Still id="FrankfurtErklaert34Staedte-Cover" component={FrankfurtErklaert34StaedteCover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaert34Staedte-CoverVorschau" component={FrankfurtErklaert34StaedteCoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaert34Staedte-OverlayCheck" component={FrankfurtErklaert34StaedteOverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaert34Staedte-QuellenCheck" component={FrankfurtErklaert34StaedteSourceCheck} width={SOURCE_CHECK_SIZE.width} height={SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaert34Staedte-Szenenbilder" component={FrankfurtErklaert34StaedteSzenenbilder} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={STAEDTE_SZENENBILDER.length} />
				{/* Format B #21 – Christmas Edition: Frankfurts Weihnachtsmärkte 2026 (Recherchestand 28.11.2026), FrankfurtRedNews; Sonderausgabe ≤ 80 s */}
				<Composition
					id="FrankfurtErklaertWeihnachtsmaerkte"
					component={FrankfurtErklaertWeihnachtsmaerkte}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={2400}
					schema={erklaertXmasSchema}
					defaultProps={erklaertXmasDefaultProps}
					calculateMetadata={calculateErklaertXmasMetadata}
				/>
				<Still id="FrankfurtErklaertWeihnachtsmaerkte-Cover" component={FrankfurtErklaertWeihnachtsmaerkteCover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaertWeihnachtsmaerkte-CoverVorschau" component={FrankfurtErklaertWeihnachtsmaerkteCoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertWeihnachtsmaerkte-OverlayCheck" component={FrankfurtErklaertWeihnachtsmaerkteOverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertWeihnachtsmaerkte-QuellenCheck" component={FrankfurtErklaertWeihnachtsmaerkteSourceCheck} width={SOURCE_CHECK_SIZE.width} height={SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertWeihnachtsmaerkte-Szenenbilder" component={FrankfurtErklaertWeihnachtsmaerkteSzenenbilder} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={XMAS_SZENENBILDER.length} />
				{/* Format B #20 – Eine Woche nach den Gen-Z-Protesten: Ermittlungen in sechs Städten + bundesweites Dashboard (Recherchestand 27.11.2026), FrankfurtRedNews; verlängerte Sonderausgabe ≤ 80 s */}
				<Composition
					id="FrankfurtErklaertEineWocheDanach"
					component={FrankfurtErklaertEineWocheDanach}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={2400}
					schema={erklaertWocheSchema}
					defaultProps={erklaertWocheDefaultProps}
					calculateMetadata={calculateErklaertWocheMetadata}
				/>
				<Still id="FrankfurtErklaertEineWocheDanach-Cover" component={FrankfurtErklaertEineWocheDanachCover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaertEineWocheDanach-CoverVorschau" component={FrankfurtErklaertEineWocheDanachCoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertEineWocheDanach-OverlayCheck" component={FrankfurtErklaertEineWocheDanachOverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertEineWocheDanach-QuellenCheck" component={FrankfurtErklaertEineWocheDanachSourceCheck} width={SOURCE_CHECK_SIZE.width} height={SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertEineWocheDanach-Infografik" component={FrankfurtErklaertEineWocheDanachInfografik} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={1} />
				{/* Format B #19 – Frankfurt macht Bus und Bahn kostenlos (12./19.12.), ausgerechnet am Gen-Z-Protesttag (Stand 26.11.2026), FrankfurtRedNews; Längen-Ausnahme ≤ 66 s */}
				<Composition
					id="FrankfurtErklaertGratisNahverkehr"
					component={FrankfurtErklaertGratisNahverkehr}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1980}
					schema={erklaertGratisSchema}
					defaultProps={erklaertGratisDefaultProps}
					calculateMetadata={calculateErklaertGratisMetadata}
				/>
				<Still id="FrankfurtErklaertGratisNahverkehr-Cover" component={FrankfurtErklaertGratisNahverkehrCover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaertGratisNahverkehr-CoverVorschau" component={FrankfurtErklaertGratisNahverkehrCoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertGratisNahverkehr-OverlayCheck" component={FrankfurtErklaertGratisNahverkehrOverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertGratisNahverkehr-QuellenCheck" component={FrankfurtErklaertGratisNahverkehrSourceCheck} width={SOURCE_CHECK_SIZE.width} height={SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				{/* Format B #18 – Gen Z regelt Frankfurt: Kritik, Planungstreffen 24.11., Demo 12.12. Gallusanlage (Stand 25.11.2026, 16:40 Uhr), FrankfurtRedNews; Längen-Ausnahme ≤ 66 s */}
				<Composition
					id="FrankfurtErklaertGenZPlanungstreffen"
					component={FrankfurtErklaertGenZPlanungstreffen}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1980}
					schema={erklaertPlanungSchema}
					defaultProps={erklaertPlanungDefaultProps}
					calculateMetadata={calculateErklaertPlanungMetadata}
				/>
				<Still id="FrankfurtErklaertGenZPlanungstreffen-Cover" component={FrankfurtErklaertGenZPlanungstreffenCover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaertGenZPlanungstreffen-CoverVorschau" component={FrankfurtErklaertGenZPlanungstreffenCoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertGenZPlanungstreffen-OverlayCheck" component={FrankfurtErklaertGenZPlanungstreffenOverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertGenZPlanungstreffen-QuellenCheck" component={FrankfurtErklaertGenZPlanungstreffenSourceCheck} width={SOURCE_CHECK_SIZE.width} height={SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				{/* Format B #17 – Zwei Condor-Flüge, Krankheitsfälle (22.11.2026, Stand 23.11.): erste Folge als FrankfurtRedNews; Längen-Ausnahme ≤ 66 s */}
				<Composition
					id="FrankfurtErklaertCondorFluege"
					component={FrankfurtErklaertCondorFluege}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1980}
					schema={erklaertCondorSchema}
					defaultProps={erklaertCondorDefaultProps}
					calculateMetadata={calculateErklaertCondorMetadata}
				/>
				<Still id="FrankfurtErklaertCondorFluege-Cover" component={FrankfurtErklaertCondorFluegeCover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaertCondorFluege-CoverVorschau" component={FrankfurtErklaertCondorFluegeCoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertCondorFluege-OverlayCheck" component={FrankfurtErklaertCondorFluegeOverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaertCondorFluege-QuellenCheck" component={FrankfurtErklaertCondorFluegeSourceCheck} width={SOURCE_CHECK_SIZE.width} height={SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				{/* Format B #16 – Wie geht es weiter? Nächster Protesttag 12.12.2026 (Stand 22.11.2026): Längen-Ausnahme, Informationsteil ≤ 61,5 s + Abo-Aufruf, gesamt ≤ 66 s */}
				<Composition
					id="FrankfurtErklaert12DezemberAusblick"
					component={FrankfurtErklaert12DezemberAusblick}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1980}
					schema={erklaertAusblickSchema}
					defaultProps={erklaertAusblickDefaultProps}
					calculateMetadata={calculateErklaertAusblickMetadata}
				/>
				<Still id="FrankfurtErklaert12DezemberAusblick-Cover" component={FrankfurtErklaert12DezemberAusblickCover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaert12DezemberAusblick-CoverVorschau" component={FrankfurtErklaert12DezemberAusblickCoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaert12DezemberAusblick-OverlayCheck" component={FrankfurtErklaert12DezemberAusblickOverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaert12DezemberAusblick-QuellenCheck" component={FrankfurtErklaert12DezemberAusblickSourceCheck} width={SOURCE_CHECK_SIZE.width} height={SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				{/* Format B #15 – Gen-Z-Proteste in anderen Städten (Nachbetrachtung 20.11., Stand 21.11.2026): hartes Limit 60 s inkl. Abo-Aufruf */}
				<Composition
					id="FrankfurtErklaert20NovemberStaedte"
					component={FrankfurtErklaert20NovemberStaedte}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1800}
					schema={erklaertStaedteSchema}
					defaultProps={erklaertStaedteDefaultProps}
					calculateMetadata={calculateErklaertStaedteMetadata}
				/>
				<Still id="FrankfurtErklaert20NovemberStaedte-Cover" component={FrankfurtErklaert20NovemberStaedteCover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaert20NovemberStaedte-CoverVorschau" component={FrankfurtErklaert20NovemberStaedteCoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaert20NovemberStaedte-OverlayCheck" component={FrankfurtErklaert20NovemberStaedteOverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaert20NovemberStaedte-QuellenCheck" component={FrankfurtErklaert20NovemberStaedteSourceCheck} width={SOURCE_CHECK_SIZE.width} height={SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				{/* Format B #14 – Vorbilanz 20.11.2026 (Stand = letzter Faktencheck, content.ts → STAND): hartes Limit 60 s inkl. Abo-Aufruf, Quellenzeile unter den Untertiteln */}
				<Composition
					id="FrankfurtErklaert20NovemberVorbilanz"
					component={FrankfurtErklaert20NovemberVorbilanz}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1800}
					schema={erklaertVorbilanzSchema}
					defaultProps={erklaertVorbilanzDefaultProps}
					calculateMetadata={calculateErklaertVorbilanzMetadata}
				/>
				<Still id="FrankfurtErklaert20NovemberVorbilanz-Cover" component={FrankfurtErklaert20NovemberVorbilanzCover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaert20NovemberVorbilanz-CoverVorschau" component={FrankfurtErklaert20NovemberVorbilanzCoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaert20NovemberVorbilanz-OverlayCheck" component={FrankfurtErklaert20NovemberVorbilanzOverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaert20NovemberVorbilanz-QuellenCheck" component={FrankfurtErklaert20NovemberVorbilanzSourceCheck} width={SOURCE_CHECK_SIZE.width} height={SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				{/* Format B #13 – Über 2.150 Kontrollen auf der Zeil (Bilanz Innenministerium 18.11.2026): hartes Limit 60 s inkl. Abo-Aufruf, Quellenzeile unter den Untertiteln */}
				<Composition
					id="FrankfurtErklaert2150Kontrollen"
					component={FrankfurtErklaert2150Kontrollen}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1800}
					schema={erklaertKontrollenSchema}
					defaultProps={erklaertKontrollenDefaultProps}
					calculateMetadata={calculateErklaertKontrollenMetadata}
				/>
				<Still id="FrankfurtErklaert2150Kontrollen-Cover" component={FrankfurtErklaert2150KontrollenCover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaert2150Kontrollen-CoverVorschau" component={FrankfurtErklaert2150KontrollenCoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaert2150Kontrollen-OverlayCheck" component={FrankfurtErklaert2150KontrollenOverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaert2150Kontrollen-QuellenCheck" component={FrankfurtErklaert2150KontrollenSourceCheck} width={SOURCE_CHECK_SIZE.width} height={SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				{/* Format B #12 – 73 Städte – ein Protesttag! (Stand 19.11.2026, 14 Uhr): hartes Limit 60 s inkl. Abo-Aufruf, erste Folge mit Quellenzeile UNTER den Untertiteln */}
				<Composition
					id="FrankfurtErklaert20NovemberBundesweit"
					component={FrankfurtErklaert20NovemberBundesweit}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1800}
					schema={erklaertBundesweitSchema}
					defaultProps={erklaertBundesweitDefaultProps}
					calculateMetadata={calculateErklaertBundesweitMetadata}
				/>
				<Still id="FrankfurtErklaert20NovemberBundesweit-Cover" component={FrankfurtErklaert20NovemberBundesweitCover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaert20NovemberBundesweit-CoverVorschau" component={FrankfurtErklaert20NovemberBundesweitCoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaert20NovemberBundesweit-OverlayCheck" component={FrankfurtErklaert20NovemberBundesweitOverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaert20NovemberBundesweit-QuellenCheck" component={FrankfurtErklaert20NovemberBundesweitSourceCheck} width={SOURCE_CHECK_SIZE.width} height={SOURCE_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				{/* Format B #11 – Frankfurt morgen: Diese Bahnen sind betroffen! (Stand VGF 18.11.2026, 14 Uhr): hartes Limit 60 s inkl. Abo-Aufruf, Kopfzeile symmetrisch oben */}
				<Composition
					id="FrankfurtErklaert20NovemberOepnv"
					component={FrankfurtErklaert20NovemberOepnv}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1800}
					schema={erklaertOepnvSchema}
					defaultProps={erklaertOepnvDefaultProps}
					calculateMetadata={calculateErklaertOepnvMetadata}
				/>
				<Still id="FrankfurtErklaert20NovemberOepnv-Cover" component={FrankfurtErklaert20NovemberOepnvCover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaert20NovemberOepnv-CoverVorschau" component={FrankfurtErklaert20NovemberOepnvCoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaert20NovemberOepnv-OverlayCheck" component={FrankfurtErklaert20NovemberOepnvOverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				{/* Format B #10 – Gen-Z-Demo am 20.11. geändert! (Stand 18.11.2026, 15:28 Uhr): hartes Limit 60 s inkl. Abo-Aufruf, Kopfzeile symmetrisch oben */}
				<Composition
					id="FrankfurtErklaert20NovemberDemoUpdate"
					component={FrankfurtErklaert20NovemberDemoUpdate}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1800}
					schema={erklaertDemoUpdateSchema}
					defaultProps={erklaertDemoUpdateDefaultProps}
					calculateMetadata={calculateErklaertDemoUpdateMetadata}
				/>
				<Still id="FrankfurtErklaert20NovemberDemoUpdate-Cover" component={FrankfurtErklaert20NovemberDemoUpdateCover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaert20NovemberDemoUpdate-CoverVorschau" component={FrankfurtErklaert20NovemberDemoUpdateCoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaert20NovemberDemoUpdate-OverlayCheck" component={FrankfurtErklaert20NovemberDemoUpdateOverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				{/* Format B #09 – 4 Proteste, 1 Freitag (Frankfurt 20.11.2026, Stand 17.11.): Serien-Overlay oben rechts; Längen-Ausnahme Info ≤ 61,5 s + Abo-Aufruf, ≤ 64 s */}
				<Composition
					id="FrankfurtErklaert20NovemberDreiProteste"
					component={FrankfurtErklaert20NovemberDreiProteste}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1920}
					schema={erklaert20NovemberSchema}
					defaultProps={erklaert20NovemberDefaultProps}
					calculateMetadata={calculateErklaert20NovemberMetadata}
				/>
				<Still id="FrankfurtErklaert20NovemberDreiProteste-Cover" component={FrankfurtErklaert20NovemberDreiProtesteCover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaert20NovemberDreiProteste-CoverVorschau" component={FrankfurtErklaert20NovemberDreiProtesteCoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				<Composition id="FrankfurtErklaert20NovemberDreiProteste-OverlayCheck" component={FrankfurtErklaert20NovemberDreiProtesteOverlayCheck} width={OVERLAY_CHECK_SIZE.width} height={OVERLAY_CHECK_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				{/* Format B #08 – Nur 13 Demonstranten? (Frankfurt 14.11.2026, Stand 16.11.): Längen-Ausnahme Info ≤ 61,5 s + Abo-Aufruf, ≤ 64 s */}
				<Composition
					id="FrankfurtErklaert13Demonstranten"
					component={FrankfurtErklaert13Demonstranten}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1920}
					schema={erklaert13DemonstrantenSchema}
					defaultProps={erklaert13DemonstrantenDefaultProps}
					calculateMetadata={calculateErklaert13DemonstrantenMetadata}
				/>
				<Still id="FrankfurtErklaert13Demonstranten-Cover" component={FrankfurtErklaert13DemonstrantenCover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaert13Demonstranten-CoverVorschau" component={FrankfurtErklaert13DemonstrantenCoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				{/* Format B #07 – Gen Z regelt, Phase 2 (Proteste 14.11.2026, Stand 15.11.): hartes Limit 60 s inkl. Abo-Aufruf */}
				<Composition
					id="FrankfurtErklaertGenZPhase2"
					component={FrankfurtErklaertGenZPhase2}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1800}
					schema={erklaertGenZPhase2Schema}
					defaultProps={erklaertGenZPhase2DefaultProps}
					calculateMetadata={calculateErklaertGenZPhase2Metadata}
				/>
				<Still id="FrankfurtErklaertGenZPhase2-Cover" component={FrankfurtErklaertGenZPhase2Cover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaertGenZPhase2-CoverVorschau" component={FrankfurtErklaertGenZPhase2CoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				{/* Format B – Sondervideo 14.11.2026: Doch eine Gen-Z-Demo? Längen-Ausnahme (Info ≤ 61,5 s + Abo-Aufruf, ≤ 66 s) */}
				<Composition
					id="FrankfurtErklaert14November"
					component={FrankfurtErklaert14November}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1980}
					schema={erklaert14NovemberSchema}
					defaultProps={erklaert14NovemberDefaultProps}
					calculateMetadata={calculateErklaert14NovemberMetadata}
				/>
				<Still id="FrankfurtErklaert14November-Cover" component={FrankfurtErklaert14NovemberCover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaert14November-CoverVorschau" component={FrankfurtErklaert14NovemberCoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				{/* Format B #05 – 76 Fragen, Teil 4: vier weitere Antworten; begründete Längen-Ausnahme (Info ≤ 61,5 s + Abo-Aufruf, ≤ 66 s) */}
				<Composition
					id="FrankfurtErklaert76FragenTeil4"
					component={FrankfurtErklaert76FragenTeil4}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1980}
					schema={erklaert76Teil4Schema}
					defaultProps={erklaert76Teil4DefaultProps}
					calculateMetadata={calculateErklaert76Teil4Metadata}
				/>
				<Still id="FrankfurtErklaert76FragenTeil4-Cover" component={FrankfurtErklaert76FragenTeil4Cover} width={VIDEO.width} height={VIDEO.height} />
				<Composition id="FrankfurtErklaert76FragenTeil4-CoverVorschau" component={FrankfurtErklaert76FragenTeil4CoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				{/* Format B #04 – 76 Fragen, Teil 3: Was ist immer noch offen? (12.11.2026), Titelbild tiefer (COVER_ZONE), max. 1.800 Frames */}
				<Composition
					id="FrankfurtErklaert76FragenTeil3"
					component={FrankfurtErklaert76FragenTeil3}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1800}
					schema={erklaert76Teil3Schema}
					defaultProps={erklaert76Teil3DefaultProps}
					calculateMetadata={calculateErklaert76Teil3Metadata}
				/>
				<Still id="FrankfurtErklaert76FragenTeil3-Cover" component={FrankfurtErklaert76FragenTeil3Cover} width={VIDEO.width} height={VIDEO.height} />
				{/* Prüfbogen Titelbild (eigene Komposition mit 30 fps, damit der eingebettete Videoframe echte Federn/Timings hat) */}
				<Composition id="FrankfurtErklaert76FragenTeil3-CoverVorschau" component={FrankfurtErklaert76FragenTeil3CoverVorschau} width={COVER_PREVIEW_SIZE.width} height={COVER_PREVIEW_SIZE.height} fps={VIDEO.fps} durationInFrames={1} />
				{/* Format B #03 – 76 Fragen, Teil 2: erste Antworten (11.11.2026), Titelbild im Video, max. 1.800 Frames */}
				<Composition
					id="FrankfurtErklaert76FragenTeil2"
					component={FrankfurtErklaert76FragenTeil2}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1800}
					schema={erklaert76Teil2Schema}
					defaultProps={erklaert76Teil2DefaultProps}
					calculateMetadata={calculateErklaert76Teil2Metadata}
				/>
				<Still id="FrankfurtErklaert76FragenTeil2-Cover" component={FrankfurtErklaert76FragenTeil2Cover} width={VIDEO.width} height={VIDEO.height} />
				{/* Format B #02 – 76 Fragen nach der Krawallnacht (Innenausschuss 10.11.2026), max. 1.800 Frames */}
				<Composition
					id="FrankfurtErklaert76Fragen"
					component={FrankfurtErklaert76Fragen}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1800}
					schema={erklaert76Schema}
					defaultProps={erklaert76DefaultProps}
					calculateMetadata={calculateErklaert76Metadata}
				/>
				<Still id="FrankfurtErklaert76Fragen-Cover" component={FrankfurtErklaert76FragenCover} width={VIDEO.width} height={VIDEO.height} />
				{/* Format B „Frankfurt erklärt in 60 Sekunden“ #01 – Nur gefilmt – trotzdem Ärger? (max. 1.800 Frames) */}
				<Composition
					id="FrankfurtErklaertDemoFilmen"
					component={FrankfurtErklaertDemoFilmen}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1800}
					schema={erklaertDemoFilmenSchema}
					defaultProps={erklaertDemoFilmenDefaultProps}
					calculateMetadata={calculateErklaertDemoFilmenMetadata}
				/>
				<Still id="FrankfurtErklaertDemoFilmen-Cover" component={FrankfurtErklaertDemoFilmenCover} width={VIDEO.width} height={VIDEO.height} />
				{/* Polizeikontrollen auf der Zeil – musst du dein Handy zeigen? */}
				<Composition
					id="FrankfurtPoliceRights"
					component={FrankfurtPoliceRights}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={3900}
					schema={policeRightsSchema}
					defaultProps={policeRightsDefaultProps}
					calculateMetadata={calculatePoliceRightsMetadata}
				/>
				<Still id="FrankfurtPoliceRights-Cover" component={FrankfurtPoliceRightsCover} width={VIDEO.width} height={VIDEO.height} />
				{/* Ausblick: Frankfurt am 20. November – wieder Eskalation? */}
				<Composition
					id="FrankfurtNov20Forecast"
					component={FrankfurtNov20Forecast}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={3300}
					schema={nov20Schema}
					defaultProps={nov20DefaultProps}
					calculateMetadata={calculateNov20Metadata}
				/>
				<Still id="FrankfurtNov20Forecast-Cover" component={FrankfurtNov20Cover} width={VIDEO.width} height={VIDEO.height} />
				{/* PREMIUM-Fassung: neue Bildebene, Ton/Timing/Untertitel unverändert aus FrankfurtNov20Forecast */}
				<Composition
					id="FrankfurtNov20ForecastPremium"
					component={FrankfurtNov20ForecastPremium}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={3300}
					schema={nov20Schema}
					defaultProps={nov20DefaultProps}
					calculateMetadata={calculateNov20Metadata}
				/>
				<Still id="FrankfurtNov20ForecastPremium-Cover" component={FrankfurtNov20PremiumCover} width={VIDEO.width} height={VIDEO.height} />
				{/* Neufassung der unveröffentlichten Folge 1: Wie Frankfurt weltweit Schlagzeilen machte */}
				<Composition
					id="FrankfurtWorldwide"
					component={FrankfurtWorldwide}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={3000}
					schema={worldwideSchema}
					defaultProps={worldwideDefaultProps}
					calculateMetadata={calculateWorldwideMetadata}
				/>
				<Still id="FrankfurtWorldwide-Cover" component={FrankfurtWorldwideCover} width={VIDEO.width} height={VIDEO.height} />
				{/* Folge 1 (Sicherung, unveröffentlicht) */}
				<Composition
					id="FrankfurtHeadlines"
					component={FrankfurtHeadlines}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={600}
					schema={frankfurtSchema}
					defaultProps={frankfurtDefaultProps}
					calculateMetadata={calculateFrankfurtMetadata}
				/>
				<Still id="FrankfurtHeadlines-Cover" component={FrankfurtCover} width={VIDEO.width} height={VIDEO.height} />
				{/* Folge 2: beschädigte und geplünderte Geschäfte */}
				<Composition
					id="FrankfurtShops"
					component={FrankfurtShops}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1800}
					schema={shopsSchema}
					defaultProps={shopsDefaultProps}
					calculateMetadata={calculateShopsMetadata}
				/>
				<Still id="FrankfurtShops-Cover" component={FrankfurtShopsCover} width={VIDEO.width} height={VIDEO.height} />
				{/* Folge 3: Wann geht es in Frankfurt weiter? (14./20./21. November) */}
				<Composition
					id="FrankfurtNextDemo"
					component={FrankfurtNextDemo}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={1900}
					schema={nextDemoSchema}
					defaultProps={nextDemoDefaultProps}
					calculateMetadata={calculateNextDemoMetadata}
				/>
				<Still id="FrankfurtNextDemo-Cover" component={FrankfurtNextDemoCover} width={VIDEO.width} height={VIDEO.height} />
			</Folder>
			<Folder name="Bibliothek">
				<Composition
					id="ComponentShowcase"
					component={ComponentShowcase}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={SHOWCASE_DURATION}
				/>
			</Folder>
			{/* Frankfurt World 2.0 – Qualitätskontrolle (Showcase, Kameratest, Vergleichsbilder), nicht zur Veröffentlichung */}
			<Folder name="FrankfurtWorld">
				<Composition id="FrankfurtWorld-Showcase" component={FrankfurtWorldShowcase} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={SHOWCASE_FRAMES} />
				<Composition id="FrankfurtWorld-CameraTest" component={FrankfurtWorldCameraTest} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={TEIL_1 + TEIL_2} />
				{/* Kopiervorlage für neue Folgen: Einstieg, durchgehende Fahrt über einen Schnitt, Abschluss (mit Sicherheitszonen) */}
				<Composition id="WeltVorlage" component={WeltVorlage} width={VIDEO.width} height={VIDEO.height} fps={VIDEO.fps} durationInFrames={VORLAGE_FRAMES} />
				<Still id="FrankfurtWorld-BeforeAfter" component={WorldBeforeAfter} {...VORHER_NACHHER_SIZE} />
				<Still id="FrankfurtWorld-Skyline" component={WorldSkyline} {...SKYLINE_SIZE} />
				<Still id="FrankfurtWorld-Mainufer" component={WorldMainufer} {...UFER_SIZE} />
				<Still id="FrankfurtWorld-Landmarks" component={WorldLandmarks} {...WAHR_SIZE} />
				<Still id="FrankfurtWorld-Lighting" component={WorldLighting} {...LICHT_SIZE} />
			</Folder>
			{/* FrankfurtRedNews Audio Engine V1 – Vergleichs-Demo (gleiche Bilder aus #29, Sprachausschnitte aus #29, nicht zur Veröffentlichung) */}
			<Folder name="AudioEngine">
				<Composition
					id="AudioDemo-Legacy"
					component={AudioDemoLegacy}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={900}
					schema={audioDemoSchema}
					defaultProps={audioDemoDefaultProps}
					calculateMetadata={calculateAudioDemoLegacyMetadata}
				/>
				<Composition
					id="AudioDemo-V1"
					component={AudioDemoV1}
					width={VIDEO.width}
					height={VIDEO.height}
					fps={VIDEO.fps}
					durationInFrames={900}
					schema={audioDemoSchema}
					defaultProps={audioDemoDefaultProps}
					calculateMetadata={calculateAudioDemoV1Metadata}
				/>
			</Folder>
		</>
	);
};
