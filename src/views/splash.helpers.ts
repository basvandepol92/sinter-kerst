type AudioEngine = {
  ensureContext: () => Promise<void | AudioContext>;
  startLoop: () => Promise<void> | void;
};

type Router = {
  push: (path: string) => void;
};

export const startGameFlow = async (audio: AudioEngine, router: Router) => {
  await audio.ensureContext();
  await audio.startLoop();
  router.push('/spel');
};
