import React, { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { soundEngine } from '../utils/soundEngine';

export default function DialogueBox({
  speaker = '옆 반 선생님',
  text = '',
  onNext,
  showNextHint = true,
  nightMode = false,
  choicesAlign = 'center', // 'center' | 'right'
  children,
}) {
  const [displayed, setDisplayed] = useState('');
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    setDisplayed('');
    setIsDone(false);
    if (!text) return;

    let idx = 0;
    const timer = setInterval(() => {
      idx += 1;
      setDisplayed(text.slice(0, idx));
      if (idx % 2 === 1 && text[idx - 1] !== ' ') {
        soundEngine.playTypeTick();
      }
      if (idx >= text.length) {
        clearInterval(timer);
        setIsDone(true);
      }
    }, 28);

    return () => clearInterval(timer);
  }, [text]);

  const handleInteract = useCallback(() => {
    if (!isDone) {
      setDisplayed(text);
      setIsDone(true);
      return;
    }
    if (onNext) {
      soundEngine.playClick();
      onNext();
    }
  }, [isDone, text, onNext]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (
        document.activeElement &&
        ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)
      ) {
        return;
      }
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        handleInteract();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleInteract]);

  return (
    <div className="absolute inset-x-0 bottom-0 z-30 p-2.5 sm:p-4 md:px-6 md:pb-4 flex flex-col items-center pointer-events-none">
      {/* Optional choices rendered cleanly above the dialogue box */}
      {isDone && children && (
        <div
          className={`pointer-events-auto w-full max-w-4xl mb-2.5 flex flex-col ${
            choicesAlign === 'right' ? 'items-center sm:items-end' : 'items-center'
          }`}
        >
          <div className="w-full max-w-xl flex flex-col gap-2">{children}</div>
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        onClick={handleInteract}
        role="button"
        tabIndex={0}
        className={`pointer-events-auto relative w-full max-w-4xl rounded-2xl px-4 py-3 sm:px-6 sm:py-4 cursor-pointer select-none transition-colors ${
          nightMode
            ? 'glass-night text-slate-100'
            : 'glass-cream text-[#3a2a1e]'
        }`}
      >
        {/* Speaker Badge */}
        {speaker && (
          <div
            className={`absolute -top-3 left-4 sm:left-5 px-3 py-0.5 rounded-full text-[11px] sm:text-xs font-semibold tracking-wide shadow-sm ${
              nightMode
                ? 'bg-indigo-400/90 text-slate-950'
                : 'bg-[#d97742] text-amber-50'
            }`}
          >
            {speaker}
          </div>
        )}

        <p className="font-serif-kr text-[14px] sm:text-[16px] md:text-[17px] leading-[1.65] min-h-[2.6rem] sm:min-h-[3rem] pr-6 whitespace-pre-line">
          {displayed}
        </p>

        {isDone && showNextHint && onNext && (
          <motion.div
            animate={{ y: [0, 3, 0] }}
            transition={{ duration: 1.1, repeat: Infinity }}
            className={`absolute right-4 bottom-2.5 flex items-center gap-1 text-[11px] font-medium ${
              nightMode ? 'text-amber-200/90' : 'text-[#b85d2d]'
            }`}
          >
            <span className="hidden sm:inline opacity-75">Space / 클릭</span>
            <span>▼</span>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
