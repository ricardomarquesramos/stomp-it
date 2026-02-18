# Rhythm Play MVP Design (Gross Motor)

Date: 2026-02-18

## Summary
Rhythm Play is a premium, calm, movement-based rhythm game for parents and children (ages 3–7). The MVP focuses on Gross Motor mode only, using microphone input to detect stomp, big clap, and freeze (silence). Sessions are short (fixed 3 minutes), cooperative, and encouraging. The product targets iOS first but is built in React Native with cross-platform readiness.

## Goals
- Validate that short, movement-based sessions are engaging for parent-child co-play.
- Ensure children can play without reading; feedback is clear and encouraging.
- Deliver a polished, calm experience with minimal content (3 patterns).

## Non-Goals
- Fine Motor mode.
- Medical or therapeutic claims.
- Competitive scoring, leaderboards, or social features.
- Backend services or accounts.

## MVP Scope
- Gross Motor mode only.
- Actions: stomp, big clap, freeze.
- Mic-only detection with quick calibration.
- 3 rhythm patterns with light progression.
- Simple visual + short audio feedback.
- Single profile, no login.

## User Flow
1. First launch tutorial (short, guided).
2. Mic calibration (5–8 seconds).
3. Home screen with one primary CTA.
4. 3-minute session with simple progression.
5. End screen with replay option.

## Screens
- **Tutorial**: 3–4 steps teaching actions and listening.
- **Calibration**: prompts for loud clap and quiet moment to set thresholds.
- **Home**: primary CTA `Start Gross Motor Session`, secondary `Replay Tutorial`, `Settings` (volume, voice guidance).
- **Session**: large, calm UI showing rhythm prompts and feedback.
- **End**: positive summary + `Play Again` + `Back to Home`.

## Gameplay Loop
- App plays a 4-beat pattern (metronome + prompts).
- Player echoes with stomp/clap or freezes on cue.
- Detection uses a timing window per beat; accuracy is forgiving.
- No fail state; if performance is low, the app slows slightly or simplifies.

### Patterns (MVP)
- Pattern A: single actions + one freeze.
- Pattern B: two actions + freeze.
- Pattern C: simple syncopation (action-rest-action-freeze).

## Detection & Feedback
- **Mic input**: amplitude peak detection.
- **Action mapping**: treat stomp and big clap as loud events for MVP.
- **Freeze**: silence below threshold during beat window.
- **Feedback**:
  - Visual: large, calm animations + icons for stomp/clap/freeze.
  - Audio: short encouraging cues and soft chimes.
  - No red Xs or punitive feedback.

## Technical Architecture (Expo RN)
- **No backend**; all logic on device.
- **Modules**:
  - `AudioCapture`: mic permission, streaming amplitude.
  - `SignalProcessor`: peak + silence detection with calibrated thresholds.
  - `PatternEngine`: timing windows, evaluation, progression.
  - `SessionState`: FSM for `tutorial → calibration → home → session → end`.
- **Local storage**:
  - `hasSeenTutorial`
  - `calibrationThresholds`

## Testing Strategy
- Unit tests for `SignalProcessor` and `PatternEngine` timing logic.
- Manual QA on iOS for mic permission, calibration, and responsiveness.
- Basic regression checks for session flow and UI navigation.

## Open Questions (Post-MVP)
- Add Fine Motor mode.
- Improve action classification (stomp vs clap).
- Optional Android polish and tuning.
- Expanded content library and session customization.
