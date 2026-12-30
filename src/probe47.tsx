import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {calculateErklaertKraefteMetadata, erklaertKraefteDefaultProps, FrankfurtErklaertGenZSilvesterUpdate30} from './videos/frankfurt-erklaert-genz-silvester-30dez/FrankfurtErklaertGenZSilvesterUpdate30';
import {FrankfurtErklaertGenZSilvesterUpdate30Cover} from './videos/frankfurt-erklaert-genz-silvester-30dez/FrankfurtErklaertGenZSilvesterUpdate30Cover';
registerRoot(() => (<>
<Composition id="V" component={FrankfurtErklaertGenZSilvesterUpdate30} width={1080} height={1920} fps={30} durationInFrames={1100} defaultProps={erklaertKraefteDefaultProps} calculateMetadata={calculateErklaertKraefteMetadata} />
<Composition id="C" component={FrankfurtErklaertGenZSilvesterUpdate30Cover} width={1080} height={1920} fps={30} durationInFrames={1} />
</>));
