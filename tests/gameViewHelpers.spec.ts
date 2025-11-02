import { describe, expect, it } from 'vitest';
import {
  pickRandomChallenge,
  generateRandomPlayerMix,
  resolveSafeTimerDuration
} from '../src/views/gameView.helpers';
import type { Challenge, Player } from '../src/types/game';

const challenges: Challenge[] = [
  {
    id: 'a',
    title: 'First',
    description: 'A',
    type: 'individual',
    minPlayers: 1,
    maxPlayers: 1,
    timerOverrideSeconds: null
  },
  {
    id: 'b',
    title: 'Second',
    description: 'B',
    type: 'versus',
    minPlayers: 2,
    maxPlayers: 4,
    timerOverrideSeconds: null
  }
];

const players: Player[] = [
  { id: 'p1', name: 'One', sprite: '😀', color: '#f00', accent: '#faa', enabled: true, score: 0 },
  { id: 'p2', name: 'Two', sprite: '😀', color: '#0f0', accent: '#afa', enabled: true, score: 0 },
  { id: 'p3', name: 'Three', sprite: '😀', color: '#00f', accent: '#aaf', enabled: true, score: 0 }
];

describe('game view helpers', () => {
  it('picks a challenge using the supplied random function', () => {
    const randomFn = () => 0.6; // selects index 1
    expect(pickRandomChallenge(challenges, randomFn)).toEqual(challenges[1]);
    expect(pickRandomChallenge([], randomFn)).toBeNull();
  });

  it('generates placeholder player mix when none enabled', () => {
    const mix = generateRandomPlayerMix([], 'versus', () => 0.42);
    expect(mix).toHaveLength(1);
    expect(mix[0].name).toBe('???');
  });

  it('honours challenge type constraints for player mix', () => {
    const randomFn = (() => {
      let calls = 0;
      return () => {
        calls += 1;
        return calls === 1 ? 0.99 : 0.3;
      };
    })();

    const individual = generateRandomPlayerMix(players, 'individual', randomFn);
    expect(individual).toHaveLength(1);

    const versus = generateRandomPlayerMix(players, 'versus', () => 0.4);
    expect(versus.length).toBeGreaterThanOrEqual(2);
    expect(versus.length).toBeLessThanOrEqual(3);
  });

  it('falls back to default timer duration for invalid values', () => {
    expect(resolveSafeTimerDuration(null, 0)).toBe(60);
    expect(resolveSafeTimerDuration(45, 30)).toBe(45);
    expect(resolveSafeTimerDuration(undefined, 120)).toBe(120);
    expect(resolveSafeTimerDuration(-10, 20)).toBe(60);
  });
});
