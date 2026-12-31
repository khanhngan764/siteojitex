import { $$ } from '../lib/dom.js';
import { REDUCE_MOTION } from '../lib/motion.js';

/**
 * Reveal-on-scroll: every `[data-reveal]` element gets `.is-revealed` when it
 * enters the viewport (threshold 0.1, trimmed bottom margin). Reduced motion
 * or missing IntersectionObserver reveals everything immediately.
 */
export function initReveal() {
  const items = $$('[data-reveal]');
  if (!items.length) return { dispose() {} };

  if (REDUCE_MOTION || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-revealed'));
    return { dispose() {} };
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-revealed');
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });

  items.forEach((el) => observer.observe(el));

  return {
    dispose() {
      observer.disconnect();
    }
  };
}
