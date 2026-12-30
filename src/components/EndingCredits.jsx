import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';

export default function EndingCredits({
  currentTeacher,
  fellowTeachers = [],
  onClose,
}) {
  return (
    <div className="absolute inset-0 z-40 overflow-hidden bg-gradient-to-b from-[#070b14]/80 via-[#0b1222]/65 to-[#070b14]/85 backdrop-blur-[2px]">
      {/* Close / Skip button */}
      <button
        type="button"
        onClick={onClose}
        className="absolute top-3 left-3 sm:top-4 sm:left-4 z-50 glass-night rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-amber-100 hover:bg-slate-800/80 transition flex items-center gap-1.5 cursor-pointer"
      >
        <X className="w-4 h-4 text-amber-300" />
        <span>티켓으로 돌아가기</span>
      </button>

      {/* Soft top & bottom fade mask for cinematic credit roll */}
      <div
        className="w-full h-full flex justify-center overflow-hidden px-4"
        style={{
          maskImage:
            'linear-gradient(to bottom, transparent 0%, black 14%, black 86%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, black 14%, black 86%, transparent 100%)',
        }}
      >
        <motion.div
          initial={{ y: '78vh' }}
          animate={{ y: '-115%' }}
          transition={{ duration: 28, ease: 'linear' }}
          onAnimationComplete={onClose}
          className="w-full max-w-xl text-center text-amber-50/95 space-y-10 py-10"
        >
          {/* Opening Title */}
          <div className="space-y-2">
            <div className="text-[11px] tracking-[0.28em] text-amber-300/80 uppercase font-semibold">
              2026 ENDING CREDITS
            </div>
            <h2 className="font-serif-kr text-2xl sm:text-3xl font-bold text-amber-50">
              빈 교실의 마지막 5분
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 font-serif-kr">
              올 한 해 교실을 지켜낸 모든 선생님들께 바칩니다
            </p>
          </div>

          {/* Highlighted Current Player (only when opted in) */}
          {currentTeacher && (
            <div className="space-y-2.5 pt-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>오늘 불을 끄고 퇴근한 선생님</span>
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <div className="font-serif-kr text-2xl sm:text-3xl font-bold text-amber-200 drop-shadow-[0_0_14px_rgba(253,224,71,0.45)]">
                {currentTeacher}
              </div>
            </div>
          )}

          {/* Fellow Teachers Credit Grid */}
          <div className="space-y-4 pt-4">
            <div className="text-xs tracking-[0.2em] text-amber-200/75 font-semibold">
              2026학년도를 함께 버텨낸 동료 선생님들
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3 font-serif-kr text-sm sm:text-[15px] text-slate-100/90">
              {fellowTeachers.map((name) => (
                <div key={name} className="py-0.5">
                  {name}
                </div>
              ))}
            </div>
          </div>

          {/* Final Dedication */}
          <div className="space-y-3 pt-10 pb-6 font-serif-kr">
            <p className="text-sm sm:text-base text-amber-100/90 leading-relaxed">
              아이들의 1년 치 웃음 뒤에는
              <br />
              늘 선생님의 보이지 않는 다정함이 있었습니다.
            </p>
            <p className="text-base sm:text-lg font-bold text-amber-200 pt-2">
              2026학년도, 정말 수고 많으셨습니다.
              <br />
              따뜻하고 편안한 방학 되세요.
            </p>
            <div className="text-[11px] tracking-[0.25em] text-slate-400 pt-4">
              — FIN —
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
