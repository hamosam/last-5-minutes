import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eraser, Sparkles, Check, Plus, X } from 'lucide-react';
import { ASSETS, CHALK_PRESETS } from '../data/gameData';
import CharacterSprite from './CharacterSprite';
import DialogueBox from './DialogueBox';
import { soundEngine } from '../utils/soundEngine';

const MAX_WORDS = 6;

const CHALK_COLORS = [
  'rgba(252, 250, 242, 0.94)',
  'rgba(254, 243, 199, 0.92)',
  'rgba(254, 226, 226, 0.9)',
  'rgba(224, 242, 254, 0.9)',
];

// Balanced scatter coordinates (percentage of 900x420 canvas) based on count
function getWordSlots(count) {
  if (count === 1) {
    return [{ x: 0.5, y: 0.5, angle: -2, sizeScale: 1.15 }];
  }
  if (count === 2) {
    return [
      { x: 0.34, y: 0.42, angle: -4, sizeScale: 0.95 },
      { x: 0.67, y: 0.6, angle: 3, sizeScale: 0.95 },
    ];
  }
  if (count === 3) {
    return [
      { x: 0.28, y: 0.36, angle: -5, sizeScale: 0.85 },
      { x: 0.7, y: 0.38, angle: 4, sizeScale: 0.85 },
      { x: 0.5, y: 0.68, angle: -2, sizeScale: 0.9 },
    ];
  }
  if (count === 4) {
    return [
      { x: 0.29, y: 0.33, angle: -4, sizeScale: 0.78 },
      { x: 0.71, y: 0.34, angle: 3, sizeScale: 0.78 },
      { x: 0.31, y: 0.68, angle: 2, sizeScale: 0.78 },
      { x: 0.69, y: 0.67, angle: -3, sizeScale: 0.78 },
    ];
  }
  return [
    { x: 0.24, y: 0.3, angle: -5, sizeScale: 0.7 },
    { x: 0.52, y: 0.28, angle: 2, sizeScale: 0.7 },
    { x: 0.78, y: 0.34, angle: 4, sizeScale: 0.7 },
    { x: 0.27, y: 0.68, angle: 3, sizeScale: 0.7 },
    { x: 0.54, y: 0.7, angle: -2, sizeScale: 0.7 },
    { x: 0.79, y: 0.67, angle: -4, sizeScale: 0.7 },
  ];
}

export default function ChalkboardEvent({ onComplete }) {
  const [phase, setPhase] = useState('select'); // 'select' | 'erase' | 'done'
  const [selectedWords, setSelectedWords] = useState([]);
  const [customInput, setCustomInput] = useState('');
  const [erasePercent, setErasePercent] = useState(0);
  const [dustPuffs, setDustPuffs] = useState([]);

  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const initialPixelsRef = useRef(0);
  const strokeCountRef = useRef(0);
  const completedRef = useRef(false);

  const togglePreset = (tag) => {
    soundEngine.playClick();
    setSelectedWords((prev) => {
      if (prev.includes(tag)) {
        return prev.filter((w) => w !== tag);
      }
      if (prev.length >= MAX_WORDS) return prev;
      return [...prev, tag];
    });
  };

  const handleAddCustom = (e) => {
    e.preventDefault();
    const clean = customInput.trim();
    if (!clean || selectedWords.length >= MAX_WORDS) return;
    soundEngine.playClick();
    if (!selectedWords.includes(clean)) {
      setSelectedWords((prev) => [...prev, clean]);
    }
    setCustomInput('');
  };

  const handleRemoveWord = (word) => {
    soundEngine.playClick();
    setSelectedWords((prev) => prev.filter((w) => w !== word));
  };

  const handleStartErase = () => {
    if (selectedWords.length === 0) return;
    soundEngine.playClick();
    setErasePercent(0);
    completedRef.current = false;
    setPhase('erase');
  };

  // Draw all selected chalk words onto the canvas (wait for webfont ready)
  useEffect(() => {
    if (phase !== 'erase' || !canvasRef.current) return;
    let cancelled = false;

    const drawChalk = () => {
      if (cancelled || !canvasRef.current) return;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });

      const width = 900;
      const height = 420;
      canvas.width = width;
      canvas.height = height;

      ctx.clearRect(0, 0, width, height);

      const slots = getWordSlots(selectedWords.length);

      selectedWords.forEach((word, idx) => {
        const slot = slots[idx] || slots[slots.length - 1];
        const baseSize = word.length > 9 ? 74 : word.length > 6 ? 92 : 112;
        const fontSize = Math.round(baseSize * slot.sizeScale);

        ctx.save();
        ctx.translate(width * slot.x, height * slot.y);
        ctx.rotate((slot.angle * Math.PI) / 180);
        ctx.font = `400 ${fontSize}px "Nanum Pen Script", "Gowun Batang", cursive`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = 'rgba(255, 252, 240, 0.38)';
        ctx.shadowBlur = 9;
        ctx.fillStyle = CHALK_COLORS[idx % CHALK_COLORS.length];
        ctx.fillText(word, 0, 0);
        ctx.restore();
      });

      // Subtle chalk grain texture across the board
      ctx.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < 850; i++) {
        const rx = Math.random() * width;
        const ry = Math.random() * height;
        ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.34})`;
        ctx.fillRect(rx, ry, 2, 2);
      }
      ctx.globalCompositeOperation = 'source-over';

      // Count initial chalk pixels
      const imgData = ctx.getImageData(0, 0, width, height).data;
      let count = 0;
      for (let i = 3; i < imgData.length; i += 16) {
        if (imgData[i] > 50) count++;
      }
      initialPixelsRef.current = Math.max(count, 1);
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(drawChalk);
    } else {
      drawChalk();
    }

    return () => {
      cancelled = true;
    };
  }, [phase, selectedWords]);

  const checkProgress = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || completedRef.current) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let remaining = 0;
    for (let i = 3; i < imgData.length; i += 16) {
      if (imgData[i] > 50) remaining++;
    }
    const erasedRatio = Math.min(
      1,
      Math.max(0, 1 - remaining / initialPixelsRef.current)
    );
    const pct = Math.round(erasedRatio * 100);
    setErasePercent(pct);

    if (pct >= 75 && !completedRef.current) {
      completedRef.current = true;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      setErasePercent(100);
      soundEngine.playChime();
      setTimeout(() => {
        setPhase('done');
      }, 320);
    }
  }, []);

  const eraseAt = (clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas || completedRef.current) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    const ctx = canvas.getContext('2d');
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    const grad = ctx.createRadialGradient(x, y, 12, x, y, 56);
    grad.addColorStop(0, 'rgba(0,0,0,1)');
    grad.addColorStop(0.75, 'rgba(0,0,0,0.85)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    soundEngine.playChalkErase();

    strokeCountRef.current += 1;
    if (strokeCountRef.current % 3 === 0) {
      const id = Date.now() + Math.random();
      const px = ((clientX - rect.left) / rect.width) * 100;
      const py = ((clientY - rect.top) / rect.height) * 100;
      setDustPuffs((prev) => [...prev.slice(-14), { id, x: px, y: py }]);
      checkProgress();
    }
  };

  const erasedSummary =
    selectedWords.length > 1
      ? `${selectedWords[0]} 외 ${selectedWords.length - 1}개`
      : selectedWords[0] || '';

  return (
    <div className="relative w-full h-full overflow-hidden select-none">
      <img
        src={ASSETS.bg.chalkboard}
        alt="칠판"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-black/10 pointer-events-none" />

      {/* PHASE 1: MULTI-SELECT STRESS KEYWORDS */}
      {phase === 'select' && (
        <>
          <CharacterSprite
            emotion="laugh"
            position="left"
            size="compact"
            className="hidden lg:flex"
          />

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute inset-x-0 top-[9%] sm:top-[11%] z-30 flex justify-center lg:pl-44 px-4"
          >
            <div className="glass-cream w-full max-w-xl rounded-2xl p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2 text-[#2d5a3f] font-bold text-sm sm:text-base">
                  <Eraser className="w-4 h-4" />
                  <span>지워버릴 올해의 짐을 골라주세요 (여러 개 가능)</span>
                </div>
                <span className="text-xs font-bold text-[#7c5c43] shrink-0">
                  {selectedWords.length} / {MAX_WORDS}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-3.5">
                {CHALK_PRESETS.map((tag) => {
                  const isSelected = selectedWords.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => togglePreset(tag)}
                      className={`px-3 py-1.5 rounded-full text-xs sm:text-sm font-medium transition flex items-center gap-1 cursor-pointer ${
                        isSelected
                          ? 'bg-[#2d5a3f] text-amber-50 shadow-sm'
                          : 'bg-[#2d5a3f]/10 text-[#1f432e] hover:bg-[#2d5a3f]/20'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                      <span>#{tag}</span>
                    </button>
                  );
                })}
              </div>

              {/* Custom input to add more words */}
              <form onSubmit={handleAddCustom} className="flex gap-2 mb-3">
                <input
                  type="text"
                  maxLength={14}
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  placeholder="직접 추가하고 싶은 말이 있다면 입력..."
                  className="flex-1 rounded-xl bg-white/85 border border-amber-900/15 px-3.5 py-2 text-xs sm:text-sm text-[#3a2a1e] placeholder:text-[#9c826f] focus:outline-none focus:ring-2 focus:ring-emerald-600/40"
                />
                <button
                  type="submit"
                  disabled={!customInput.trim() || selectedWords.length >= MAX_WORDS}
                  className="px-3.5 py-2 rounded-xl bg-[#2f5d43]/15 text-[#1f432e] text-xs sm:text-sm font-bold disabled:opacity-40 hover:bg-[#2f5d43]/25 transition flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>추가</span>
                </button>
              </form>

              {/* Selected chips + Start button */}
              <div className="pt-2.5 border-t border-amber-900/10 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5 flex-1 min-w-0">
                  {selectedWords.length === 0 ? (
                    <span className="text-xs text-[#8a6d58]">
                      위 태그를 하나 이상 선택하거나 직접 추가해 보세요.
                    </span>
                  ) : (
                    selectedWords.map((w) => (
                      <span
                        key={w}
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/15 text-[#7a3f1d] text-xs font-semibold"
                      >
                        {w}
                        <button
                          type="button"
                          onClick={() => handleRemoveWord(w)}
                          className="hover:text-rose-700 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))
                  )}
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  disabled={selectedWords.length === 0}
                  onClick={handleStartErase}
                  className="px-4 py-2 rounded-xl bg-[#2f5d43] text-amber-50 text-xs sm:text-sm font-bold disabled:opacity-40 hover:bg-[#244a35] transition shadow-md shrink-0 cursor-pointer"
                >
                  칠판에 적기 ({selectedWords.length}개)
                </motion.button>
              </div>
            </div>
          </motion.div>

          <DialogueBox
            speaker="옆 반 선생님"
            text="올해 제일 속 썩였던 것들, 칠판에 다 적어봐요. 아무도 안 보니까 오늘 시원하게 지워버려요!"
            showNextHint={false}
          />
        </>
      )}

      {/* PHASE 2: INTERACTIVE CHALK ERASING */}
      {phase === 'erase' && (
        <>
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-40 glass-cream rounded-full px-4 py-1.5 flex items-center gap-3">
            <span className="text-xs sm:text-sm font-bold text-[#2b4d38] flex items-center gap-1.5">
              <Eraser className="w-4 h-4 text-[#d97742]" />
              문질러서 지우기
            </span>
            <div className="w-24 sm:w-32 h-2 rounded-full bg-amber-900/15 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-amber-500 transition-all duration-150"
                style={{
                  width: `${Math.min(100, Math.round((erasePercent / 75) * 100))}%`,
                }}
              />
            </div>
            <span className="text-xs font-bold text-[#7c5c43] w-9 text-right">
              {Math.min(100, Math.round((erasePercent / 75) * 100))}%
            </span>
          </div>

          <div
            className="absolute left-[6%] top-[13%] w-[88%] h-[68%] z-30 cursor-grab active:cursor-grabbing"
            style={{ touchAction: 'none' }}
          >
            <canvas
              ref={canvasRef}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                isDrawingRef.current = true;
                eraseAt(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (!isDrawingRef.current) return;
                eraseAt(e.clientX, e.clientY);
              }}
              onPointerUp={() => {
                isDrawingRef.current = false;
                checkProgress();
              }}
              onPointerCancel={() => {
                isDrawingRef.current = false;
              }}
              className="w-full h-full"
            />

            <AnimatePresence>
              {dustPuffs.map((p) => (
                <motion.span
                  key={p.id}
                  initial={{ opacity: 0.75, scale: 0.6, y: 0 }}
                  animate={{ opacity: 0, scale: 1.7, y: 38 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.65, ease: 'easeOut' }}
                  style={{ left: `${p.x}%`, top: `${p.y}%` }}
                  className="pointer-events-none absolute w-5 h-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-50/70 blur-[3px]"
                />
              ))}
            </AnimatePresence>
          </div>

          <div className="absolute bottom-4 inset-x-0 z-30 flex justify-center pointer-events-none px-4">
            <div className="glass-cream-soft rounded-full px-5 py-2 text-xs sm:text-sm font-medium text-[#3b291d]">
              마우스나 손가락으로 칠판 위 글자들을 쓱싹쓱싹 문질러 지워주세요!
            </div>
          </div>
        </>
      )}

      {/* PHASE 3: COMPLETED */}
      {phase === 'done' && (
        <>
          <CharacterSprite emotion="proud" position="center" />

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute top-14 left-1/2 -translate-x-1/2 z-30 glass-cream rounded-full px-5 py-2 flex items-center gap-2 text-emerald-800 font-bold text-xs sm:text-sm shadow-lg"
          >
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>&lsquo;{erasedSummary}&rsquo; 말끔하게 비우기 완료!</span>
          </motion.div>

          <DialogueBox
            speaker="옆 반 선생님"
            text="오, 깔끔해졌다! 올해 힘들었던 것들, 이제 진짜 끝이에요. 자, 교탁 쪽으로 잠깐 와 봐요. 제가 방학 처방전 하나 써드릴게요."
            onNext={() =>
              onComplete({
                erasedText: erasedSummary,
                erasedList: selectedWords,
              })
            }
          />
        </>
      )}
    </div>
  );
}
