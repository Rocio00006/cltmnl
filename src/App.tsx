import { useState } from 'react';
import Intro    from './components/Intro/Intro';
import Memories from './components/Memories/Memories';
import Letter   from './components/Letter/Letter';
import Music    from './components/Music/Music';
import Locket   from './components/Locket/Locket';
import Ending   from './components/Ending/Ending';

type Stage = 'intro' | 'memories' | 'letter' | 'music' | 'locket' | 'ending';

export default function App() {
  const [stage, setStage] = useState<Stage>('intro');

  return (
    <>
      {stage === 'intro' && (
        <Intro onSuccess={() => setStage('memories')} />
      )}
      {stage === 'memories' && (
        <Memories
          onNext={() => setStage('letter')}
          onBack={() => setStage('intro')}
        />
      )}
      {stage === 'letter' && (
        <Letter
          onNext={() => setStage('music')}
          onBack={() => setStage('memories')}
        />
      )}
      {stage === 'music' && (
        <Music
          onNext={() => setStage('locket')}
          onBack={() => setStage('letter')}
        />
      )}
      {stage === 'locket' && (
        <Locket
          onNext={() => setStage('ending')}
          onBack={() => setStage('music')}
        />
      )}
      {stage === 'ending' && (
        <Ending onRestart={() => setStage('intro')} />
      )}
    </>
  );
}
