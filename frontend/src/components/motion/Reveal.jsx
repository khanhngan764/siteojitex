import { motion, useReducedMotion } from 'motion/react';
import { MOTION, viewportOnce } from '../../lib/motionTokens.js';

const variants = {
  'fade-up': { hidden: { opacity: 0, y: 32, filter: 'blur(8px)' }, show: { opacity: 1, y: 0, filter: 'blur(0px)' } },
  'fade-down': { hidden: { opacity: 0, y: -24, filter: 'blur(8px)' }, show: { opacity: 1, y: 0, filter: 'blur(0px)' } },
  'fade-left': { hidden: { opacity: 0, x: 32, filter: 'blur(8px)' }, show: { opacity: 1, x: 0, filter: 'blur(0px)' } },
  'fade-right': { hidden: { opacity: 0, x: -32, filter: 'blur(8px)' }, show: { opacity: 1, x: 0, filter: 'blur(0px)' } },
  'scale': { hidden: { opacity: 0, scale: 0.96, filter: 'blur(8px)' }, show: { opacity: 1, scale: 1, filter: 'blur(0px)' } },
  'blur': { hidden: { opacity: 0, filter: 'blur(14px)' }, show: { opacity: 1, filter: 'blur(0px)' } }
};

export function Reveal({
  as = 'div',
  variant = 'fade-up',
  delay = 0,
  duration = MOTION.duration.smooth,
  amount = viewportOnce.amount,
  once = true,
  className,
  children,
  ...props
}) {
  const reduce = useReducedMotion();
  const Tag = motion[as] || motion.div;
  if (reduce) {
    const Plain = as;
    return <Plain className={className} {...props}>{children}</Plain>;
  }
  const v = variants[variant] || variants['fade-up'];
  return (
    <Tag
      className={className}
      variants={v}
      initial="hidden"
      whileInView="show"
      viewport={{ once, amount }}
      transition={{ duration, delay, ease: MOTION.ease.out }}
      {...props}
    >
      {children}
    </Tag>
  );
}
