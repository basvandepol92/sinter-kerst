import { describe, expect, it } from 'vitest';
import { spriteIsImage } from '../src/components/players/spriteAvatar.helpers';

describe('sprite avatar helpers', () => {
  it('flags sprite strings that resolve to images', () => {
    expect(spriteIsImage('😀')).toBe(false);
    expect(spriteIsImage('/assets/julot.png')).toBe(true);
    expect(spriteIsImage('data:image/gif;base64,abc')).toBe(true);
  });
});
