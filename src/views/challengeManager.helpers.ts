import type { Challenge, ChallengeType } from '../types/game';

type FilterType = 'all' | ChallengeType;

export const defaultChallengeForm = (): Challenge => ({
  id: '',
  title: '',
  description: '',
  type: 'individual',
  minPlayers: 1,
  maxPlayers: 1,
  timerOverrideSeconds: null
});

export const filterChallenges = (
  challenges: Challenge[],
  filterType: FilterType,
  rawSearch: string
) => {
  const term = rawSearch.trim().toLowerCase();
  return challenges.filter((challenge) => {
    const passType = filterType === 'all' || challenge.type === filterType;
    const passSearch =
      term === '' ||
      challenge.title.toLowerCase().includes(term) ||
      challenge.description.toLowerCase().includes(term);
    return passType && passSearch;
  });
};

export const validateChallenge = (challenge: Challenge) => {
  if (!challenge.id.trim() || !challenge.title.trim()) return 'Id en titel zijn verplicht.';
  if (!challenge.description.trim()) return 'Beschrijving ontbreekt.';
  return '';
};

export const prepareChallenge = (challenge: Challenge): Challenge => {
  const base = {
    ...challenge,
    timerOverrideSeconds: challenge.timerOverrideSeconds ?? null
  };

  if (challenge.type === 'individual') {
    return { ...base, minPlayers: 1, maxPlayers: 1 };
  }

  return { ...base, minPlayers: 2, maxPlayers: 4 };
};

export const isValidChallengeEntry = (entry: any): entry is Challenge => {
  if (!entry || typeof entry !== 'object') return false;
  return (
    typeof entry.id === 'string' &&
    typeof entry.title === 'string' &&
    typeof entry.description === 'string' &&
    typeof entry.type === 'string' &&
    typeof entry.minPlayers === 'number' &&
    typeof entry.maxPlayers === 'number' &&
    (entry.timerOverrideSeconds === undefined ||
      entry.timerOverrideSeconds === null ||
      typeof entry.timerOverrideSeconds === 'number')
  );
};

export const computeTimerOverride = (value: string) => {
  if (value === '') {
    return null;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(5, Math.floor(parsed)) : null;
};
