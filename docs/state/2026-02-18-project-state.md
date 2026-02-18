# Project State — Rhythm Play MVP

Date: 2026-02-18

## Summary
- React Native (Expo) project scaffolded under `mobile/`.
- MVP scope: Gross Motor mode only (stomp, big clap, freeze), mic-only detection, 3-minute sessions.
- iOS-first focus, Android later.

## Repo Status
- Default branch: `main`.
- Worktree `expo-mvp` created and merged; worktree removed.
- Local skills copied into repo under `.agents/` and committed.

## Key Documents
- Briefing: `docs/briefing.md`
- Design doc: `docs/plans/2026-02-18-rhythm-play-mvp-design.md`
- Implementation plan: `docs/plans/2026-02-18-rhythm-play-mvp-plan.md`

## Expo Scaffold
- Location: `mobile/`
- Dependencies added: `expo-av`
- Verified: `expo start` booted Metro under Node `v20.19.4`.

## Environment Notes
- `create-expo-app` warned on Node 18; use Node 20.19.4+ via `nvm`.
- Recommended run command:
  - `cd mobile`
  - `source ~/.nvm/nvm.sh && nvm use 20`
  - `npx expo start`

## Next Steps (Pending)
- Task 2 from plan: add base `src/` structure.
- Task 3+: implement `SignalProcessor` + `PatternEngine` with TDD.

