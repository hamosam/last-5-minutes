import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

export default function DustParticles({ mode = 'sunset', count = 26 }) {
  const particles = useMemo(() => {
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      top: Math.random() * 100,
      size: 2.5 + Math.random() * 4.5,
      duration: 7 + Math.random() * 9,
      delay: Math.random() * 5,
      driftX: (Math.random() - 0.5) * 45,
      driftY: -25 - Math.random() * 40,
      opacity: 0.25 + Math.random() * 0.5,
    }));
  }, [count]);

  const colorClass =
    mode === 'night'
      ? 'bg-blue-100 shadow-[0_0_8px_rgba(191,219,254,0.8)]'
      : 'bg-amber-100 shadow-[0_0_10px_rgba(253,230,138,0.85)]';

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-10">
      {particles.map((p) => (
        <motion.span
          key={p.id}
          className={`absolute rounded-full ${colorClass}`}
          style={{
            left: `${p.left}%`,
            top: `${p.top}%`,
            width: p.size,
            height: p.size,
          }}
          initial={{ opacity: 0, x: 0, y: 0 }}
          animate={{
            opacity: [0, p.opacity, p.opacity * 0.4, p.opacity, 0],
            x: [0, p.driftX * 0.5, p.driftX],
            y: [0, p.driftY * 0.5, p.driftY],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}
