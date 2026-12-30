import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ASSETS } from '../data/gameData';

export default function CharacterSprite({
  emotion = 'smile',
  position = 'center', // 'center' | 'left' | 'right'
  size = 'normal', // 'normal' | 'compact'
  className = '',
}) {
  const src = ASSETS.char[emotion] || ASSETS.char.smile;

  const posClass =
    position === 'left'
      ? 'left-[1.5%] sm:left-[3%]'
      : position === 'right'
        ? 'right-[1.5%] sm:right-[3%]'
        : 'left-1/2 -translate-x-1/2';

  const sizeClass =
    size === 'compact'
      ? 'h-[48%] sm:h-[56%] max-h-[380px]'
      : 'h-[60%] sm:h-[68%] max-h-[490px]';

  return (
    <div
      className={`pointer-events-none absolute bottom-0 z-20 flex items-end select-none ${posClass} ${className}`}
    >
      <motion.div
        animate={{ y: [0, -3.5, 0] }}
        transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
        className="relative flex items-end"
      >
        <AnimatePresence mode="wait">
          <motion.img
            key={emotion}
            src={src}
            alt="옆 반 선생님"
            draggable={false}
            initial={{ opacity: 0, y: 10, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.99 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className={`${sizeClass} w-auto object-contain drop-shadow-[0_12px_22px_rgba(38,22,12,0.32)]`}
          />
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
