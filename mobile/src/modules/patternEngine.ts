export type TimingWindow = { start: number; end: number; beat: number };

export function buildPatternEngine({
  bpm,
  windowMs,
}: {
  bpm: number;
  windowMs: number;
}) {
  const beatMs = 60_000 / bpm;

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
