import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toPng } from 'html-to-image';
import {
  Download,
  RotateCcw,
  Compass,
  Sparkles,
  Moon,
  Power,
  Pill,
  ReceiptText,
  Mail,
  Eraser,
  Eye,
  EyeOff,
  Film,
} from 'lucide-react';
import { ASSETS, evaluateEnding, formatTeacherName } from '../data/gameData';
import { fetchCreditTeachers, registerCreditName } from '../utils/gasService';
import DustParticles from './DustParticles';
import CharacterSprite from './CharacterSprite';
import DialogueBox from './DialogueBox';
import EndingCredits from './EndingCredits';
import { soundEngine } from '../utils/soundEngine';

export default function EndingScene({
  teacherName,
  completed,
  eventData,
  onEnterHub,
  onReplay,
}) {
  // 'switch' (sunset classroom, click light switch) -> 'dialogue' (night classroom) -> 'ticket'
  const [phase, setPhase] = useState('switch');
  const [gazingNight, setGazingNight] = useState(false);
  const [showCredits, setShowCredits] = useState(false);
  const [optInCredit, setOptInCredit] = useState(false);
  const [creditSubmitted, setCreditSubmitted] = useState(false);
  const [creditData, setCreditData] = useState({
    currentTeacher: formatTeacherName(teacherName),
    fellowTeachers: [],
  });
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const ticketRef = useRef(null);

  useEffect(() => {
    let active = true;
    fetchCreditTeachers(teacherName).then((data) => {
      if (active) setCreditData(data);
    });
    return () => {
      active = false;
      soundEngine.stopFinaleOst();
    };
  }, [teacherName]);

  const completedCount = Object.values(completed).filter(Boolean).length;
  const ending = evaluateEnding({
    completedCount,
    receiptData: eventData.receipt,
  });

  const isNight = phase !== 'switch';

  const handleTurnOffLight = () => {
    soundEngine.playLightSwitch();
    setPhase('dialogue');
    setTimeout(() => {
      soundEngine.playFinaleOst();
    }, 350);
  };

  const handleSavePng = async () => {
    if (!ticketRef.current || saving) return;
    soundEngine.playClick();
    setSaving(true);
    try {
      const dataUrl = await toPng(ticketRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: '#fdf8ee',
      });
      const link = document.createElement('a');
      link.download = `2026_퇴근티켓_${teacherName}.png`;
      link.href = dataUrl;
      link.click();
      soundEngine.playChime();
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2600);
    } catch (err) {
      console.error('Failed to save ticket PNG:', err);
    } finally {
      setSaving(false);
    }
  };

  const rxSummary = eventData.pharmacy
    ? eventData.pharmacy.oneLiner
    : '방학 동안 학교 생각 금지 500mg';

  const receiptSummary = eventData.receipt
    ? `식은 커피 ${eventData.receipt.coffee}잔 · 피식 웃은 순간 ${eventData.receipt.smiles}번`
    : '아이들의 1년 치 성장 + 훨씬 단단해진 나';

  const comfortSummary = eventData.window?.receivedMessage
    ? eventData.window.receivedMessage
    : '올해도 교실을 지켜주셔서 정말 수고 많으셨어요. 방학엔 푹 쉬세요.';

  const erasedSummary = eventData.chalkboard?.erasedText || null;

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#0e1320]">
      {/* Sunset layer fading out into Night layer when light switch is clicked */}
      <motion.img
        src={ASSETS.bg.sunset}
        alt="노을 진 교실"
        initial={false}
        animate={{ opacity: isNight ? 0 : 1 }}
        transition={{ duration: 1.35, ease: 'easeInOut' }}
        className="absolute inset-0 w-full h-full object-cover"
      />
      <motion.img
        src={ASSETS.bg.night}
        alt="달빛 비치는 밤 교실"
        initial={false}
        animate={{ opacity: isNight ? 1 : 0 }}
        transition={{ duration: 1.35, ease: 'easeInOut' }}
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div
        className={`absolute inset-0 pointer-events-none transition-colors duration-1000 ${
          isNight
            ? 'bg-gradient-to-t from-[#090d18]/75 via-[#0e1526]/25 to-[#090d18]/45'
            : 'bg-gradient-to-t from-[#24140c]/45 via-transparent to-transparent'
        }`}
      />

      <DustParticles mode={isNight ? 'night' : 'sunset'} count={28} />

      {/* PHASE 1: CLICK LIGHT SWITCH TO TURN OFF CLASSROOM LIGHTS */}
      {phase === 'switch' && (
        <>
          <CharacterSprite emotion="smile" position="center" />

          {/* Glowing Light Switch Hotspot right on the wall next to the door */}
          <AnimatePresence>
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
              onClick={handleTurnOffLight}
              className="absolute left-[87%] top-[44%] -translate-x-1/2 -translate-y-1/2 z-30 cursor-pointer"
            >
              <span className="absolute -inset-2 rounded-full bg-indigo-300/60 animate-ping pointer-events-none" />
              <div className="relative rounded-full px-3.5 py-2 flex items-center gap-1.5 shadow-xl bg-gradient-to-r from-[#2c3554] to-[#3f4b78] text-amber-100 border border-amber-300/80 ring-2 ring-amber-300/60">
                <Power className="w-4 h-4 text-amber-300" />
                <span className="text-xs font-bold whitespace-nowrap">
                  전등 끄기
                </span>
              </div>
            </motion.button>
          </AnimatePresence>

          <DialogueBox
            speaker="옆 반 선생님"
            text="자, 이제 진짜 퇴근할 시간이에요. 문 옆 전등 스위치, 선생님이 직접 끄고 올해 교실을 마무리해 볼까요?"
            showNextHint={false}
          >
            <motion.button
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.985 }}
              type="button"
              onClick={handleTurnOffLight}
              className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-[#2c3554] to-[#3d4873] text-amber-100 font-bold text-sm sm:text-base border border-amber-300/50 shadow-xl flex items-center justify-center gap-2 cursor-pointer"
            >
              <Power className="w-4 h-4 text-amber-300" />
              <span>교실 불 끄고 퇴근하기</span>
            </motion.button>
          </DialogueBox>
        </>
      )}

      {/* PHASE 2: MOONLIT CLASSROOM CLOSING DIALOGUE */}
      {phase === 'dialogue' && (
        <>
          <CharacterSprite emotion="proud" position="center" />

          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="absolute top-4 left-1/2 -translate-x-1/2 z-30 glass-night rounded-full px-4 py-1.5 text-xs font-semibold text-amber-200 flex items-center gap-1.5"
          >
            <Moon className="w-3.5 h-3.5 text-amber-300" />
            <span>달빛이 내려앉은 빈 교실</span>
          </motion.div>

          <DialogueBox
            speaker="옆 반 선생님"
            text={ending.closingLine}
            nightMode
            onNext={() => {
              soundEngine.playChime();
              setPhase('ticket');
            }}
          />
        </>
      )}

      {/* PHASE 3: MULTI-ENDING TICKET CARD (with toggle to admire the moonlit classroom or watch credits) */}
      {phase === 'ticket' && showCredits && (
        <EndingCredits
          currentTeacher={optInCredit ? creditData.currentTeacher : null}
          fellowTeachers={creditData.fellowTeachers}
          onClose={() => {
            soundEngine.playClick();
            setShowCredits(false);
          }}
        />
      )}

      {phase === 'ticket' && !showCredits && gazingNight && (
        <div
          onClick={() => {
            soundEngine.playClick();
            setGazingNight(false);
          }}
          className="absolute inset-0 z-30 flex items-end justify-center pb-6 cursor-pointer"
        >
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 0.9, y: 0 }}
            className="glass-night rounded-full px-5 py-2 text-xs sm:text-sm font-serif-kr text-amber-100 flex items-center gap-2"
          >
            <Eye className="w-4 h-4 text-amber-300" />
            <span>달빛이 비치는 빈 교실... (화면을 누르면 퇴근 티켓이 다시 열려요)</span>
          </motion.div>
        </div>
      )}

      {phase === 'ticket' && !showCredits && !gazingNight && (
        <div className="relative z-30 w-full h-full flex flex-col items-center justify-center p-3 sm:p-5 overflow-y-auto custom-scroll">
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="w-full max-w-lg flex flex-col items-center"
          >
            {/* Exportable Ticket Card */}
            <div
              ref={ticketRef}
              className="relative w-full rounded-3xl bg-[#fdf8ee] text-[#35261b] shadow-2xl border-2 border-[#e5d5bc] overflow-hidden"
            >
              {/* Header Banner */}
              <div className="bg-gradient-to-r from-[#242c47] via-[#2f395b] to-[#3a4366] px-6 py-4 text-amber-50 flex items-center justify-between">
                <div>
                  <div className="text-[10px] tracking-[0.22em] text-amber-200/80 font-semibold">
                    2026 CLASSROOM CLOSING TICKET
                  </div>
                  <h2 className="font-serif-kr text-base sm:text-lg font-bold mt-0.5">
                    2026학년도 교실 문단속 완료 — 퇴근 티켓
                  </h2>
                </div>
                <Moon className="w-6 h-6 text-amber-300 shrink-0" />
              </div>

              {/* Ticket Body */}
              <div className="p-5 sm:p-6 relative">
                {/* Ending Badge & Name */}
                <div className="flex flex-wrap items-start justify-between gap-2 pb-4 border-b border-dashed border-amber-900/20">
                  <div>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white bg-gradient-to-r ${ending.badgeColor}`}
                    >
                      <Sparkles className="w-3 h-3" />
                      [{ending.code}]
                    </span>
                    <h3 className="font-serif-kr text-xl sm:text-2xl font-bold text-[#2f1f14] mt-1.5">
                      {ending.title}
                    </h3>
                    <p className="text-xs text-[#6d5340] mt-0.5">
                      {ending.subtitle}
                    </p>
                  </div>

                  <div className="text-right">
                    <div className="text-[10px] text-[#8a6d58] font-semibold">
                      수고한 교사
                    </div>
                    <div className="font-serif-kr text-base font-bold text-[#3b2618]">
                      {teacherName}
                    </div>
                    <div className="text-[11px] text-[#8a6d58]">
                      회복도 {completedCount * 25}%
                    </div>
                  </div>
                </div>

                {/* Activity Summary Rows */}
                <div className="mt-4 space-y-2.5 text-xs sm:text-[13px]">
                  <div className="flex items-start gap-2.5 rounded-xl bg-amber-50/90 border border-amber-900/10 px-3.5 py-2.5">
                    <Pill className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-[10px] font-bold text-[#8a5d42]">
                        방학 마음 처방전
                      </div>
                      <div className="font-semibold text-[#3a281c]">
                        {rxSummary}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 rounded-xl bg-amber-50/90 border border-amber-900/10 px-3.5 py-2.5">
                    <ReceiptText className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-[10px] font-bold text-[#8a5d42]">
                        2026 교단 정산 요약
                      </div>
                      <div className="font-semibold text-[#3a281c]">
                        {receiptSummary}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 rounded-xl bg-amber-50/90 border border-amber-900/10 px-3.5 py-2.5">
                    <Mail className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="text-[10px] font-bold text-[#8a5d42]">
                        창밖에서 날아온 위로 한 줄
                      </div>
                      <div className="font-serif-kr font-medium text-[#3a281c] leading-relaxed">
                        &ldquo;{comfortSummary}&rdquo;
                      </div>
                    </div>
                  </div>

                  {erasedSummary && (
                    <div className="flex items-center gap-2 text-[11px] text-emerald-800 px-1 pt-0.5">
                      <Eraser className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>
                        칠판에서 말끔히 지운 올해의 짐: <b>{erasedSummary}</b>
                      </span>
                    </div>
                  )}
                </div>

                {/* Footer + Approval Stamp */}
                <div className="mt-5 pt-3 border-t border-dashed border-amber-900/20 flex items-center justify-between">
                  <div className="text-[11px] text-[#7c614d] font-serif-kr">
                    빈 교실의 마지막 5분 · 2026.12.30
                  </div>

                  <div className="relative -rotate-12 select-none">
                    <div className="w-16 h-16 rounded-full border-[2.5px] border-[#c94a38]/85 flex flex-col items-center justify-center text-[#c94a38]/90 bg-[#c94a38]/5 shadow-inner">
                      <span className="text-[8px] font-bold tracking-widest">
                        2026
                      </span>
                      <span className="text-[10px] font-extrabold leading-tight text-center px-1">
                        {ending.stampText}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Opt-in Credit Checkbox right after lights off */}
            <label className="mt-3.5 inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-night text-xs sm:text-[13px] text-amber-100/95 cursor-pointer select-none border border-amber-200/20 hover:border-amber-300/45 transition">
              <input
                type="checkbox"
                checked={optInCredit}
                onChange={(e) => {
                  soundEngine.playClick();
                  const checked = e.target.checked;
                  setOptInCredit(checked);
                  if (checked && !creditSubmitted) {
                    setCreditSubmitted(true);
                    registerCreditName(teacherName);
                  }
                }}
                className="accent-amber-400 w-3.5 h-3.5 rounded cursor-pointer"
              />
              <span>엔딩 크레딧에 내 이름도 올리기 ({creditData.currentTeacher})</span>
            </label>

            {/* Action Buttons */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5 w-full">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={handleSavePng}
                disabled={saving}
                className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#d97742] to-[#c45b2c] text-amber-50 font-bold text-xs sm:text-sm shadow-lg flex items-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>
                  {saving
                    ? '티켓 저장 중...'
                    : savedNotice
                      ? 'PNG로 저장 완료!'
                      : '티켓 PNG 저장하기'}
                </span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => {
                  soundEngine.playChime();
                  setShowCredits(true);
                }}
                className="px-4 py-2.5 rounded-full glass-night text-amber-200 font-semibold text-xs sm:text-sm hover:bg-slate-800/80 transition flex items-center gap-1.5 border border-amber-300/35 cursor-pointer"
              >
                <Film className="w-4 h-4 text-amber-300" />
                <span>2026 수고한 선생님들 크레딧</span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setGazingNight(true);
                }}
                className="px-4 py-2.5 rounded-full glass-night text-amber-100 font-semibold text-xs sm:text-sm hover:bg-slate-800/80 transition flex items-center gap-1.5 cursor-pointer"
              >
                <EyeOff className="w-4 h-4 text-amber-300" />
                <span>달빛 교실 감상하기</span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onEnterHub();
                }}
                className="px-4 py-2.5 rounded-full glass-night text-amber-100 font-semibold text-xs sm:text-sm hover:bg-slate-800/80 transition flex items-center gap-1.5 cursor-pointer"
              >
                <Compass className="w-4 h-4 text-amber-300" />
                <span>교실 자유 둘러보기</span>
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onReplay();
                }}
                className="px-4 py-2.5 rounded-full glass-night text-slate-200 font-semibold text-xs sm:text-sm hover:bg-slate-800/80 transition flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>처음부터 다시</span>
              </motion.button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
