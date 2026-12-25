import { useEffect, useRef } from 'react';

const W = 1280;
const H = 720;

// Soft glow drawn once and reused: far cheaper than canvas shadows
const makeGlow = (rgb) => {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, `rgba(${rgb},1)`);
  grad.addColorStop(0.25, `rgba(${rgb},0.45)`);
  grad.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return c;
};

const seeded = (i) => {
  const x = Math.sin(i * 127.1) * 43758.5453;
  return x - Math.floor(x);
};

const makeForest = () => {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const g = c.getContext('2d');
  const layer = (color, base, height, count, seed) => {
    g.fillStyle = color;
    for (let i = 0; i < count; i++) {
      const x = (i / count) * W + seeded(i + seed) * 60 - 30;
      // Leave a clearing in the middle for the lantern
      const clearing = Math.min(1, 0.25 + Math.abs(x - W / 2) / 420);
      const h = height * (0.6 + seeded(i + seed + 9) * 0.7) * clearing;
      const w = h * 0.34;
      for (let t = 0; t < 4; t++) {
        const top = base - h + (t * h) / 5;
        const half = (w / 2) * (0.45 + t * 0.22);
        g.beginPath();
        g.moveTo(x, top);
        g.lineTo(x + half, top + h * 0.42);
        g.lineTo(x - half, top + h * 0.42);
        g.fill();
      }
    }
    g.fillRect(0, base - 4, W, H - base + 4);
  };
  layer('#16294a', 560, 190, 34, 1);
  layer('#0f1d36', 620, 280, 22, 40);
  layer('#081022', 690, 380, 13, 80);
  return c;
};

export const NightScene = ({ signals, progress }) => {
  const canvasRef = useRef(null);
  const liveRef = useRef({ signals, progress });

  useEffect(() => {
    liveRef.current = { signals, progress };
  }, [signals, progress]);

  useEffect(() => {
    const ctx = canvasRef.current.getContext('2d');
    const forest = makeForest();
    const warm = makeGlow('255,186,92');
    const gold = makeGlow('214,255,150');
    const moon = makeGlow('190,210,255');
    let frame;
    let last = 0;
    let beat = 0;
    let breath = 0.35;
    let low = Infinity;
    let high = -Infinity;
    let swell = 0;

    const draw = (time) => {
      frame = requestAnimationFrame(draw);
      if (time - last < 33) return; // 30 fps leaves CPU for measurement
      const dt = Math.min((time - last) / 1000, 0.1);
      last = time;

      const { signals: s, progress: p } = liveRef.current;
      const now = Date.now();
      const chest = s.chestRef.current;

      // Lantern follows the chest; if only the rate is known, it moves at that rate
      let target = 0.25;
      if (now - chest.at < 2000) {
        low = Math.min(chest.value, low + (chest.value - low) * 0.004);
        high = Math.max(chest.value, high - (high - chest.value) * 0.004);
        if (high > low) target = (chest.value - low) / (high - low);
      } else if (now - s.breathingAt < 5000) {
        swell += dt * (s.breathing / 60) * Math.PI * 2;
        target = 0.5 - Math.cos(swell) * 0.5;
      }
      breath += (target - breath) * 0.12;

      const pulsing = now - s.pulseAt < 5000;
      if (pulsing) beat = (beat + (dt * s.pulse) / 60) % 1;
      const thump = pulsing ? Math.exp(-beat * 6) : 0;

      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#050a1c');
      sky.addColorStop(0.7, `rgb(${24 + p * 50},${40 + p * 28},${78 + p * 20})`);
      sky.addColorStop(1, '#0a1226');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      for (let i = 0; i < 150; i++) {
        const twinkle = 0.5 + 0.5 * Math.sin(time / 900 + i);
        ctx.fillStyle = `rgba(220,232,255,${0.15 + twinkle * 0.5 * (0.4 + p * 0.6)})`;
        const size = seeded(i + 3) * 1.8 + 0.4;
        ctx.fillRect(seeded(i) * W, seeded(i + 500) * H * 0.6, size, size);
      }
      ctx.drawImage(moon, 1000, 40, 150, 150);
      ctx.drawImage(forest, 0, 0);

      // Mist clears as the journey goes on
      for (let i = 0; i < 3; i++) {
        const x = ((time / (90 + i * 40) + i * 500) % (W + 900)) - 900;
        ctx.globalAlpha = (1 - p) * 0.16;
        ctx.drawImage(moon, x, 420 + i * 60, 900, 160);
      }

      // Lantern glow grows on the in-breath
      const cx = W / 2;
      const cy = 340;
      const radius = 170 + breath * 290;
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.3 + breath * 0.35;
      ctx.drawImage(warm, cx - radius, cy - radius, radius * 2, radius * 2);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;

      ctx.strokeStyle = '#2b2236';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, 0);
      ctx.lineTo(cx, cy - 92);
      ctx.stroke();

      const rx = 58 + breath * 14;
      const paper = ctx.createRadialGradient(cx, cy + 10, 8, cx, cy, 96);
      paper.addColorStop(0, '#fff3cf');
      paper.addColorStop(0.55, '#ffb65c');
      paper.addColorStop(1, '#c2562f');
      ctx.fillStyle = paper;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, 82, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(120,45,25,0.45)';
      ctx.lineWidth = 1.5;
      for (const k of [0.3, 0.68]) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx * k, 82, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = '#2b2236';
      ctx.fillRect(cx - 30, cy - 92, 60, 14);
      ctx.fillRect(cx - 30, cy + 78, 60, 14);
      ctx.fillRect(cx - 2, cy + 92, 4, 28 + breath * 8);

      // Fireflies arrive with progress and flash on each heartbeat
      const count = Math.round(14 + p * 50);
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < count; i++) {
        const x = seeded(i + 11) * W + Math.sin(time / (1800 + i * 37) + i) * 45;
        const y = 300 + seeded(i + 77) * 360 + Math.cos(time / (1500 + i * 29) + i) * 28;
        const size = 14 + seeded(i + 5) * 12 + thump * 22;
        ctx.globalAlpha = 0.25 + thump * 0.7;
        ctx.drawImage(gold, x - size / 2, y - size / 2, size, size);
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
    };

    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);

  return <canvas ref={canvasRef} width={W} height={H} className="scene" />;
};
