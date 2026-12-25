import { useEffect, useRef } from 'react';

const average = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : null);

// Every star is one real reading: left to right is time, height is pulse,
// size is breathing rate. Missing values are never filled in.
export const Constellation = ({ samples, onRestart }) => {
  const canvasRef = useRef(null);
  const pulses = samples.map((s) => s.pulse).filter(Boolean);
  const breaths = samples.map((s) => s.breathing).filter(Boolean);
  const pulse = average(pulses);
  const breathing = average(breaths);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const { width: w, height: h } = canvas;
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#050a1c');
    sky.addColorStop(1, '#22325c');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    const min = Math.min(...pulses);
    const span = Math.max(Math.max(...pulses) - min, 8);
    const stars = samples.map((s, i) => ({
      x: 90 + (i / Math.max(samples.length - 1, 1)) * (w - 180),
      y: s.pulse ? h * 0.7 - ((s.pulse - min) / span) * h * 0.4 : h * 0.5,
      r: s.breathing ? 3 + Math.min(s.breathing, 30) / 4 : 4,
    }));

    ctx.strokeStyle = 'rgba(180,205,255,0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    stars.forEach((s, i) => (i ? ctx.lineTo(s.x, s.y) : ctx.moveTo(s.x, s.y)));
    ctx.stroke();

    for (const s of stars) {
      const glow = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 4);
      glow.addColorStop(0, '#fff6da');
      glow.addColorStop(0.3, 'rgba(255,214,140,0.55)');
      glow.addColorStop(1, 'rgba(255,214,140,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * 4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#f4ecd8';
    ctx.font = '44px "Cormorant Garamond", serif';
    ctx.fillText('Your sky tonight', w / 2, 80);
    ctx.font = '22px Inter, sans-serif';
    ctx.fillStyle = 'rgba(244,236,216,0.75)';
    const parts = [pulse && `pulse ${Math.round(pulse)} BPM`, breathing && `breathing ${breathing.toFixed(1)} per minute`].filter(Boolean);
    ctx.fillText(`Average ${parts.join('  ·  ')}`, w / 2, h - 50);
  });

  const save = () => {
    const link = document.createElement('a');
    link.download = 'serein-sky.png';
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="panel">
      <canvas ref={canvasRef} width={1200} height={675} className="sky" />
      <p className="note">Each star is one reading: left to right is time, height is pulse, size is breathing rate. Not a medical measurement.</p>
      <div className="row">
        <button onClick={save}>Save my sky</button>
        <button className="quiet" onClick={onRestart}>Begin again</button>
      </div>
    </div>
  );
};
