import { describe, expect, it } from 'vitest';
import {
  defaultChallengeForm,
  filterChallenges,
  validateChallenge,
  prepareChallenge,
  isValidChallengeEntry,
  computeTimerOverride
} from '../src/views/challengeManager.helpers';
import type { Challenge } from '../src/types/game';

const sampleChallenges: Challenge[] = [
  {
    id: 'solo',
    title: 'Solo act',
    description: 'Do it alone',
    type: 'individual',
    minPlayers: 1,
    maxPlayers: 1,
    timerOverrideSeconds: null
  },
  {
    id: 'versus',
    title: 'Battle',
    description: 'Face off',
    type: 'versus',
    minPlayers: 2,
    maxPlayers: 4,
    timerOverrideSeconds: 90
  }
];

describe('challenge manager helpers', () => {
  it('provides a default form template', () => {
    const form = defaultChallengeForm();
    expect(form.type).toBe('individual');
    expect(form.timerOverrideSeconds).toBeNull();
  });

  it('filters challenges by type and search', () => {
    const filtered = filterChallenges(sampleChallenges, 'versus', 'battle');
    expect(filtered).toHaveLength(1);
    expect(filtered[0].id).toBe('versus');

    const none = filterChallenges(sampleChallenges, 'versus', 'solo');
    expect(none).toHaveLength(0);
  });

  it('validates challenge fields and prepares payload', () => {
    const error = validateChallenge({ ...sampleChallenges[0], title: ' ' });
    expect(error).toMatch(/verplicht/);

    const prepared = prepareChallenge({ ...sampleChallenges[1], timerOverrideSeconds: undefined });
    expect(prepared.minPlayers).toBe(2);
    expect(prepared.maxPlayers).toBe(4);
    expect(prepared.timerOverrideSeconds).toBeNull();
  });

  it('checks challenge import payloads', () => {
    expect(isValidChallengeEntry(sampleChallenges[0])).toBe(true);
    expect(isValidChallengeEntry(null)).toBe(false);
    expect(isValidChallengeEntry({ ...sampleChallenges[0], minPlayers: 'oops' })).toBe(false);
  });

  it('parses timer override inputs safely', () => {
    expect(computeTimerOverride('')).toBeNull();
    expect(computeTimerOverride('34')).toBe(34);
    expect(computeTimerOverride('3.6')).toBe(5);
    expect(computeTimerOverride('abc')).toBeNull();
  });
});
