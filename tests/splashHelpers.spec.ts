import { describe, expect, it, vi } from 'vitest';
import { startGameFlow } from '../src/views/splash.helpers';

describe('splash helpers', () => {
  it('awaits audio readiness before routing to the game view', async () => {
    const ensureContext = vi.fn().mockResolvedValue(undefined);
    const startLoop = vi.fn().mockResolvedValue(undefined);
    const push = vi.fn();

    await startGameFlow({ ensureContext, startLoop }, { push });

    expect(ensureContext).toHaveBeenCalledTimes(1);
    expect(startLoop).toHaveBeenCalledTimes(1);
    expect(push).toHaveBeenCalledWith('/spel');
  });
});
