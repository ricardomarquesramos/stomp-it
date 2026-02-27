import { buildPatternEngine } from "../patternEngine";

test("opens a timing window for each beat", () => {
  const engine = buildPatternEngine({ bpm: 60, windowMs: 250 });
  const windows = engine.getWindows(0, 4);
  expect(windows.length).toBe(4);
});
