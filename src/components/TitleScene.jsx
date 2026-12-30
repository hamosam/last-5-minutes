import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Coffee, Volume2, VolumeX } from 'lucide-react';
import { ASSETS } from '../data/gameData';
import DustParticles from './DustParticles';
import { soundEngine } from '../utils/soundEngine';

export default function TitleScene({
  initialName,
  onStart,
  muted,
  onToggleMute,
}) {
  const [nameInput, setNameInput] = useState(initialName || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    soundEngine.ensureContext();
    soundEngine.playChime();
    const trimmed = nameInput.trim();
    onStart(trimmed || '선생님');
  };

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* Background */}
      <motion.img
        src={ASSETS.bg.sunset}
        alt="노을 진 빈 교실"
        initial={{ scale: 1.06 }}
        animate={{ scale: 1 }}
        transition={{ duration: 2.2, ease: 'easeOut' }}
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#2c1a10]/55 via-amber-950/15 to-[#2c1a10]/25" />

      <DustParticles mode="sunset" count={32} />

      {/* Sound mute toggle top right */}
      <div className="absolute top-4 right-4 z-30">
        <button
          type="button"
          onClick={() => {
            soundEngine.ensureContext();
            onToggleMute();
          }}
          className="glass-cream-soft px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium text-[#4a3425] flex items-center gap-1.5 hover:bg-amber-50/90 transition cursor-pointer"
        >
          {muted ? (
            <VolumeX className="w-4 h-4 opacity-70" />
          ) : (
            <Volume2 className="w-4 h-4 text-[#d97742]" />
          )}
          <span>{muted ? '음소거 중' : '소리 켜짐'}</span>
        </button>
      </div>

      {/* Center Card */}
      <div className="relative z-20 w-full h-full flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="glass-cream w-full max-w-md rounded-3xl px-6 py-7 sm:px-9 sm:py-9 text-center"
        >
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 text-[#b45624] text-xs font-semibold tracking-wide mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>2026학년도 마지막 방과 후</span>
          </div>

          <h1 className="font-serif-kr text-2xl sm:text-3xl md:text-[34px] font-bold text-[#38261a] leading-snug tracking-tight">
            빈 교실의 마지막 5분
          </h1>
          <p className="mt-2.5 text-sm sm:text-[15px] text-[#6b503e] leading-relaxed">
            아이들이 모두 돌아간 노을 진 교실.<br />
            올 한 해 수고한 마음을 내려놓고 따뜻하게 퇴근해 볼까요?
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-3.5">
            <div className="text-left">
              <label
                htmlFor="teacher-name"
                className="block text-xs font-semibold text-[#7a5b46] mb-1.5 ml-1"
              >
                어떻게 불러드릴까요? (비워두면 &apos;선생님&apos;)
              </label>
              <input
                id="teacher-name"
                type="text"
                maxLength={14}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="예: 믹스커피 쌤, 노을 쌤, 방학만세 쌤"
                className="w-full rounded-xl bg-white/80 border border-amber-900/15 px-4 py-3 text-sm sm:text-base text-[#3a2a1e] placeholder:text-[#a88d7a] focus:outline-none focus:ring-2 focus:ring-[#d97742]/50 transition"
              />
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="w-full rounded-xl bg-gradient-to-r from-[#d97742] to-[#c96234] text-amber-50 font-semibold py-3.5 text-sm sm:text-base shadow-lg shadow-orange-950/20 hover:brightness-105 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <Coffee className="w-4 h-4" />
              <span>노을 진 교실로 들어가기</span>
            </motion.button>
          </form>

          <p className="mt-4 text-[11px] text-[#8f7460]">
            ※ 소리를 켜시면 따뜻한 효과음과 함께 즐길 수 있어요.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
