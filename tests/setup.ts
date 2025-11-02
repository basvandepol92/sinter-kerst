import { afterEach, vi } from 'vitest';

afterEach(() => {
  vi.clearAllMocks();
  vi.resetAllMocks();
  vi.clearAllTimers();
  try {
    vi.useRealTimers();
  } catch {
    // ignore if timers were not faked
  }
});
