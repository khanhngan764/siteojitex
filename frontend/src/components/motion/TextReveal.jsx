import { motion, useReducedMotion } from 'motion/react';
import { MOTION, viewportOnce } from '../../lib/motionTokens.js';

/**
 * Splits text into words/lines for reveal. Use for short headings.
 */
export function TextReveal({ text, as = 'span', mode = 'words', className, delay = 0, stagger = MOTION.stagger.hero, ...props }) {
  const reduce = useReducedMotion();
  const Tag = as;
  if (reduce || typeof text !== 'string') {
    return <Tag className={className} {...props}>{text}</Tag>;
  }
  const parts = mode === 'chars' ? [...text] : text.split(/(\s+)/);
  let i = 0;
  return (
    <Tag className={className} aria-label={text} {...props}>
      {parts.map((part, idx) => {
        if (mode !== 'chars' && /^\s+$/.test(part)) return <span key={idx} aria-hidden="true"> </span>;
        const d = delay + i * stagger;
        i += 1;
        return (
          <span key={idx} style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'top' }} aria-hidden="true">
            <motion.span
              style={{ display: 'inline-block', whiteSpace: part === ' ' ? 'pre' : 'normal' }}
              initial={{ y: '110%', opacity: 0, filter: 'blur(6px)' }}
              whileInView={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
              viewport={{ once: true, amount: viewportOnce.amount }}
              transition={{ duration: MOTION.duration.smooth, delay: d, ease: MOTION.ease.emph }}
            >
              {part === ' ' ? '\u00A0' : part}
            </motion.span>
          </span>
        );
      })}
    </Tag>
  );
}
