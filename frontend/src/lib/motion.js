/**
 * Motion preference shared by every behaviour module.
 * Evaluated once on module load: the page never mixes smooth and reduced
 * choreography halfway through a session.
 */
export const REDUCE_MOTION =
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** `auto` for reduced-motion visitors, `smooth` for everyone else. */
export function motionBehavior() {
  return REDUCE_MOTION ? 'auto' : 'smooth';
}
