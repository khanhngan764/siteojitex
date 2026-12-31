import { useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { canUseFinePointer } from '../../lib/motionTokens.js';

export function Magnetic({ children, strength = 0.35, className, as = 'div', ...props }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 18, mass: 0.2 });
  const sy = useSpring(y, { stiffness: 220, damping: 18, mass: 0.2 });
  const Tag = motion[as] || motion.div;

  if (reduce || !canUseFinePointer()) {
    const Plain = as;
    return <Plain className={className} {...props}>{children}</Plain>;
  }

  function onMove(e) {
    if (!canUseFinePointer() || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  }
  function onLeave() { x.set(0); y.set(0); }

  return (
    <Tag ref={ref} className={className} style={{ x: sx, y: sy }} onPointerMove={onMove} onPointerLeave={onLeave} {...props}>
      {children}
    </Tag>
  );
}
