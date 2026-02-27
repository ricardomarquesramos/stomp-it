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
