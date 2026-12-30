import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Pill, Sparkles, CheckCircle2 } from 'lucide-react';
import { ASSETS, PHARMACY_QUESTIONS, generatePrescription } from '../data/gameData';
import CharacterSprite from './CharacterSprite';
import DialogueBox from './DialogueBox';
import { soundEngine } from '../utils/soundEngine';

export default function PharmacyEvent({ teacherName, onComplete, onBack }) {
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [prescription, setPrescription] = useState(null);

  const currentQ = PHARMACY_QUESTIONS[qIndex];

  const handleAnswer = (optionId) => {
    soundEngine.playClick();
    const updated = { ...answers, [currentQ.id]: optionId };
    setAnswers(updated);

    if (qIndex < PHARMACY_QUESTIONS.length - 1) {
      setQIndex(qIndex + 1);
    } else {
      const rx = generatePrescription(updated);
      setPrescription(rx);
      soundEngine.playChime();
    }
  };

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* Zoomed & blurred classroom background */}
      <img
        src={ASSETS.bg.sunset}
        alt="교탁 위 구급함"
        className="absolute inset-0 w-full h-full object-cover scale-115 blur-[4px] brightness-95"
      />
      <div className="absolute inset-0 bg-[#2d1c12]/35" />

      {!prescription ? (
        <>
          <CharacterSprite emotion={currentQ.emotion} position="left" />

          {/* Question Step Indicator */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 glass-cream-soft rounded-full px-4 py-1.5 text-xs font-bold text-[#7c4f31] flex items-center gap-2">
            <Pill className="w-3.5 h-3.5 text-rose-500" />
            <span>방학 마음 약국 문진 ({qIndex + 1} / {PHARMACY_QUESTIONS.length})</span>
          </div>

          <DialogueBox
            speaker="옆 반 선생님 (일일 약사)"
            text={currentQ.question}
            choicesAlign="right"
            showNextHint={false}
          >
            <div className="flex flex-col gap-2">
              {currentQ.options.map((opt, idx) => (
                <motion.button
                  key={opt.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.06 }}
                  whileHover={{ scale: 1.015, x: 4 }}
                  whileTap={{ scale: 0.985 }}
                  type="button"
                  onClick={() => handleAnswer(opt.id)}
                  className="glass-cream w-full text-left px-4 py-3 rounded-xl text-sm sm:text-[15px] font-medium text-[#3b291d] hover:bg-amber-50/95 hover:border-rose-400/50 transition flex items-center gap-3 cursor-pointer"
                >
                  <span className="w-6 h-6 rounded-full bg-rose-500/15 text-rose-700 text-xs font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span>{opt.label}</span>
                </motion.button>
              ))}
            </div>
          </DialogueBox>
        </>
      ) : (
        <>
          <CharacterSprite
            emotion="proud"
            position="left"
            size="compact"
            className="hidden md:flex"
          />

          {/* Prescription Envelope Card */}
          <div className="relative z-30 w-full h-full flex items-center justify-center p-4 pb-24 sm:pb-28 md:pl-56">
            <motion.div
              initial={{ opacity: 0, y: 24, rotate: -1.5 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="w-full max-w-md bg-[#fffdf8] rounded-2xl shadow-2xl border-2 border-[#e8d8c3] overflow-hidden max-h-[72vh] flex flex-col"
            >
              {/* Top Envelope Strip */}
              <div className="bg-gradient-to-r from-[#d97742] to-[#c95c3c] px-5 py-3.5 text-amber-50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Pill className="w-4 h-4" />
                  <span className="font-bold text-sm tracking-wide">2026 방학 마음 약국</span>
                </div>
                <span className="text-[11px] bg-white/20 px-2.5 py-0.5 rounded-full font-medium">
                  {teacherName} 님 처방전
                </span>
              </div>

              <div className="p-5 overflow-y-auto custom-scroll space-y-3.5">
                <div className="flex items-center justify-between border-b border-dashed border-amber-900/20 pb-2.5">
                  <h3 className="font-serif-kr font-bold text-lg text-[#3a2618]">
                    {prescription.title}
                  </h3>
                  <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                </div>

                <div className="space-y-2.5">
                  {prescription.meds.map((med, i) => (
                    <div
                      key={med.name}
                      className="rounded-xl bg-amber-50/75 border border-amber-900/10 p-3"
                    >
                      <div className="flex items-center gap-2 font-bold text-sm text-[#8a3f1e]">
                        <span className="text-xs px-1.5 py-0.5 rounded bg-amber-500/20 text-[#9c4c22]">
                          처방 {i + 1}
                        </span>
                        <span>{med.name}</span>
                      </div>
                      <p className="mt-1 text-xs text-[#5d4637] leading-relaxed">
                        {med.desc}
                      </p>
                    </div>
                  ))}
                </div>

                <p className="text-xs text-[#6f5542] bg-[#f7efe3] rounded-xl p-3 leading-relaxed font-serif-kr">
                  &ldquo;{prescription.doctorNote}&rdquo;
                </p>

                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    onComplete(prescription);
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#d97742] text-amber-50 font-semibold text-sm hover:bg-[#c56532] transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>처방전 챙기고 교단 정산하러 가기</span>
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </div>
  );
}
