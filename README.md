# Night Safety Light

One big button that makes you hard to miss when you cross a road at night.

## What it does

**Cross.** Tap the amber globe. The screen goes to full brightness and stays awake, and a voice reminds you which way to look. Stopping takes a hold, so a stray thumb can't switch it off in the road. Optional extras: the flashlight, and a chirp every second.

**Signs.** Full-screen letters for drivers: CROSSING, SLOW DOWN, THANK YOU, or your own words.

**Help.** SOS in Morse with an alarm, a ready-written text with your location, and a pretend phone call.

**Just for fun.** Rainbow, firefly and red & blue lights to play with. Phones showing the same light flash together, because they all follow the clock.

Everything stays on the phone. The light, sounds and signs work with no signal.

## Rules the lights follow

`tests/patterns.test.mjs` checks both of these:

- No light flashes more than three times a second, the usual limit for photosensitive epilepsy.
- Crossing lights never go dark.

## Run it

```
npm install
npm start        # open in Expo Go (SDK 58)
npm test
```

Launcher shortcuts (long-press the icon for Cross, SOS or Pretend call) need a real Android build:

```
npx expo prebuild -p android
cd android && ./gradlew assembleRelease
```

`nightsafety://cross`, `nightsafety://sos` and `nightsafety://call` open the app straight into each one. On an iPhone, a Shortcut that opens `nightsafety://cross` can be set to Back Tap.
