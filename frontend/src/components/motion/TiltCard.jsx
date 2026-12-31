import { useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';
import { canUseFinePointer } from '../../lib/motionTokens.js';

/**
 * 3D tilt wrapper. Desktop/pointer-fine only.
 */
export function TiltCard({ as = 'div', children, className, max = 8, scale = 1.02, glare = true, ...props }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const [tilting, setTilting] = useState(false);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rx = useSpring(useTransform(py, [-0.5, 0.5], [max, -max]), { stiffness: 220, damping: 20 });
  const ry = useSpring(useTransform(px, [-0.5, 0.5], [-max, max]), { stiffness: 220, damping: 20 });
  const s = useSpring(1, { stiffness: 220, damping: 20 });
  const glareX = useTransform(px, [-0.5, 0.5], [0, 100]);
  const glareY = useTransform(py, [-0.5, 0.5], [0, 100]);
  const glareOpacity = useMotionValue(0);
  const glareBg = useTransform([glareX, glareY], ([gx, gy]) => `radial-gradient(circle at ${gx}% ${gy}%, rgba(255,255,255,.28), rgba(255,255,255,0) 55%)`);

  const offTimer = useRef(0);

  function onMove(e) {
    if (reduce || !canUseFinePointer() || !ref.current) return;
    if (offTimer.current) { window.clearTimeout(offTimer.current); offTimer.current = 0; }
    if (!tilting) setTilting(true);
    const r = ref.current.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width - 0.5);
    py.set((e.clientY - r.top) / r.height - 0.5);
    s.set(scale);
    glareOpacity.set(1);
  }
  function onLeave() {
    px.set(0); py.set(0); s.set(1); glareOpacity.set(0);
    if (offTimer.current) window.clearTimeout(offTimer.current);
    offTimer.current = window.setTimeout(() => { setTilting(false); offTimer.current = 0; }, 420);
  }

  if (reduce || !canUseFinePointer()) {
    const Plain = as;
    return <Plain className={className} {...props}>{children}</Plain>;
  }

  const Tag = motion[as] || motion.div;
  return (
    <Tag
      ref={ref}
      className={className}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={tilting
        ? { rotateX: rx, rotateY: ry, scale: s, transformPerspective: 900, transformStyle: 'preserve-3d', position: 'relative' }
        : { position: 'relative' }}
      {...props}
    >
      {children}
      {glare ? (
        <motion.span
          aria-hidden="true"
          style={{ position: 'absolute', inset: 0, borderRadius: 'inherit', pointerEvents: 'none', background: glareBg, opacity: glareOpacity, mixBlendMode: 'screen' }}
        />
      ) : null}
    </Tag>
  );
}
