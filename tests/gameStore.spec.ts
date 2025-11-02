import { setActivePinia, createPinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useGameStore } from '../src/stores/gameStore';
import type { Challenge } from '../src/types/game';

const advancePerformance = (now: { value: number }) => {
  return vi.spyOn(performance, 'now').mockImplementation(() => now.value);
};

describe('game store', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2024-01-01T00:00:00.000Z'));
  });

  it('initialises with default values and sorted scoreboard', () => {
    const store = useGameStore();
    expect(store.settings.keepScore).toBe(true);
    expect(store.players).toHaveLength(4);
    expect(store.gamePhase).toBe('idle');
    expect(store.timer.running).toBe(false);
    expect(store.scoreboard.map((player) => player.name)).toEqual([
      'Bas',
      'Flo',
      'Julot',
      'Tess'
    ]);
  });

  it('returns null when rolling without enabled players', () => {
    const store = useGameStore();
    store.players.forEach((player) => {
      player.enabled = false;
    });

    const challenge = store.rollChallenge();

    expect(challenge).toBeNull();
    expect(store.activeChallengeId).toBeNull();
    expect(store.activePlayerIds).toEqual([]);
  });

  it('selects participants based on the configured mode', () => {
    const store = useGameStore();
    store.setSeed(42);
    store.setParticipantsMode('solo');

    const challenge = store.rollChallenge();

    expect(challenge).not.toBeNull();
    expect(store.activePlayerIds.length).toBe(1);
    expect(store.gamePhase).toBe('ready');
    const expectedDuration = challenge?.timerOverrideSeconds ?? store.settings.timerSeconds;
    expect(store.timer.remaining).toBe(expectedDuration);
  });

  it('starts a challenge and tracks timer boundaries', () => {
    const store = useGameStore();
    store.setSeed(7);
    store.rollChallenge();

    const timeline = { value: 1000 };
    const performanceSpy = advancePerformance(timeline);

    const started = store.startOrResumeChallenge();

    expect(started).toBe(true);
    expect(store.timer.running).toBe(true);
    expect(store.timer.endsAt).toBeGreaterThan(timeline.value);

    timeline.value = store.timer.endsAt + 50;
    store.tickTimer();

    expect(store.timer.running).toBe(false);
    expect(store.gamePhase).toBe('timeup');

    performanceSpy.mockRestore();
  });

  it('marks winners, updates history and scores', () => {
    const store = useGameStore();
    store.setSeed(123);
    const challenge = store.rollChallenge();
    expect(challenge).not.toBeNull();

    const [firstParticipant] = store.activePlayerIds;
    expect(firstParticipant).toBeTruthy();

    store.startOrResumeChallenge();
    store.markWinners([firstParticipant]);

    expect(store.challengeHistory.length).toBe(1);
    expect(store.challengeHistory[0].winnerIds).toEqual([firstParticipant]);
    expect(store.players.find((player) => player.id === firstParticipant)?.score).toBe(1);
    expect(store.gamePhase).toBe('complete');
    expect(store.timer.running).toBe(false);
    expect(store.winnerBurst).toBeGreaterThan(0);
  });

  it('ignores invalid winners and respects keep score toggle', () => {
    const store = useGameStore();
    store.setSeed(99);
    store.rollChallenge();
    const [firstParticipant] = store.activePlayerIds;
    expect(firstParticipant).toBeTruthy();

    store.setKeepScore(false);
    store.markWinners(['not-in-round']);
    expect(store.challengeHistory.length).toBe(0);

    store.markWinners([firstParticipant]);
    expect(store.challengeHistory.length).toBe(1);
    expect(store.players.find((player) => player.id === firstParticipant)?.score).toBe(0);
  });

  it('rerolls a challenge when allowed', () => {
    const store = useGameStore();
    store.setSeed(1234);
    store.rollChallenge();

    store.setSeed(5678);
    const success = store.reroll();

    expect(success).toBe(true);
    expect(store.gamePhase).toBe('ready');
    expect(store.activeChallengeId).toBeTruthy();
    expect(store.rerollReady).toBe(true);
    expect(store.rerollAvailableAt).toBe(Date.now());
  });

  it('enforces timer minimum and updates idle timer', () => {
    const store = useGameStore();
    store.resetGame();
    store.setTimerSeconds(5);

    expect(store.settings.timerSeconds).toBe(10);
    expect(store.timer.remaining).toBe(10);
  });

  it('updates players and settings helpers', () => {
    const store = useGameStore();
    store.togglePlayer('julot');
    expect(store.players.find((player) => player.id === 'julot')?.enabled).toBe(false);

    store.updatePlayer('julot', { name: 'Julot II' });
    expect(store.players.find((player) => player.id === 'julot')?.name).toBe('Julot II');

    store.setMaxAutoPlayers(10);
    expect(store.settings.maxAutoPlayers).toBeLessThanOrEqual(store.players.length);

    store.setRecentWindow(1);
    expect((store as any).recentChallengeIds.value.length).toBeLessThanOrEqual(1);

    store.setAvoidRepeats(false);
    expect(store.settings.avoidRepeats).toBe(false);

    store.setParticipantsMode('duo');
    expect(store.settings.participantsMode).toBe('duo');
  });

  it('imports and deletes challenges', () => {
    const store = useGameStore();
    const imported: Challenge[] = [
      {
        id: 'custom',
        title: 'Custom challenge',
        description: 'Test description',
        type: 'individual',
        minPlayers: 1,
        maxPlayers: 2
      }
    ];

    store.importChallenges(imported);
    expect(store.challenges).toEqual(imported);
    expect(store.activeChallengeId).toBeNull();
    expect(store.activePlayerIds).toEqual([]);
    expect(store.gamePhase).toBe('idle');

    store.deleteChallenge('custom');
    expect(store.challenges.length).toBe(0);
  });

  it('resets and randomises the seed deterministically', () => {
    const store = useGameStore();
    store.setSeed(10);
    expect(store.seedValue).toBe(10);

    const mathSpy = vi.spyOn(Math, 'random').mockReturnValue(0.1234);
    store.randomizeSeed();
    expect(store.seedValue).toBe(Math.floor(0.1234 * 1_000_000));
    mathSpy.mockRestore();
  });
});
