import { describe, expect, it } from 'vitest';
import { spriteIsImage, toggleSelection } from '../src/components/game/winnerSelect.helpers';

describe('winner select helpers', () => {
  it('detects when a sprite path represents an image', () => {
    expect(spriteIsImage('/foo.png')).toBe(true);
    expect(spriteIsImage('data:image/png;base64,abc')).toBe(true);
    expect(spriteIsImage('emoji')).toBe(false);
  });

  it('adds and removes selections deterministically', () => {
    const initial = ['a'];
    const added = toggleSelection(initial, 'b');
    expect(added).toEqual(['a', 'b']);

    const removed = toggleSelection(added, 'a');
    expect(removed).toEqual(['b']);
  });
});
