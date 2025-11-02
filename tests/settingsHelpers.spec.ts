import { describe, expect, it } from 'vitest';
import { formatSeedLabel } from '../src/views/settings.helpers';

describe('settings helpers', () => {
  it('formats the seed label consistently', () => {
    expect(formatSeedLabel(1234)).toBe('Seed: 1234');
  });
});
