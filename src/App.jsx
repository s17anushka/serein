import { useState, useEffect, useRef } from 'react';
import { useSmartSpectra } from './hooks/useSmartSpectra';
import { CameraFeed } from './components/CameraFeed';
import { NightScene } from './components/NightScene';
import { Constellation } from './components/Constellation';

const GOAL_SECONDS = 90; // seconds of live signal needed to finish
const STORY = [
  'Night has settled in the forest. Sit still, and let the lantern find your breath.',
  'Each breath pushes the light a little further into the trees.',
  'The fireflies have heard your heart. They glow when it beats.',
  'The mist is lifting. Above you, a sky is waiting.',
];

export default function App() {
  const [phase, setPhase] = useState('intro'); // intro, journey, sky
  const [seconds, setSeconds] = useState(0);
  const [samples, setSamples] = useState([]);
  const signals = useSmartSpectra(phase === 'journey');
  const latestRef = useRef(signals);

  useEffect(() => {
    latestRef.current = signals;
  }, [signals]);

  useEffect(() => {
    if (phase !== 'journey') return;
    let count = 0;
    const timer = setInterval(() => {
      const s = latestRef.current;
      const pulse = Date.now() - s.pulseAt < 5000 ? s.pulse : null;
      const breathing = Date.now() - s.breathingAt < 5000 ? s.breathing : null;
      if (!pulse && !breathing) return; // time only counts while you are being read
      count += 1;
      setSeconds(count);
      if (count % 3 === 0) setSamples((list) => [...list, { pulse, breathing }]);
      if (count >= GOAL_SECONDS) setPhase('sky');
    }, 1000);
    return () => clearInterval(timer);
  }, [phase]);

  const restart = () => {
    setSeconds(0);
    setSamples([]);
    setPhase('intro');
  };

  const progress = Math.min(seconds / GOAL_SECONDS, 1);
  const fresh = (at) => at > 0;

  if (phase === 'sky') return <Constellation samples={samples} onRestart={restart} />;

  if (phase === 'intro') {
    return (
      <div className="panel">
        <h1>Serein</h1>
        <p className="lead">A lantern that breathes with you. A forest that hears your heart.</p>
        <div className="consent">
          <p>Serein uses your camera to estimate pulse and breathing with the Presage SmartSpectra SDK.</p>
          <p>This app does not record or save video. Readings stay in memory until you close or restart it. The SDK contacts Presage servers to check access; see their telemetry and privacy documentation.</p>
          <p>It is for relaxation only, not medical advice. The camera turns on only when you begin.</p>
        </div>
        <button onClick={() => setPhase('journey')}>I agree, begin</button>
      </div>
    );
  }

  return (
    <div className="stage">
      <NightScene signals={signals} progress={progress} />
      <p className="story">{STORY[Math.min(Math.floor(progress * STORY.length), STORY.length - 1)]}</p>

      <div className="hud">
        <CameraFeed stream={signals.stream} />
        <div className="readings">
          <span>Pulse <b>{fresh(signals.pulseAt) ? Math.round(signals.pulse) : '··'}</b> BPM</span>
          <span>Breathing <b>{fresh(signals.breathingAt) ? signals.breathing.toFixed(1) : '··'}</b> /min</span>
          <div className="bar"><div style={{ width: `${progress * 100}%` }} /></div>
          <small className={signals.error ? 'error' : ''}>
            {signals.error || signals.hint || (seconds ? 'Breathe gently' : 'Listening... this can take up to a minute')}
          </small>
        </div>
        <div className="actions">
          {signals.error && <button onClick={signals.retry}>Try again</button>}
          {samples.length >= 3 && <button className="quiet" onClick={() => setPhase('sky')}>See my sky</button>}
        </div>
      </div>
    </div>
  );
}
