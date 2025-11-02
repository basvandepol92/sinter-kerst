import type { Challenge, ChallengeType } from '../types/game';
import type { Player } from '../types/game';

type RandomFn = () => number;

export const pickRandomChallenge = (
  challenges: Challenge[],
  randomFn: RandomFn = Math.random
) => {
  if (!challenges.length) return null;
  const index = Math.floor(randomFn() * challenges.length);
  return challenges[index];
};

export const generateRandomPlayerMix = (
  players: Player[],
  type: ChallengeType,
  randomFn: RandomFn = Math.random
) => {
  if (!players.length) {
    return [
      { id: `none-${randomFn()}`, name: '???', sprite: '', color: '#eee', accent: '#fff' }
    ];
  }

  const shuffled = [...players].sort(() => randomFn() - 0.5);
  const min = type === 'individual' ? 1 : 2;
  const max = type === 'individual' ? 1 : Math.min(4, shuffled.length);

  const clamp = (value: number) => Math.min(Math.max(value, min), max);

  if (max < min) {
    return shuffled.slice(0, max).map((player) => toPreview(player, randomFn));
  }

  const span = max - min + 1;
  const count = clamp(Math.floor(randomFn() * span) + min);
  return shuffled.slice(0, count).map((player) => toPreview(player, randomFn));
};

export const toPreview = (player: Player, randomFn: RandomFn = Math.random) => ({
  id: `${player.id}-${randomFn()}`,
  name: player.name,
  sprite: player.sprite,
  color: player.color,
  accent: player.accent
});

export const resolveSafeTimerDuration = (
  currentLimit: number | null | undefined,
  fallbackSeconds: number,
  defaultSeconds = 60
) => {
  const value = Number(currentLimit ?? fallbackSeconds ?? 0);
  if (!Number.isFinite(value) || value <= 0) {
    return defaultSeconds;
  }
  return value;
};
