# Jest Setup Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add Jest tooling to the Expo app so `npm test` runs from the CLI.

**Architecture:** Use the Expo-supported Jest preset (`jest-expo`) with a minimal config embedded in `package.json`.

**Tech Stack:** Expo, React Native, TypeScript, Jest (jest-expo).

---

### Task 1: Add Jest Tooling

**Files:**
- Modify: `mobile/package.json`
- Modify: `mobile/package-lock.json`

**Step 1: Add Jest config and script**

Update `mobile/package.json`:
```json
{
  "scripts": {
    "test": "jest"
  },
  "jest": {
    "preset": "jest-expo"
  },
  "devDependencies": {
    "jest-expo": "^<version>",
    "@types/jest": "^<version>"
  }
}
```

**Step 2: Install dev dependencies**

Run:
```bash
cd mobile
npm install -D jest-expo @types/jest
```
Expected: `package-lock.json` updated and dependencies installed.

**Step 3: Verify Jest runs**

Run:
```bash
cd mobile
npm test -- --version
```
Expected: Prints a Jest version and exits `0`.

**Step 4: Commit**

```bash
git add mobile/package.json mobile/package-lock.json
git commit -m "chore: add jest tooling"
```
