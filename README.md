# Serein

A night in a forest that responds to your body. Your chest movement drives a lantern's light, your pulse makes fireflies flash, and at the end your readings become a constellation you can save.

Built for the Presage SmartSpectra challenge. For relaxation only: not a medical device, no diagnosis or treatment.

## Run it

Needs Node.js 20.19+ and Windows x64, an Apple Silicon Mac, or Linux (glibc 2.35+).

1. Get an API key at https://physiology.presagetech.com/auth/register
2. Create `.env` in this folder: `VITE_SMARTSPECTRA_API_KEY=your_key`
3. `npm install`
4. `npm start`

Sit facing a light, keep still, and give it up to a minute to lock on.

## How the SDK is used

`@smartspectra/node-sdk` runs in an Electron app. `src/hooks/useSmartSpectra.js` requests breathing and cardio metrics and reads pulse rate, breathing rate and the chest breathing trace. Face metrics are off so it stays real time on a laptop.

## Camera, consent and data

- The camera turns on only after you press "I agree, begin" and turns off on the final screen.
- The app does not record, store or upload video. Readings are held in memory and cleared on restart or close.
- The only file written is the constellation image, and only if you choose to save it.
- The SDK contacts Presage servers for access checks and model downloads. See [SmartSpectra telemetry and privacy](https://smartspectra.presagetech.com/docs/telemetry-and-privacy).
- No other AI service is used.

## Credits

React, Vite, Electron and the Presage SmartSpectra SDK.
