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
