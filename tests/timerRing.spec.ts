import { describe, expect, it } from 'vitest';
import { createApp, nextTick } from 'vue';
import TimerRing from '../src/components/game/TimerRing.vue';

const mountComponent = async (props: Record<string, unknown>) => {
  const container = document.createElement('div');
  const app = createApp(TimerRing, props);
  const vm = app.mount(container);
  await nextTick();
  return { container, app, vm };
};

describe('TimerRing component', () => {
  it('renders the remaining seconds clamped to zero', async () => {
    const { container, app } = await mountComponent({
      duration: 60,
      remaining: -2,
      status: 'idle'
    });

    const value = container.querySelector('.value span');
    expect(value?.textContent).toBe('0s');
    app.unmount();
  });

  it('computes dash styles based on remaining time', async () => {
    const duration = 60;
    const remaining = 30;
    const { container, app } = await mountComponent({
      duration,
      remaining,
      status: 'running'
    });

    const progressCircle = container.querySelector('circle.progress');
    expect(progressCircle).not.toBeNull();
    const style = progressCircle!.getAttribute('style') ?? '';

    const circumference = 2 * Math.PI * 44;
    const expectedOffset = circumference * 0.5;

    expect(style).toContain(`stroke-dasharray: ${circumference}`);
    expect(style).toContain(`stroke-dashoffset: ${expectedOffset}`);
    app.unmount();
  });

  it('caps dash offset when remaining exceeds duration', async () => {
    const duration = 60;
    const remaining = 80;
    const { container, app } = await mountComponent({
      duration,
      remaining,
      status: 'running'
    });

    const progressCircle = container.querySelector('circle.progress');
    const style = progressCircle!.getAttribute('style') ?? '';

    expect(style).toContain('stroke-dashoffset: 0');
    app.unmount();
  });
});
