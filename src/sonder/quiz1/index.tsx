import {Composition, registerRoot} from 'remotion';
import {Quiz, DAUER} from './Quiz';

/** Sonderproduktion „Wie gut kennst du Frankfurt wirklich?“ Folge 1 – bewusst NICHT in src/Root.tsx registriert (separat vom Standard). */
registerRoot(() => <Composition id="Quiz1" component={Quiz} width={1080} height={1920} fps={30} durationInFrames={DAUER} />);
