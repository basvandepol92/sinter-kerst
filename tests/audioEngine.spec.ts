import { describe, expect, it, beforeEach, vi } from 'vitest';

declare global {
  // eslint-disable-next-line no-var
  var AudioContext: typeof window.AudioContext;
}

type GainNodeMock = {
  gain: { value: number };
  connect: ReturnType<typeof vi.fn>;
};

describe('useAudioEngine', () => {
  let createGainMock: ReturnType<typeof vi.fn>;
  let createOscillatorMock: ReturnType<typeof vi.fn>;
  let createBufferSourceMock: ReturnType<typeof vi.fn>;
  let resumeMock: ReturnType<typeof vi.fn>;
  let decodeAudioMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.resetModules();
    createGainMock = vi.fn(() => {
      const node: GainNodeMock = {
        gain: { value: 0 },
        connect: vi.fn(() => node)
      };
      return node;
    });
    createOscillatorMock = vi.fn(() => ({
      type: '',
      frequency: { value: 0 },
      connect: vi.fn(() => ({ connect: vi.fn() })),
      start: vi.fn(),
      stop: vi.fn()
    }));
    createBufferSourceMock = vi.fn(() => ({
      connect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
      buffer: null as AudioBuffer | null,
      loop: false
    }));
    resumeMock = vi.fn(async () => undefined);
    decodeAudioMock = vi.fn(async () => ({ decoded: true } as unknown as AudioBuffer));

    class FakeAudioContext {
      public state: AudioContextState = 'suspended';
      public destination = {};
      public currentTime = 0;
      constructor() {
        // assign mocks so vitest can track calls
        (this as any).createGain = createGainMock;
        (this as any).createOscillator = createOscillatorMock;
        (this as any).createBufferSource = createBufferSourceMock;
      }
      resume = resumeMock;
      decodeAudioData = decodeAudioMock;
    }

    globalThis.AudioContext = FakeAudioContext as unknown as typeof window.AudioContext;
    globalThis.fetch = vi.fn(async () => ({
      arrayBuffer: async () => new ArrayBuffer(8)
    })) as unknown as typeof fetch;
  });

  it('creates the audio context lazily and controls master gain', async () => {
    const { useAudioEngine } = await import('../src/composables/useAudioEngine');
    const engine = useAudioEngine();

    const context = await engine.ensureContext();
    expect(context).toBeInstanceOf(globalThis.AudioContext);
    expect(createGainMock).toHaveBeenCalledTimes(1);
    const masterNode = createGainMock.mock.results[0].value as GainNodeMock;
    expect(masterNode.connect).toHaveBeenCalledWith((context as any).destination);
    expect(masterNode.gain.value).toBeCloseTo(0.15);
    expect(resumeMock).toHaveBeenCalledTimes(1);

    engine.setMuted(true);
    expect(masterNode.gain.value).toBe(0);
    engine.setMuted(false);
    expect(masterNode.gain.value).toBeCloseTo(0.15);
  });

  it('plays timer ping tones through an oscillator', async () => {
    const { useAudioEngine } = await import('../src/composables/useAudioEngine');
    const engine = useAudioEngine();

    await engine.playTimerPing();

    expect(createOscillatorMock).toHaveBeenCalledTimes(1);
    const oscillator = createOscillatorMock.mock.results[0].value;
    expect(oscillator.start).toHaveBeenCalledTimes(1);
    expect(oscillator.stop).toHaveBeenCalledTimes(1);
  });

  it('loads and loops background music', async () => {
    const { useAudioEngine } = await import('../src/composables/useAudioEngine');
    const engine = useAudioEngine();

    await engine.startLoop();
    expect(globalThis.fetch).toHaveBeenCalledWith('/src/music/sinterkerst.mp3');
    expect(decodeAudioMock).toHaveBeenCalled();
    expect(createBufferSourceMock).toHaveBeenCalledTimes(1);
    const source = createBufferSourceMock.mock.results[0].value;
    expect(source.connect).toHaveBeenCalled();
    expect(source.loop).toBe(true);
    expect(source.start).toHaveBeenCalledWith(0);

    await engine.startLoop();
    expect(source.stop).toHaveBeenCalled();
  });

  it('plays the celebratory chord sequence', async () => {
    vi.useFakeTimers();
    const { useAudioEngine } = await import('../src/composables/useAudioEngine');
    const engine = useAudioEngine();
    await engine.ensureContext();

    engine.playWinChord();
    expect(createOscillatorMock).toHaveBeenCalledTimes(0);

    await vi.runAllTimersAsync();
    expect(createOscillatorMock).toHaveBeenCalledTimes(4);
  });

  it('stops the music loop cleanly', async () => {
    const { useAudioEngine } = await import('../src/composables/useAudioEngine');
    const engine = useAudioEngine();

    await engine.startLoop();
    const source = createBufferSourceMock.mock.results[0].value;

    engine.stopLoop();
    expect(source.stop).toHaveBeenCalledTimes(1);
    expect(source.connect).toHaveBeenCalled();
  });
});
