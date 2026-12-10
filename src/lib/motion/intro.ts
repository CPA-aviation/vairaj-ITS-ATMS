/**
 * Shared timing for the first-load page entrance, so the header (layout) and
 * the hero (page) play as one choreographed sequence. Seconds from the moment
 * fonts are ready.
 */
export const introTiming = {
  scene: 0, // 3D environment begins to emerge
  headline: 0.35, // first characters rise
  nav: 0.85, // navigation reveals
  support: 1.15, // supporting text
  ctas: 1.3, // CTAs stagger in
  cue: 1.7, // scroll cue
} as const;

let fontsReady: Promise<void> | null = null;

/** Resolves when web fonts are ready, or after `timeout` ms — whichever is first. */
export function whenFontsReady(timeout = 650): Promise<void> {
  if (!fontsReady) {
    const ready = document.fonts?.ready.then(() => undefined) ?? Promise.resolve();
    fontsReady = Promise.race([ready, new Promise<void>((r) => setTimeout(r, timeout))]);
  }
  return fontsReady;
}


/* Hero → header handshake: the header waits for the hero's intro to start
   so both play as one sequence (the hero may wait for its first 3D frame). */
let resolveIntroStart: () => void = () => {};
export const introStarted: Promise<void> = new Promise((resolve) => {
  resolveIntroStart = resolve;
});
export function signalIntroStart() {
  resolveIntroStart();
}

export const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
