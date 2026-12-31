import React, { useState, useCallback, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Volume2, VolumeX, Heart, ArrowLeft } from 'lucide-react';
import { soundEngine } from './utils/soundEngine';
import TitleScene from './components/TitleScene';
import PrologueScene from './components/PrologueScene';
import HubScene from './components/HubScene';
import ChalkboardEvent from './components/ChalkboardEvent';
import PharmacyEvent from './components/PharmacyEvent';
import ReceiptEvent from './components/ReceiptEvent';
import WindowEvent from './components/WindowEvent';
import EndingScene from './components/EndingScene';

const SCENE_STEP_LABELS = {
  chalkboard: '1 / 4 · 칠판 비우기',
  pharmacy: '2 / 4 · 방학 마음 약국',
  receipt: '3 / 4 · 2026 교단 정산서',
  window: '4 / 4 · 온기 편지',
};

export default function App() {
  // Initial smooth linear flow:
  // 'title' -> 'prologue' -> 'chalkboard' -> 'pharmacy' -> 'receipt' -> 'window' -> 'ending'
  // After ending, user can enter 'hub' (freeRoam = true) to freely revisit any event!
  const [scene, setScene] = useState('title');
  const [freeRoam, setFreeRoam] = useState(false);
  const [teacherName, setTeacherName] = useState('선생님');
  const [muted, setMuted] = useState(false);

  const [completed, setCompleted] = useState({
    chalkboard: false,
    pharmacy: false,
    receipt: false,
    window: false,
  });

  const [eventData, setEventData] = useState({
    chalkboard: null,
    pharmacy: null,
    receipt: null,
    window: null,
  });

  const completedCount = Object.values(completed).filter(Boolean).length;
  const recoveryPercent = completedCount * 25;

  // Automatically play main BGM (30%) on classroom/event scenes,
  // and fade it out completely when gazing at the sunset window or in the finale.
  useEffect(() => {
    if (scene === 'title') return;
    if (scene === 'window' || scene === 'ending') {
      soundEngine.pauseMainBgm();
    } else {
      soundEngine.playMainBgm(0.3);
    }
  }, [scene]);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      return next;
    });
  }, []);

  const handleCompleteAndAdvance = useCallback(
    (eventId, data, nextLinearScene) => {
      setCompleted((prev) => ({ ...prev, [eventId]: true }));
      setEventData((prev) => ({ ...prev, [eventId]: data }));
      setScene(freeRoam ? 'hub' : nextLinearScene);
    },
    [freeRoam]
  );

  const handleEnterHub = useCallback(() => {
    setFreeRoam(true);
    setScene('hub');
  }, []);

  const handleReplay = useCallback(() => {
    setFreeRoam(false);
    setCompleted({
      chalkboard: false,
      pharmacy: false,
      receipt: false,
      window: false,
    });
    setEventData({
      chalkboard: null,
      pharmacy: null,
      receipt: null,
      window: null,
    });
    setScene('prologue');
  }, []);

  const showTopHud = scene !== 'title';
  const stepLabel = SCENE_STEP_LABELS[scene];
  const isEventScene = Boolean(stepLabel);

  return (
    <div className="w-full h-[100dvh] bg-[#17110e] flex items-center justify-center sm:p-3 md:p-5 overflow-hidden">
      {/* 16:9 Stage on desktop, responsive full-height on mobile */}
      <div className="relative w-full h-full sm:h-auto sm:aspect-video sm:max-h-[calc(100dvh-2.5rem)] max-w-[1440px] sm:rounded-3xl overflow-hidden shadow-[0_24px_80px_rgba(0,0,0,0.65)] ring-1 ring-amber-200/15 bg-[#241913]">
        {/* Top-left: either Step Pill (linear mode) or Back to Hub (post-ending freeRoam mode) */}
        {isEventScene && !freeRoam && (
          <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-40 glass-cream-soft rounded-full px-3.5 py-1.5 text-xs font-bold text-[#4a3425]">
            {stepLabel}
          </div>
        )}
        {isEventScene && freeRoam && (
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setScene('hub');
            }}
            className="absolute top-3 left-3 sm:top-4 sm:left-4 z-40 glass-cream-soft rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-[#3f2c1f] flex items-center gap-1.5 hover:bg-amber-50/90 transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>교실로 돌아가기</span>
          </button>
        )}

        {/* Top-right Persistent HUD: Recovery Gauge & Audio Controls */}
        {showTopHud && (
          <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-40 flex items-center gap-2">
            {/* Heart Recovery Gauge */}
            <div
              className={`rounded-full px-3 py-1.5 flex items-center gap-2 ${
                scene === 'ending'
                  ? 'glass-night text-amber-100'
                  : 'glass-cream-soft text-[#463123]'
              }`}
            >
              <Heart
                className={`w-3.5 h-3.5 ${
                  recoveryPercent === 100
                    ? 'text-rose-500 fill-rose-500'
                    : 'text-[#d97742]'
                }`}
              />
              <span className="hidden sm:inline text-[11px] font-bold">
                마음 회복도
              </span>
              <div className="w-14 sm:w-20 h-2 rounded-full bg-amber-900/20 overflow-hidden">
                <motion.div
                  initial={false}
                  animate={{ width: `${recoveryPercent}%` }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                  className="h-full rounded-full bg-gradient-to-r from-[#e68a4c] to-[#d9534f]"
                />
              </div>
              <span className="text-[11px] font-extrabold w-7 text-right">
                {recoveryPercent}%
              </span>
            </div>

            {/* Mute Toggle */}
            <button
              type="button"
              title={muted ? '소리 켜기' : '음소거'}
              onClick={handleToggleMute}
              className={`p-2 rounded-full transition cursor-pointer ${
                scene === 'ending'
                  ? 'glass-night text-amber-100 hover:bg-slate-800/80'
                  : 'glass-cream-soft text-[#463123] hover:bg-amber-50/90'
              }`}
            >
              {muted ? (
                <VolumeX className="w-4 h-4 opacity-70" />
              ) : (
                <Volume2 className="w-4 h-4 text-[#d97742]" />
              )}
            </button>
          </div>
        )}

        {/* Scene Transitions */}
        <AnimatePresence mode="wait">
          <motion.div
            key={scene}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="w-full h-full"
          >
            {scene === 'title' && (
              <TitleScene
                initialName={teacherName === '선생님' ? '' : teacherName}
                muted={muted}
                onToggleMute={handleToggleMute}
                onStart={(name) => {
                  setTeacherName(name);
                  setFreeRoam(false);
                  setScene('prologue');
                }}
              />
            )}

            {scene === 'prologue' && (
              <PrologueScene
                teacherName={teacherName}
                onFinish={() => setScene('chalkboard')}
              />
            )}

            {scene === 'hub' && (
              <HubScene
                teacherName={teacherName}
                completed={completed}
                onSelectEvent={(id) => setScene(id)}
                onTriggerEnding={() => setScene('ending')}
              />
            )}

            {scene === 'chalkboard' && (
              <ChalkboardEvent
                onComplete={(data) =>
                  handleCompleteAndAdvance('chalkboard', data, 'pharmacy')
                }
              />
            )}

            {scene === 'pharmacy' && (
              <PharmacyEvent
                teacherName={teacherName}
                onComplete={(data) =>
                  handleCompleteAndAdvance('pharmacy', data, 'receipt')
                }
              />
            )}

            {scene === 'receipt' && (
              <ReceiptEvent
                teacherName={teacherName}
                initialData={eventData.receipt}
                onComplete={(data) =>
                  handleCompleteAndAdvance('receipt', data, 'window')
                }
              />
            )}

            {scene === 'window' && (
              <WindowEvent
                teacherName={teacherName}
                onComplete={(data) =>
                  handleCompleteAndAdvance('window', data, 'ending')
                }
              />
            )}

            {scene === 'ending' && (
              <EndingScene
                teacherName={teacherName}
                completed={completed}
                eventData={eventData}
                onEnterHub={handleEnterHub}
                onReplay={handleReplay}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
