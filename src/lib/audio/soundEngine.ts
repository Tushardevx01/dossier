export type SoundCue =
  "tap" | "toggleOn" | "toggleOff" | "open" | "close" | "tick" | "thwip";

export const SOUND_STORAGE_KEY = "sound";
export const SOUND_CHANGE_EVENT = "sound-change";

export const VALID_SOUND_CUES: ReadonlySet<string> = new Set<SoundCue>([
  "tap",
  "toggleOn",
  "toggleOff",
  "open",
  "close",
  "tick",
  "thwip",
]);

interface AudioBus {
  ctor: typeof AudioContext;
  ctx: AudioContext;
  input: AudioNode;
}

interface ToneSpec {
  type: OscillatorType;
  startFreq: number;
  endFreq: number;
  duration: number;
  peakGain: number;
  startOffset?: number;
}

const TONE_CUES: Record<Exclude<SoundCue, "thwip">, ToneSpec[]> = {
  tap: [
    {
      type: "triangle",
      startFreq: 540,
      endFreq: 240,
      duration: 0.045,
      peakGain: 0.08,
    },
  ],
  toggleOn: [
    {
      type: "sine",
      startFreq: 440,
      endFreq: 660,
      duration: 0.075,
      peakGain: 0.085,
    },
    {
      type: "triangle",
      startFreq: 660,
      endFreq: 880,
      duration: 0.055,
      peakGain: 0.045,
      startOffset: 0.025,
    },
  ],
  toggleOff: [
    {
      type: "sine",
      startFreq: 480,
      endFreq: 260,
      duration: 0.07,
      peakGain: 0.08,
    },
  ],
  open: [
    {
      type: "sine",
      startFreq: 320,
      endFreq: 560,
      duration: 0.11,
      peakGain: 0.07,
    },
  ],
  close: [
    {
      type: "sine",
      startFreq: 460,
      endFreq: 240,
      duration: 0.095,
      peakGain: 0.07,
    },
  ],
  tick: [
    {
      type: "sine",
      startFreq: 880,
      endFreq: 520,
      duration: 0.028,
      peakGain: 0.045,
    },
  ],
};

let cachedBus: AudioBus | null = null;

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === "undefined") {
    return null;
  }

  const ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;

  return typeof ctor === "function" ? ctor : null;
}

function createReverbImpulse(ctx: AudioContext, seconds = 0.5): AudioBuffer {
  const sampleRate = ctx.sampleRate || 48000;
  const length = Math.max(1, Math.floor(sampleRate * seconds));
  const buffer = ctx.createBuffer(2, length, sampleRate);

  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < length; i++) {
      const decay = Math.pow(1 - i / length, 2.4);
      data[i] = (Math.random() * 2 - 1) * decay;
    }
  }

  return buffer;
}

function getAudioBus(): AudioBus | null {
  const ctor = getAudioContextConstructor();
  if (!ctor) {
    return null;
  }

  if (
    cachedBus &&
    cachedBus.ctor === ctor &&
    cachedBus.ctx.state !== "closed"
  ) {
    return cachedBus;
  }

  try {
    const ctx = new ctor();
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = "lowpass";
    lowpass.frequency.value = 3200;

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -18;
    compressor.knee.value = 18;
    compressor.ratio.value = 4;
    compressor.attack.value = 0.003;
    compressor.release.value = 0.12;
    compressor.connect(ctx.destination);

    const dryGain = ctx.createGain();
    dryGain.gain.value = 0.88;
    lowpass.connect(dryGain);
    dryGain.connect(compressor);

    const convolver = ctx.createConvolver();
    convolver.buffer = createReverbImpulse(ctx, 0.5);

    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.16;
    lowpass.connect(convolver);
    convolver.connect(wetGain);
    wetGain.connect(compressor);

    cachedBus = { ctor, ctx, input: lowpass };
    return cachedBus;
  } catch {
    return null;
  }
}

function scheduleTone(
  ctx: AudioContext,
  dest: AudioNode,
  spec: ToneSpec,
): void {
  const startTime = ctx.currentTime + (spec.startOffset ?? 0);
  const endTime = startTime + spec.duration;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = spec.type;
  osc.frequency.setValueAtTime(spec.startFreq, startTime);
  osc.frequency.exponentialRampToValueAtTime(
    Math.max(20, spec.endFreq),
    endTime,
  );

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(spec.peakGain, startTime + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, endTime);

  osc.connect(gain);
  gain.connect(dest);

  osc.start(startTime);
  osc.stop(endTime + 0.01);
}

function scheduleThwip(ctx: AudioContext, dest: AudioNode): void {
  const now = ctx.currentTime;
  const sampleRate = ctx.sampleRate || 48000;
  const noiseDuration = 0.055;
  const length = Math.max(1, Math.floor(sampleRate * noiseDuration));
  const noiseBuffer = ctx.createBuffer(1, length, sampleRate);
  const channel = noiseBuffer.getChannelData(0);

  for (let i = 0; i < length; i++) {
    channel[i] = (Math.random() * 2 - 1) * (1 - i / length);
  }

  const noiseSource = ctx.createBufferSource();
  noiseSource.buffer = noiseBuffer;

  const bandpass = ctx.createBiquadFilter();
  bandpass.type = "bandpass";
  bandpass.frequency.setValueAtTime(2200, now);
  bandpass.frequency.exponentialRampToValueAtTime(750, now + noiseDuration);
  bandpass.Q.value = 1.8;

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.0001, now);
  noiseGain.gain.linearRampToValueAtTime(0.14, now + 0.004);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + noiseDuration);

  noiseSource.connect(bandpass);
  bandpass.connect(noiseGain);
  noiseGain.connect(dest);

  noiseSource.start(now);
  noiseSource.stop(now + noiseDuration + 0.01);

  scheduleTone(ctx, dest, {
    type: "sawtooth",
    startFreq: 1350,
    endFreq: 210,
    duration: 0.085,
    peakGain: 0.07,
  });
}

/**
 * Reads the persisted UI sound preference, defaulting cleanly to `true` when
 * running on the server, when storage throws `SecurityError`, or when invalid.
 */
export function isSoundEnabled(): boolean {
  if (typeof window === "undefined") {
    return true;
  }

  try {
    const stored = window.localStorage.getItem(SOUND_STORAGE_KEY);
    return stored === "false" ? false : true;
  } catch {
    return true;
  }
}

/**
 * Persists the UI sound preference when storage permits and notifies mounted
 * controls via `"sound-change"`.
 */
export function setSoundEnabled(enabled: boolean): void {
  const resolved = Boolean(enabled);

  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(SOUND_STORAGE_KEY, resolved ? "true" : "false");
  } catch {
    // Ignore SecurityError / QuotaExceededError in restricted browser contexts.
  }

  if (typeof window.dispatchEvent === "function") {
    window.dispatchEvent(
      new CustomEvent<{ enabled: boolean }>(SOUND_CHANGE_EVENT, {
        detail: { enabled: resolved },
      }),
    );
  }
}

/**
 * Synthesizes a procedural UI sound cue on the shared Web Audio master bus.
 * Degrades cleanly to a no-op when muted or when `AudioContext` is absent.
 */
export function playSound(cue: SoundCue): void {
  if (!isSoundEnabled()) {
    return;
  }

  const bus = getAudioBus();
  if (!bus) {
    return;
  }

  try {
    if (bus.ctx.state === "suspended" && typeof bus.ctx.resume === "function") {
      bus.ctx.resume().catch(() => {});
    }

    if (cue === "thwip") {
      scheduleThwip(bus.ctx, bus.input);
      return;
    }

    const specs = TONE_CUES[cue];
    for (const spec of specs) {
      scheduleTone(bus.ctx, bus.input, spec);
    }
  } catch {
    // Ignore synthesis failures in restricted or partially mocked audio runtimes.
  }
}
