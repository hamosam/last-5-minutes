import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Printer, CheckCircle2, ReceiptText } from 'lucide-react';
import { ASSETS } from '../data/gameData';
import CharacterSprite from './CharacterSprite';
import { soundEngine } from '../utils/soundEngine';

const SLIDERS = [
  { key: 'coffee', label: '식은 커피 마신 날', unit: '잔', max: 200, step: 5 },
  { key: 'patience', label: '참을 인 새긴 횟수', unit: '회', max: 500, step: 10 },
  { key: 'overtime', label: '퇴근 넘겨 불 켜둔 날', unit: '일', max: 120, step: 5 },
  { key: 'smiles', label: '아이들 때문에 피식 웃은 순간', unit: '번', max: 365, step: 5 },
];

export default function ReceiptEvent({ teacherName, initialData, onComplete, onBack }) {
  const [values, setValues] = useState(
    initialData || {
      coffee: 95,
      patience: 180,
      overtime: 35,
      smiles: 145,
    }
  );
  const [printed, setPrinted] = useState(false);

  const handlePrint = () => {
    soundEngine.playReceiptPrint();
    setPrinted(true);
  };

  return (
    <div className="relative w-full h-full overflow-hidden">
      <img
        src={ASSETS.bg.sunset}
        alt="교탁 위 계산기"
        className="absolute inset-0 w-full h-full object-cover scale-115 blur-[4px] brightness-95"
      />
      <div className="absolute inset-0 bg-[#2d1c12]/35" />

      <CharacterSprite
        emotion={printed ? 'proud' : 'smile'}
        position="left"
        size="compact"
        className="hidden md:flex"
      />

      <div className="relative z-30 w-full h-full flex items-center justify-center p-4 md:pl-52">
        {!printed ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-cream w-full max-w-md rounded-3xl p-5 sm:p-6 max-h-[84vh] overflow-y-auto custom-scroll"
          >
            <div className="flex items-center gap-2 text-[#a84d20] text-xs font-bold mb-1">
              <ReceiptText className="w-4 h-4" />
              <span>2026 교단 정산서</span>
            </div>
            <h2 className="font-serif-kr text-lg sm:text-xl font-bold text-[#382518]">
              &ldquo;잠깐, 1년 동안 애쓴 거 영수증은 뽑고 가야죠.&rdquo;
            </h2>
            <p className="text-xs text-[#6f5542] mt-1 mb-5">
              올해 교실에서의 기억을 떠올리며 슬라이더를 맞춰보세요.
            </p>

            <div className="space-y-4">
              {SLIDERS.map((s) => (
                <div key={s.key}>
                  <div className="flex justify-between text-xs sm:text-sm font-semibold text-[#473224] mb-1.5">
                    <span>{s.label}</span>
                    <span className="text-[#c55e2b] font-bold">
                      {values[s.key]}
                      {s.unit}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={s.max}
                    step={s.step}
                    value={values[s.key]}
                    onChange={(e) =>
                      setValues((prev) => ({
                        ...prev,
                        [s.key]: Number(e.target.value),
                      }))
                    }
                    className="warm-slider"
                  />
                </div>
              ))}
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={handlePrint}
              className="mt-6 w-full py-3 rounded-xl bg-gradient-to-r from-[#d97742] to-[#c45b2c] text-amber-50 font-semibold text-sm shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>영수증 출력하기</span>
            </motion.button>
          </motion.div>
        ) : (
          /* Thermal Receipt Printing Animation */
          <div className="w-full max-w-sm flex flex-col items-center">
            {/* Printer Slot Bar */}
            <div className="w-[92%] h-3 rounded-full bg-[#3b2c23] shadow-inner border border-amber-100/20 z-20" />

            <div className="w-[88%] overflow-hidden -mt-1.5 pt-1.5 pb-4">
              <motion.div
                initial={{ y: '-100%' }}
                animate={{ y: 0 }}
                transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
                className="receipt-zig-zag bg-[#fdfaf3] text-[#352b24] px-5 py-5 shadow-2xl border-x border-amber-900/10 font-mono"
              >
                <div className="text-center border-b border-dashed border-stone-400 pb-3 mb-3">
                  <div className="text-[10px] tracking-[0.2em] text-stone-500">
                    2026 ELEMENTARY SCHOOL
                  </div>
                  <div className="font-serif-kr font-bold text-lg text-[#2c211a] mt-0.5">
                    2026 교단 정산서
                  </div>
                  <div className="text-[11px] text-stone-500 mt-0.5">
                    담당: {teacherName} · 2026.12.30
                  </div>
                </div>

                <div className="space-y-2 text-xs sm:text-[13px] border-b border-dashed border-stone-400 pb-3 mb-3">
                  {SLIDERS.map((s) => (
                    <div key={s.key} className="flex justify-between gap-2">
                      <span className="text-stone-600">{s.label}</span>
                      <span className="font-bold text-stone-800 shrink-0">
                        {values[s.key]}
                        {s.unit}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="bg-amber-50/90 rounded-lg p-3 text-center border border-amber-200/70">
                  <div className="text-[10px] uppercase tracking-widest text-amber-800/70 font-sans font-bold">
                    총 정산액
                  </div>
                  <div className="font-serif-kr font-bold text-sm sm:text-[15px] text-[#3d281a] mt-1 leading-snug">
                    아이들의 1년 치 성장
                    <br />+ 훨씬 단단해진 나
                  </div>
                </div>

                <div className="mt-3 text-center text-[10px] text-stone-400 tracking-widest">
                  *** 수고 많으셨습니다 ***
                </div>
              </motion.div>
            </div>

            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onComplete(values);
              }}
              className="mt-3 glass-cream px-5 py-2.5 rounded-full text-sm font-bold text-[#3b291d] hover:bg-amber-50 transition flex items-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>영수증 챙기고 노을 보러 창가로 가기</span>
            </motion.button>
          </div>
        )}
      </div>
    </div>
  );
}
