# Rhythm Play MVP Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build the gross-motor-only MVP in Expo React Native with mic-only detection, tutorial, calibration, and 3-minute sessions.

**Architecture:** On-device only. `SignalProcessor` detects peaks/silence from mic metering; `PatternEngine` schedules beats and evaluates timing windows. A simple session FSM drives the UI screens and progression.

**Tech Stack:** Expo (React Native), TypeScript, expo-av, Jest.

---

### Task 1: Scaffold Expo App in `mobile/`

**Files:**
- Create: `mobile/` (Expo project)

**Step 1: Initialize Expo app**

Run:
```bash
npx create-expo-app@latest mobile --template blank-typescript --yes
```
Expected: Expo project created at `mobile/`.

**Step 2: Install dependencies**

Run:
```bash
cd mobile
npx expo install expo-av
```
Expected: `expo-av` added to dependencies.

**Step 3: Verify app runs**

Run:
```bash
npx expo start
```
Expected: Metro starts without errors.

**Step 4: Commit**

```bash
git add mobile
 git commit -m "chore: scaffold expo app"
```

---

### Task 2: Add Base Project Structure

**Files:**
- Create: `mobile/src/data/patterns.ts`
- Create: `mobile/src/modules/signalProcessor.ts`
- Create: `mobile/src/modules/patternEngine.ts`
- Create: `mobile/src/modules/audioCapture.ts`
- Create: `mobile/src/state/sessionState.ts`
- Create: `mobile/src/screens/` (directory)

**Step 1: Create folders**

Run:
```bash
mkdir -p mobile/src/{data,modules,state,screens,components}
```
Expected: directories created.

**Step 2: Add placeholder exports**

Create minimal exports to avoid import errors:
```ts
// mobile/src/modules/signalProcessor.ts
export type PeakEvent = { timestamp: number; amplitude: number };
export type SilenceEvent = { timestamp: number };
```

**Step 3: Commit**

```bash
git add mobile/src
 git commit -m "chore: add base src structure"
```

---

### Task 3: SignalProcessor (TDD)

**Files:**
- Create: `mobile/src/modules/__tests__/signalProcessor.test.ts`
- Modify: `mobile/src/modules/signalProcessor.ts`

**Step 1: Write failing tests**

```ts
// mobile/src/modules/__tests__/signalProcessor.test.ts
import { buildSignalProcessor } from "../signalProcessor";

test("detects peaks above threshold", () => {
  const sp = buildSignalProcessor({ peakThreshold: 0.7, silenceThreshold: 0.1 });
  const events = sp.processSample(0.8, 1000);
  expect(events.peaks.length).toBe(1);
});

test("detects silence below threshold", () => {
  const sp = buildSignalProcessor({ peakThreshold: 0.7, silenceThreshold: 0.1 });
  const events = sp.processSample(0.05, 1000);
  expect(events.silences.length).toBe(1);
});
```

**Step 2: Run tests to verify failure**

Run:
```bash
cd mobile
npm test -- signalProcessor
```
Expected: FAIL (missing `buildSignalProcessor`).

**Step 3: Implement minimal SignalProcessor**

```ts
// mobile/src/modules/signalProcessor.ts
export type PeakEvent = { timestamp: number; amplitude: number };
export type SilenceEvent = { timestamp: number };

export type SignalProcessorConfig = {
  peakThreshold: number;
  silenceThreshold: number;
};

export function buildSignalProcessor(config: SignalProcessorConfig) {
  return {
    processSample(amplitude: number, timestamp: number) {
      const peaks: PeakEvent[] = [];
      const silences: SilenceEvent[] = [];

      if (amplitude >= config.peakThreshold) {
        peaks.push({ timestamp, amplitude });
      }

      if (amplitude <= config.silenceThreshold) {
        silences.push({ timestamp });
      }

      return { peaks, silences };
    },
  };
}
```

**Step 4: Run tests to verify pass**

Run:
```bash
cd mobile
npm test -- signalProcessor
```
Expected: PASS.

**Step 5: Commit**

```bash
git add mobile/src/modules
 git commit -m "feat: add signal processor"
```

---

### Task 4: PatternEngine (TDD)

**Files:**
- Create: `mobile/src/modules/__tests__/patternEngine.test.ts`
- Modify: `mobile/src/modules/patternEngine.ts`

**Step 1: Write failing tests**

```ts
// mobile/src/modules/__tests__/patternEngine.test.ts
import { buildPatternEngine } from "../patternEngine";

test("opens a timing window for each beat", () => {
  const engine = buildPatternEngine({ bpm: 60, windowMs: 250 });
  const windows = engine.getWindows(0, 4);
  expect(windows.length).toBe(4);
});
```

**Step 2: Run tests to verify failure**

Run:
```bash
cd mobile
npm test -- patternEngine
```
Expected: FAIL (missing `buildPatternEngine`).

**Step 3: Implement minimal PatternEngine**

```ts
// mobile/src/modules/patternEngine.ts
export type TimingWindow = { start: number; end: number; beat: number };

export function buildPatternEngine({ bpm, windowMs }: { bpm: number; windowMs: number }) {
  const beatMs = (60_000 / bpm);
  return {
    getWindows(startTime: number, beats: number): TimingWindow[] {
      return Array.from({ length: beats }, (_, i) => ({
        beat: i,
        start: startTime + i * beatMs - windowMs / 2,
        end: startTime + i * beatMs + windowMs / 2,
      }));
    },
  };
}
```

**Step 4: Run tests to verify pass**

Run:
```bash
cd mobile
npm test -- patternEngine
```
Expected: PASS.

**Step 5: Commit**

```bash
git add mobile/src/modules
 git commit -m "feat: add pattern engine"
```

---

### Task 5: AudioCapture Module

**Files:**
- Modify: `mobile/src/modules/audioCapture.ts`

**Step 1: Implement mic metering wrapper**

```ts
// mobile/src/modules/audioCapture.ts
import { Audio } from "expo-av";

export type MeterSample = { amplitude: number; timestamp: number };

export async function startMetering(onSample: (sample: MeterSample) => void) {
  const recording = new Audio.Recording();
  await recording.prepareToRecordAsync({
    android: {
      extension: ".m4a",
      outputFormat: Audio.RECORDING_OPTION_ANDROID_OUTPUT_FORMAT_MPEG_4,
      audioEncoder: Audio.RECORDING_OPTION_ANDROID_AUDIO_ENCODER_AAC,
      sampleRate: 44100,
      numberOfChannels: 1,
      bitRate: 128000,
      isMeteringEnabled: true,
    },
    ios: {
      extension: ".caf",
      audioQuality: Audio.RECORDING_OPTION_IOS_AUDIO_QUALITY_MIN,
      sampleRate: 44100,
      numberOfChannels: 1,
      bitRate: 128000,
      linearPCMBitDepth: 16,
      linearPCMIsBigEndian: false,
      linearPCMIsFloat: false,
      isMeteringEnabled: true,
    },
    isMeteringEnabled: true,
  });

  recording.setOnRecordingStatusUpdate((status) => {
    if (!status.isRecording || status.metering == null) return;
    const amplitude = Math.max(0, Math.min(1, (status.metering + 160) / 160));
    onSample({ amplitude, timestamp: Date.now() });
  });

  await recording.startAsync();

  return async () => {
    await recording.stopAndUnloadAsync();
  };
}
```

**Step 2: Manual verification**

Run:
```bash
cd mobile
npx expo start
```
Expected: No runtime errors when importing `startMetering`.

**Step 3: Commit**

```bash
git add mobile/src/modules/audioCapture.ts
 git commit -m "feat: add audio capture metering"
```

---

### Task 6: Patterns Data + Session State

**Files:**
- Modify: `mobile/src/data/patterns.ts`
- Modify: `mobile/src/state/sessionState.ts`

**Step 1: Add pattern definitions**

```ts
// mobile/src/data/patterns.ts
export type Action = "stomp" | "clap" | "freeze" | "rest";

export const PATTERNS: Action[][] = [
  ["stomp", "rest", "clap", "freeze"],
  ["clap", "stomp", "rest", "freeze"],
  ["stomp", "rest", "stomp", "freeze"],
];
```

**Step 2: Add session state machine**

```ts
// mobile/src/state/sessionState.ts
export type SessionScreen = "tutorial" | "calibration" | "home" | "session" | "end";

export type SessionState = {
  screen: SessionScreen;
  patternIndex: number;
  startedAt?: number;
};

export const initialSessionState: SessionState = {
  screen: "tutorial",
  patternIndex: 0,
};
```

**Step 3: Commit**

```bash
git add mobile/src/data mobile/src/state
 git commit -m "feat: add patterns and session state"
```

---

### Task 7: Basic Screens (UI)

**Files:**
- Create: `mobile/src/screens/HomeScreen.tsx`
- Create: `mobile/src/screens/TutorialScreen.tsx`
- Create: `mobile/src/screens/CalibrationScreen.tsx`
- Create: `mobile/src/screens/SessionScreen.tsx`
- Create: `mobile/src/screens/EndScreen.tsx`
- Modify: `mobile/App.tsx`

**Step 1: Add screen components**

```tsx
// mobile/src/screens/HomeScreen.tsx
import React from "react";
import { View, Text, Button } from "react-native";

export function HomeScreen({ onStart, onTutorial }: { onStart: () => void; onTutorial: () => void }) {
  return (
    <View>
      <Text>Rhythm Play</Text>
      <Button title="Start Gross Motor Session" onPress={onStart} />
      <Button title="Replay Tutorial" onPress={onTutorial} />
    </View>
  );
}
```

**Step 2: Wire screens in `App.tsx`**

```tsx
// mobile/App.tsx
import React, { useState } from "react";
import { HomeScreen } from "./src/screens/HomeScreen";
import { TutorialScreen } from "./src/screens/TutorialScreen";
import { CalibrationScreen } from "./src/screens/CalibrationScreen";
import { SessionScreen } from "./src/screens/SessionScreen";
import { EndScreen } from "./src/screens/EndScreen";
import { SessionScreen as Screen, initialSessionState } from "./src/state/sessionState";

export default function App() {
  const [state, setState] = useState(initialSessionState);

  switch (state.screen as Screen) {
    case "tutorial":
      return <TutorialScreen onDone={() => setState({ ...state, screen: "calibration" })} />;
    case "calibration":
      return <CalibrationScreen onDone={() => setState({ ...state, screen: "home" })} />;
    case "session":
      return <SessionScreen onDone={() => setState({ ...state, screen: "end" })} />;
    case "end":
      return <EndScreen onReplay={() => setState({ ...state, screen: "session" })} />;
    default:
      return <HomeScreen onStart={() => setState({ ...state, screen: "session" })} onTutorial={() => setState({ ...state, screen: "tutorial" })} />;
  }
}
```

**Step 3: Manual verification**

Run:
```bash
cd mobile
npx expo start
```
Expected: App renders and buttons navigate screens.

**Step 4: Commit**

```bash
git add mobile/src/screens mobile/App.tsx
 git commit -m "feat: add basic screens and navigation"
```

---

### Task 8: Session Playback + Detection Wiring

**Files:**
- Modify: `mobile/src/screens/SessionScreen.tsx`
- Modify: `mobile/src/modules/signalProcessor.ts`
- Modify: `mobile/src/modules/audioCapture.ts`

**Step 1: Wire meter to SignalProcessor**

```ts
// inside SessionScreen.tsx (pseudocode wiring)
const stop = await startMetering((sample) => {
  const events = signalProcessor.processSample(sample.amplitude, sample.timestamp);
  // feed events into PatternEngine evaluation
});
```

**Step 2: Add evaluation of beat windows**

```ts
// evaluate events against current window
const hit = events.peaks.some((p) => p.timestamp >= window.start && p.timestamp <= window.end);
```

**Step 3: Manual verification**

Run:
```bash
cd mobile
npx expo start
```
Expected: Visual feedback triggers on loud sounds and quiet windows.

**Step 4: Commit**

```bash
git add mobile/src
 git commit -m "feat: wire session detection"
```

---

### Task 9: Calibration & Threshold Persistence

**Files:**
- Modify: `mobile/src/screens/CalibrationScreen.tsx`
- Modify: `mobile/src/modules/signalProcessor.ts`
- Create: `mobile/src/storage/preferences.ts`

**Step 1: Capture calibration samples**

```ts
// calibration collects loud + quiet samples and sets thresholds
const peakThreshold = Math.max(...samples) * 0.6;
const silenceThreshold = Math.min(...samples) * 1.2;
```

**Step 2: Persist thresholds**

```ts
// mobile/src/storage/preferences.ts
import AsyncStorage from "@react-native-async-storage/async-storage";

export async function saveThresholds(data: { peak: number; silence: number }) {
  await AsyncStorage.setItem("thresholds", JSON.stringify(data));
}
```

**Step 3: Manual verification**

Run:
```bash
cd mobile
npx expo start
```
Expected: Calibration sets thresholds and uses them in session.

**Step 4: Commit**

```bash
git add mobile/src
 git commit -m "feat: add calibration and persistence"
```

---

### Task 10: MVP Copy + Audio Cues

**Files:**
- Modify: `mobile/src/screens/*.tsx`
- Create: `mobile/src/data/copy.ts`

**Step 1: Centralize copy**

```ts
// mobile/src/data/copy.ts
export const COPY = {
  tutorialTitle: "Let’s play together",
  calibrationLoud: "Make a loud clap",
  calibrationQuiet: "Now be very quiet",
  endMessage: "Great job moving together!",
};
```

**Step 2: Add audio cues**

```ts
// use expo-av to play short local cues (placeholder)
```

**Step 3: Manual verification**

Run:
```bash
cd mobile
npx expo start
```
Expected: Copy strings render and audio cues play.

**Step 4: Commit**

```bash
git add mobile/src
 git commit -m "feat: add copy and cues"
```

---

## Notes
- If `git` is not initialized in this repo, initialize before commits: `git init`.
- If `AsyncStorage` is used, install dependency: `npx expo install @react-native-async-storage/async-storage`.
- Keep UI minimal and calm; avoid busy visuals.
