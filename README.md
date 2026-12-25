# 🏮 Serein

**A lantern that breathes with you. A forest that hears your heart.**

Serein is a calm, camera-based biofeedback experience. You sit in a night forest where your own body changes the scene: your breathing moves the light, your heartbeat wakes the fireflies, and your session ends as a constellation you can keep.

Built with the [Presage SmartSpectra SDK](https://smartspectra.presagetech.com/docs/nodejs) for the #presagechallenge.

> Serein is for relaxation only. It is not a medical device and does not diagnose or treat anything.

**Demo video:** _https://youtu.be/5sMxxmstdlY_

## ✨ The experience

| Your body | In the forest |
|---|---|
| Chest movement while breathing | The lantern's glow swells and shrinks. If no movement trace is available, it pulses at your breathing rate. |
| Pulse rate | Fireflies flash in time with it |
| About 90 seconds of live readings | The mist lifts and your sky appears |

At the end, each star is one reading: left to right is time, height is pulse, size is breathing rate. You can save it as a PNG.

The journey only advances while a signal is being read, and missing values are never filled in with made-up numbers.

## 🛠️ Tech stack

- **Presage SmartSpectra Node SDK** (`@smartspectra/node-sdk`) for pulse and breathing
- **Electron** for the desktop app
- **React** and **Vite** for the interface
- **HTML Canvas** for the scene, capped at 30 fps to leave room for measurement

## 🚀 Getting started

### Requirements

- Node.js 20.19 or newer
- A webcam that can deliver at least 25 fps
- Windows x64, an Apple Silicon Mac, or Linux (glibc 2.35+). Intel Macs are not supported.
- A SmartSpectra API key: [register here](https://physiology.presagetech.com/auth/register)

### Install and run

```bash
git clone https://github.com/s17anushka/serein.git
cd serein/serein
npm install
```

Create a `.env` file in the same folder as `package.json`:

```
VITE_SMARTSPECTRA_API_KEY=your_key_here
```

Then start the app:

```bash
npm start       # build and open the app
npm run dev     # development mode
```

The first install downloads the SDK's native files and can take a while. An internet connection is needed when the app runs.

Serein is a desktop app. Opening the Vite address in a normal browser will not measure anything.

### Tips for a good reading

- Face a light source, with no bright window behind you
- Sit still and keep your face and upper chest in view
- Plug in your laptop and close heavy apps
- Allow up to a minute for the first readings

## 🔌 How the SDK is used

```
Camera (640x480) → SmartSpectra renderer SDK → Electron main process
                                                        ↓
              Forest scene ← useSmartSpectra hook ← metrics
```

- `electron/main.cjs` connects the SDK to the app window and limits camera permission to the app's own page.
- `src/hooks/useSmartSpectra.js` requests breathing and cardio metrics, then reads pulse rate, breathing rate and the chest breathing trace.
- Face metrics are turned off so that measurement keeps up in real time on a laptop.
- The camera is left in auto mode to avoid frame rate drops on some webcams.

## 🔒 Camera, consent and data

- The camera turns on only after you press **I agree, begin**, and turns off on the final screen.
- The app does not record, store or upload video.
- Readings stay in memory and are cleared when you restart or close the app.
- The only file saved is your constellation image, and only if you choose to save it.
- The SDK contacts Presage servers for access checks and model downloads. See [SmartSpectra telemetry and privacy](https://smartspectra.presagetech.com/docs/telemetry-and-privacy).
- No other AI service is used.

Your API key is built into the app from `.env`. Do not commit that file or share a build that contains your key.

## 📁 Project structure

```
serein/
├── electron/main.cjs
├── src/
│   ├── App.jsx                  # intro, journey and ending
│   ├── hooks/useSmartSpectra.js # SDK integration
│   └── components/
│       ├── NightScene.jsx       # lantern, fireflies and forest
│       ├── Constellation.jsx    # your sky
│       └── CameraFeed.jsx       # camera preview
└── package.json
```

## 🩺 Troubleshooting

| Message or symptom | What to try |
|---|---|
| Frame rate stayed too low | Add light, close other apps, then press **Try again** |
| API key missing | Check the `.env` file name and location, then restart |
| Readings stay blank | Sit still, improve lighting and wait up to a minute |

## 🙏 Credits

Presage SmartSpectra SDK, Electron, React and Vite. Fonts: Cormorant Garamond and Inter.

Made by [Anushka Singh](https://github.com/s17anushka).