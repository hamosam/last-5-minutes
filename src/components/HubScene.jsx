import React from 'react';
import { motion } from 'framer-motion';
import {
  Eraser,
  HeartPulse,
  Calculator,
  Send,
  Power,
  Check,
  Sparkles,
} from 'lucide-react';
import { ASSETS, formatTeacherName } from '../data/gameData';
import DustParticles from './DustParticles';
import { soundEngine } from '../utils/soundEngine';

const HOTSPOTS = [
  {
    id: 'chalkboard',
    label: '칠판',
    sub: '비우기',
    icon: Eraser,
    posClass: 'left-[50%] top-[37%]',
    accent: 'text-emerald-700 bg-emerald-500/15',
  },
  {
    id: 'pharmacy',
    label: '구급함',
    sub: '마음 약국',
    icon: HeartPulse,
    posClass: 'left-[75%] top-[49%]',
    accent: 'text-rose-700 bg-rose-500/15',
  },
  {
    id: 'receipt',
    label: '계산기',
    sub: '교단 정산서',
    icon: Calculator,
    posClass: 'left-[64%] top-[60%]',
    accent: 'text-amber-800 bg-amber-500/20',
  },
  {
    id: 'window',
    label: '창문',
    sub: '온기 비행기',
    icon: Send,
    posClass: 'left-[16%] top-[39%]',
    accent: 'text-orange-700 bg-orange-500/15',
  },
];

export default function HubScene({
  teacherName,
  completed,
  onSelectEvent,
  onTriggerEnding,
}) {
  const completedCount = Object.values(completed).filter(Boolean).length;

  const displayName = formatTeacherName(teacherName);
  const hintText =
    completedCount === 0
      ? `${displayName}, 반짝이는 곳을 눌러 올해 마음을 천천히 정리해 봐요.`
      : completedCount < 4
        ? `벌써 ${completedCount}곳을 둘러보셨네요! 남은 곳도 둘러보거나, 언제든 전등 스위치를 눌러 퇴근할 수 있어요.`
        : `4곳 모두 마무리했어요! 이제 문 옆 전등 스위치를 눌러 오늘의 교실을 멋지게 닫아볼까요?`;

  return (
    <div className="relative w-full h-full overflow-hidden">
      <img
        src={ASSETS.bg.sunset}
        alt="노을 진 빈 교실"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#2b1a10]/25 via-transparent to-[#2b1a10]/45 pointer-events-none" />

      <DustParticles mode="sunset" count={24} />

      {/* Colleague mini hint bubble (top-left) */}
      <motion.div
        initial={{ opacity: 0, x: -12 }}
        animate={{ opacity: 1, x: 0 }}
        className="absolute top-3 left-3 sm:top-4 sm:left-4 z-30 max-w-[240px] sm:max-w-sm glass-cream-soft rounded-2xl px-3 py-2 sm:px-4 sm:py-2.5 flex items-center gap-2.5"
      >
        <img
          src={completedCount === 4 ? ASSETS.char.proud : ASSETS.char.smile}
          alt="옆 반 선생님"
          className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover object-top bg-amber-100/80 border border-amber-300/60 shrink-0"
        />
        <p className="text-[11px] sm:text-xs leading-snug text-[#463123] font-medium">
          {hintText}
        </p>
      </motion.div>

      {/* Interactive Hotspot Pins on the Classroom Illustration */}
      {HOTSPOTS.map((spot, idx) => {
        const Icon = spot.icon;
        const isDone = Boolean(completed[spot.id]);
        return (
          <motion.button
            key={spot.id}
            type="button"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.08 * idx, duration: 0.35 }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              soundEngine.playClick();
              onSelectEvent(spot.id);
            }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 group cursor-pointer ${spot.posClass}`}
          >
            {/* Shimmering pulse ring for incomplete items */}
            {!isDone && (
              <span className="absolute -inset-1.5 rounded-full bg-amber-300/40 animate-ping pointer-events-none" />
            )}

            <div
              className={`relative glass-cream rounded-full pl-2 pr-3 sm:pl-2.5 sm:pr-3.5 py-1.5 flex items-center gap-1.5 sm:gap-2 transition-all ${
                isDone
                  ? 'ring-2 ring-emerald-500/60 opacity-90'
                  : 'ring-2 ring-amber-400/70 hover:ring-amber-300'
              }`}
            >
              <span
                className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center ${
                  isDone ? 'bg-emerald-500 text-white' : spot.accent
                }`}
              >
                {isDone ? <Check className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
              </span>
              <div className="text-left leading-tight">
                <div className="text-[11px] sm:text-xs font-bold text-[#3b291d]">
                  {spot.label}
                </div>
                <div className="hidden sm:block text-[10px] text-[#7a5d47]">
                  {isDone ? '완료됨' : spot.sub}
                </div>
              </div>
            </div>
          </motion.button>
        );
      })}

      {/* Light Switch Hotspot by the Door */}
      <motion.button
        type="button"
        initial={{ opacity: 0, scale: 0.85 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.35 }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => {
          soundEngine.playLightSwitch();
          onTriggerEnding();
        }}
        className="absolute left-[87%] top-[44%] -translate-x-1/2 -translate-y-1/2 z-20 cursor-pointer"
      >
        {completedCount === 4 && (
          <span className="absolute -inset-2 rounded-full bg-indigo-300/60 animate-ping pointer-events-none" />
        )}
        <div
          className={`relative rounded-full px-2.5 py-1.5 sm:px-3.5 sm:py-2 flex items-center gap-1.5 shadow-lg border transition ${
            completedCount === 4
              ? 'bg-gradient-to-r from-[#2c3554] to-[#3f4b78] text-amber-100 border-amber-300/70 ring-2 ring-amber-300/60'
              : 'glass-cream text-[#3b291d] border-amber-200/80'
          }`}
        >
          <Power className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400" />
          <div className="text-left leading-tight">
            <div className="text-[11px] sm:text-xs font-bold whitespace-nowrap">
              불 끄기
            </div>
            <div className="hidden sm:block text-[10px] opacity-80 whitespace-nowrap">
              퇴근하기
            </div>
          </div>
        </div>
      </motion.button>

      {/* Bottom Quick Menu Bar (especially helpful on mobile & tablet) */}
      <div className="absolute inset-x-0 bottom-0 z-30 p-2.5 sm:p-4 flex justify-center pointer-events-none">
        <div className="pointer-events-auto glass-cream rounded-2xl px-2 py-1.5 sm:px-3 sm:py-2 flex items-center gap-1 sm:gap-2 overflow-x-auto max-w-full">
          {HOTSPOTS.map((spot) => {
            const Icon = spot.icon;
            const isDone = Boolean(completed[spot.id]);
            return (
              <button
                key={spot.id}
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onSelectEvent(spot.id);
                }}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-xl text-xs font-semibold transition whitespace-nowrap cursor-pointer ${
                  isDone
                    ? 'bg-emerald-500/15 text-emerald-800 hover:bg-emerald-500/25'
                    : 'bg-amber-500/10 text-[#4a3425] hover:bg-amber-500/20'
                }`}
              >
                {isDone ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Icon className="w-3.5 h-3.5 text-[#c76430]" />
                )}
                <span>{spot.label}</span>
              </button>
            );
          })}

          <div className="w-px h-5 bg-amber-900/15 mx-0.5 shrink-0" />

          <button
            type="button"
            onClick={() => {
              soundEngine.playLightSwitch();
              onTriggerEnding();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl text-xs font-bold bg-[#353d5c] text-amber-100 hover:bg-[#272e47] transition whitespace-nowrap cursor-pointer"
          >
            {completedCount === 4 ? (
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            ) : (
              <Power className="w-3.5 h-3.5 text-amber-300" />
            )}
            <span>불 끄고 퇴근</span>
          </button>
        </div>
      </div>
    </div>
  );
}
