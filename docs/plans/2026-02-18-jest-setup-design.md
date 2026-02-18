# Jest Setup Design

Date: 2026-02-18

## Goal
Enable `npm test` in the Expo app using Jest with the Expo preset, so future TDD steps can run from the CLI.

## Non-Goals
- Writing any tests or changing runtime behavior.
- Adding CI workflows.

## Approach
Use `jest-expo` with a minimal config in `mobile/package.json`. Add a `test` script that runs Jest once (non-watch) and add TypeScript Jest types for future tests.

## Changes
- Modify `mobile/package.json`
  - Add `test` script.
  - Add `jest` config with `preset: "jest-expo"`.
  - Add dev dependencies: `jest-expo`, `@types/jest`.

## Verification
Run `npm test -- --version` from `mobile/` to confirm Jest resolves and runs.
