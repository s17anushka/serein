import { useState, useEffect, useRef } from 'react';
import {
  SmartSpectraSDK,
  breathingMetrics,
  cardioMetrics,
} from '@smartspectra/node-sdk/renderer';
import { decodeMetrics } from '@smartspectra/node-sdk/messages';

const latest = (list) => list?.[list.length - 1];

export const useSmartSpectra = (enabled) => {
  // Fast-changing chest movement goes in a ref, so it does not re-render React
  const chestRef = useRef({ value: 0, at: 0 });

  const [signals, setSignals] = useState({
    pulse: 0,
    breathing: 0,
    pulseAt: 0,
    breathingAt: 0,
    stream: null,
    hint: '',
    error: null,
  });

  const [attempt, setAttempt] = useState(0); // bump to restart measuring

  useEffect(() => {
    if (!enabled) return; // the camera stays off until the person agrees
    const update = (patch) => setSignals((prev) => ({ ...prev, ...patch }));
    let sdk;
    let camera;
    let cancelled = false;

    // Deferred so StrictMode's mount/unmount/mount only creates one session
    const timer = setTimeout(async () => {
      const apiKey = import.meta.env.VITE_SMARTSPECTRA_API_KEY;
      if (!apiKey) return update({ error: 'API key missing - check .env' });

      try {
        sdk = new SmartSpectraSDK({
          apiKey,
          requestedMetrics: [...breathingMetrics, ...cardioMetrics], // face metrics were too heavy for real time
        });
        sdk.on('validationStatus', (code, ts, hint) => update({ hint }));
        sdk.on('metrics', (buf) => {
          const m = decodeMetrics(buf);
          const now = Date.now();
          const chest = latest(m.breathing?.upperTrace)?.value;
          if (Number.isFinite(chest)) chestRef.current = { value: chest, at: now };
          const pulse = latest(m.cardio?.pulseRate)?.value;
          const breathing = latest(m.breathing?.rate)?.value;
          update({
            ...(pulse > 0 && { pulse, pulseAt: now }),
            ...(breathing > 0 && { breathing, breathingAt: now }),
            error: null,
          });
        });
        sdk.on('error', (code, message) => {
          console.error('SmartSpectra error', code, message);
          update({ error: message });
        });
        // 640x480 is a quarter of the SDK's default 720p: far less data per frame
        camera = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 }, facingMode: 'user' },
        });
        if (cancelled) return camera.getTracks().forEach((t) => t.stop());
        console.log('Camera settings:', camera.getVideoTracks()[0].getSettings());
        // The SDK locks exposure/white balance/focus once running, which can slow
        // some webcams down. Reporting no capabilities keeps the camera on auto.
        camera.getVideoTracks()[0].getCapabilities = () => ({});

        // Log how many frames really reach the SDK (it needs about 25 per second)
        let frames = 0;
        let since = performance.now();
        sdk.on('frameSentThrough', (sent) => {
          if (sent) frames += 1;
          const seconds = (performance.now() - since) / 1000;
          if (seconds >= 2) {
            console.log('SDK fps:', (frames / seconds).toFixed(1));
            frames = 0;
            since = performance.now();
          }
        });
        sdk.useMediaStream(camera);
        update({ stream: camera, error: null });
        await sdk.start();
      } catch (err) {
        console.error('SmartSpectra init failed:', err);
        update({ error: err.message });
      }
    }, 0);

    return () => {
      cancelled = true;
      clearTimeout(timer);
      sdk?.destroy();
      camera?.getTracks().forEach((t) => t.stop());
      update({ stream: null, pulse: 0, breathing: 0, pulseAt: 0, breathingAt: 0, hint: '' });
    };
  }, [attempt, enabled]);

  const retry = () => {
    setSignals((prev) => ({ ...prev, error: null, hint: '' }));
    setAttempt((n) => n + 1);
  };

  return { ...signals, chestRef, retry };
};
