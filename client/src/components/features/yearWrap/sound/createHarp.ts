export interface PluckOptions {
  gain?: number;
  pan?: number;
  wait?: number;
}

export interface Harp {
  /** `level` is 0 for the lowest string and 1 for the highest. */
  pluck: (level: number, options?: PluckOptions) => void;
  bass: (root: number, gain?: number) => void;
  boom: (pan: number) => void;
}

// Five notes that sound right in any order, so any data makes a melody.
const SCALE = [0, 2, 4, 7, 9];
const STRINGS = 19;
const LOWEST_HZ = 146.83;
const ROOTS_HZ = [73.42, 61.74, 98, 110, 82.41];
const PARTIALS = 10;
const HIGHEST_PARTIAL_HZ = 9000;
const ROOM_SECONDS = 2.6;
const BOOM_SECONDS = 1.1;

const clamp = (value: number, least: number, most: number) =>
  Math.min(most, Math.max(least, value));

const toHz = (level: number) => {
  const string = Math.round(clamp(level, 0, 1) * (STRINGS - 1));

  return LOWEST_HZ * 2 ** (Math.floor(string / SCALE.length) + SCALE[string % SCALE.length] / 12);
};

/** A small harp made of sums of sine waves, so there are no sound files to download. */
export const createHarp = (context: AudioContext): Harp => {
  const rate = context.sampleRate;
  const strings = new Map<number, AudioBuffer>();
  const { dry, room } = buildOutput(context);
  let thunder: AudioBuffer | null = null;

  const play = (buffer: AudioBuffer, gain: number, pan: number, wait: number) => {
    const source = context.createBufferSource();
    const volume = context.createGain();
    const place = context.createStereoPanner();
    source.buffer = buffer;
    volume.gain.value = gain;
    place.pan.value = clamp(pan, -0.8, 0.8);
    source.connect(volume).connect(place);
    place.connect(dry);
    place.connect(room);
    source.start(context.currentTime + wait);
  };

  const getString = (hz: number) => {
    const known = strings.get(hz);

    if (known) {
      return known;
    }

    const made = buildString(context, hz, rate);
    strings.set(hz, made);

    return made;
  };

  return {
    pluck: (level, { gain = 0.4, pan = 0, wait = 0 } = {}) =>
      play(getString(toHz(level)), gain, pan, wait),
    bass: (root, gain = 0.4) => {
      const hz = ROOTS_HZ[root % ROOTS_HZ.length];
      play(getString(hz), gain, 0, 0);
      play(getString(hz * 2), gain * 0.5, -0.2, 0.02);
    },
    boom: pan => {
      thunder ??= buildThunder(context, rate);
      play(thunder, 0.3, pan, 0);
      [0.72, 0.84, 0.95].forEach((level, index) =>
        play(getString(toHz(level)), 0.07, pan, 0.12 + index * 0.07)
      );
    },
  };
};

const buildOutput = (context: AudioContext) => {
  const master = context.createGain();
  const limiter = context.createDynamicsCompressor();
  const room = context.createConvolver();
  const wet = context.createGain();
  const dry = context.createGain();
  master.gain.value = 0.8;
  wet.gain.value = 0.34;
  dry.gain.value = 0.8;
  limiter.threshold.value = -14;
  limiter.ratio.value = 6;
  room.buffer = buildEcho(context);
  dry.connect(master);
  room.connect(wet).connect(master);
  master.connect(limiter).connect(context.destination);

  return { dry, room };
};

const buildEcho = (context: AudioContext) => {
  const rate = context.sampleRate;
  const echo = context.createBuffer(2, Math.floor(rate * ROOM_SECONDS), rate);

  for (let channel = 0; channel < echo.numberOfChannels; channel++) {
    const samples = echo.getChannelData(channel);
    let soft = 0;

    for (let index = 0; index < samples.length; index++) {
      const share = index / samples.length;
      soft += (Math.random() * 2 - 1 - soft) * (0.5 - 0.4 * share);
      samples[index] = soft * (1 - share) ** 3.2 * Math.min(1, index / (rate * 0.012));
    }
  }

  return echo;
};

const buildString = (context: AudioContext, hz: number, rate: number) => {
  const seconds = clamp(3.4 - hz / 700, 1.1, 3.2);
  const buffer = context.createBuffer(1, Math.floor(rate * seconds), rate);
  const samples = buffer.getChannelData(0);

  for (let n = 1; n <= PARTIALS && hz * n < HIGHEST_PARTIAL_HZ; n++) {
    // Each sample follows from the two before it, which is far cheaper than calling Math.sin.
    const step = (2 * Math.PI * hz * n * Math.sqrt(1 + 0.00012 * n * n)) / rate;
    const factor = 2 * Math.cos(step);
    const fade = Math.exp(-(1.5 + hz / 420 + n * n * 0.16 + n * 0.75) / rate);
    let before = -Math.sin(step);
    let now = 0;
    let level = Math.abs(Math.sin(Math.PI * n * 0.31)) / n ** 1.45;

    for (let index = 0; index < samples.length; index++) {
      samples[index] += now * level;
      [before, now] = [now, factor * now - before];
      level *= fade;
    }
  }

  const attack = rate * 0.003;
  const release = rate * 0.08;

  for (let index = 0; index < samples.length; index++) {
    samples[index] *= Math.min(1, index / attack, (samples.length - index) / release) * 0.6;
  }

  return buffer;
};

const buildThunder = (context: AudioContext, rate: number) => {
  const buffer = context.createBuffer(1, Math.floor(rate * BOOM_SECONDS), rate);
  const samples = buffer.getChannelData(0);
  let rumble = 0;
  let phase = 0;

  for (let index = 0; index < samples.length; index++) {
    const time = index / rate;
    const crackleChance = 0.0016 * Math.exp(-(((time - 0.4) / 0.22) ** 2));
    const crackle = Math.random() < crackleChance ? Math.random() - 0.5 : 0;
    rumble += (Math.random() * 2 - 1 - rumble) * 0.06;
    phase += (2 * Math.PI * (44 + 60 * Math.exp(-time * 16))) / rate;
    samples[index] =
      (Math.sin(phase) * 0.7 + rumble * 1.6) * Math.exp(-time * 7) * Math.min(1, index / 90) +
      crackle;
  }

  return buffer;
};
