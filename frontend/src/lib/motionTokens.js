export const MOTION = {
  duration: {
    fast: 0.16,
    base: 0.28,
    smooth: 0.52,
    cinematic: 0.9
  },
  ease: {
    out: [0.22, 0.61, 0.36, 1],
    emph: [0.16, 1, 0.3, 1],
    snap: [0.34, 1.56, 0.64, 1]
  },
  stagger: {
    list: 0.06,
    hero: 0.09
  },
  distance: {
    sm: 24,
    md: 48
  }
};

export const viewportOnce = { once: true, amount: 0.18 };

export function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function canUseFinePointer() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(pointer: fine)').matches;
}
