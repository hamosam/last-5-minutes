import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DoorOpen } from 'lucide-react';
import { ASSETS, formatTeacherName } from '../data/gameData';
import DustParticles from './DustParticles';
import CharacterSprite from './CharacterSprite';
import DialogueBox from './DialogueBox';
import { soundEngine } from '../utils/soundEngine';

export default function PrologueScene({ teacherName, onFinish }) {
  // 'knock' -> 'opening' -> 'enter' -> 'react' -> 'transition'
  const [phase, setPhase] = useState('knock');
  const [choice, setChoice] = useState(null);

  const displayName = formatTeacherName(teacherName);

  // Play wooden door knock shortly after entering the quiet classroom
  useEffect(() => {
    if (phase !== 'knock') return;
    const t = setTimeout(() => {
      soundEngine.playDoorKnock();
    }, 450);
    return () => clearTimeout(t);
  }, [phase]);

  const handleOpenDoor = () => {
    soundEngine.playDoorSlide();
    setPhase('opening');
    setTimeout(() => {
      setPhase('enter');
    }, 620);
  };

  const handleSelectChoice = (opt) => {
    soundEngine.playClick();
    setChoice(opt);
    setPhase('react');
  };

  const handleNext = () => {
    if (phase === 'react') {
      setPhase('transition');
    } else if (phase === 'transition') {
      onFinish();
    }
  };

  const getDialogue = () => {
    if (phase === 'knock') {
      return {
        speaker: '',
        text: '아이들이 모두 돌아간 빈 교실. 노을빛을 바라보며 잠시 숨을 고르고 있는데, 복도 쪽 문에서 조심스러운 노크 소리가 들린다.',
      };
    }
    if (phase === 'opening') {
      return {
        speaker: '',
        text: '드르륵— 교실 미닫이문을 열어주자 따뜻한 커피 향이 먼저 들어온다.',
      };
    }
    if (phase === 'enter') {
      return {
        speaker: '옆 반 선생님',
        emotion: 'smile',
        text: `${displayName}, 애들 다 갔는데 아직도 교탁 앞이에요? 믹스커피 두 잔 타 왔는데... 올해 묵은 짐 좀 여기다 다 털고 갈래요?`,
      };
    }
    if (phase === 'react' && choice === 'A') {
      return {
        speaker: '옆 반 선생님',
        emotion: 'laugh',
        text: '하하, 좋아요! 그 기세로 오늘 교실에 남은 스트레스까지 싹 다 비우고 가자고요. 믹스커피도 오늘따라 유독 달달하게 타졌어요.',
      };
    }
    if (phase === 'react' && choice === 'B') {
      return {
        speaker: '옆 반 선생님',
        emotion: 'empathy',
        text: '맞아요... 하루하루 버티다 보니 어느새 1년이 훌쩍 지나 있더라고요. 애들 빈자리가 괜히 허전하기도 하고, 마음은 아직도 바쁜 것 같죠.',
      };
    }
    return {
      speaker: '옆 반 선생님',
      emotion: 'smile',
      text: '자, 그럼 우리 저 칠판부터 가볼까요? 올해 제일 속 썩였던 것들, 거기다 크게 적고 시원하게 지워버려요!',
    };
  };

  const current = getDialogue();
  const showCharacter =
    phase === 'enter' || phase === 'react' || phase === 'transition';

  return (
    <div className="relative w-full h-full overflow-hidden">
      <img
        src={ASSETS.bg.sunset}
        alt="노을 진 빈 교실"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#24140c]/45 via-transparent to-transparent pointer-events-none" />

      <DustParticles mode="sunset" count={22} />

      {/* Knocking visual cue & interactive door pin on the wooden sliding door */}
      <AnimatePresence>
        {phase === 'knock' && (
          <>
            <motion.div
              key="knock-text"
              initial={{ opacity: 0, scale: 0.85, y: 6 }}
              animate={{
                opacity: [0, 1, 1, 0.7, 1],
                scale: [0.9, 1.05, 1],
                y: [6, 0, -2],
              }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 1.1, delay: 0.35 }}
              className="absolute left-[80%] top-[30%] -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none"
            >
              <div className="glass-cream rounded-2xl px-4 py-1.5 font-serif-kr font-bold text-sm sm:text-base text-[#5c3921] shadow-lg">
                똑, 똑, 똑—
              </div>
            </motion.div>

            <motion.button
              key="door-hotspot"
              type="button"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: 0.6 }}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleOpenDoor}
              className="absolute left-[81%] top-[47%] -translate-x-1/2 -translate-y-1/2 z-30 cursor-pointer"
            >
              <span className="absolute -inset-2 rounded-full bg-amber-300/45 animate-ping pointer-events-none" />
              <div className="relative glass-cream rounded-full px-4 py-2 flex items-center gap-2 ring-2 ring-amber-400/80 shadow-xl">
                <DoorOpen className="w-4 h-4 text-[#c75e2a]" />
                <span className="text-xs sm:text-sm font-bold text-[#3b291d] whitespace-nowrap">
                  문 열어주기
                </span>
              </div>
            </motion.button>
          </>
        )}
      </AnimatePresence>

      {/* Colleague Teacher enters smoothly from the right (door side) */}
      <AnimatePresence>
        {showCharacter && (
          <motion.div
            key="colleague-enter"
            initial={{ opacity: 0, x: 75 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="absolute inset-0 pointer-events-none"
          >
            <CharacterSprite
              emotion={current.emotion || 'smile'}
              position={phase === 'enter' ? 'left' : 'center'}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <DialogueBox
        speaker={current.speaker}
        text={current.text}
        choicesAlign={phase === 'enter' ? 'right' : 'center'}
        onNext={
          phase === 'react' || phase === 'transition' ? handleNext : undefined
        }
        showNextHint={phase === 'react' || phase === 'transition'}
      >
        {phase === 'knock' && (
          <motion.button
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.015 }}
            whileTap={{ scale: 0.985 }}
            type="button"
            onClick={handleOpenDoor}
            className="glass-cream w-full text-center px-5 py-3.5 rounded-xl font-bold text-sm sm:text-base text-[#3b291d] hover:bg-amber-50/95 hover:border-[#d97742]/60 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <DoorOpen className="w-4 h-4 text-[#d97742]" />
            <span>교실 문 열어주기</span>
          </motion.button>
        )}

        {phase === 'enter' && (
          <div className="flex flex-col gap-2.5">
            <motion.button
              whileHover={{ scale: 1.015, x: 4 }}
              whileTap={{ scale: 0.985 }}
              type="button"
              onClick={() => handleSelectChoice('A')}
              className="glass-cream w-full text-left px-5 py-3.5 rounded-xl font-medium text-sm sm:text-base text-[#3b291d] hover:bg-amber-50/95 hover:border-[#d97742]/60 transition flex items-center gap-3 cursor-pointer"
            >
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#d97742]/15 text-[#c25b27] text-xs font-bold shrink-0">
                A
              </span>
              <span>좋아요, 오늘 완전 털어버려야지!</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.015, x: 4 }}
              whileTap={{ scale: 0.985 }}
              type="button"
              onClick={() => handleSelectChoice('B')}
              className="glass-cream w-full text-left px-5 py-3.5 rounded-xl font-medium text-sm sm:text-base text-[#3b291d] hover:bg-amber-50/95 hover:border-[#d97742]/60 transition flex items-center gap-3 cursor-pointer"
            >
              <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#d97742]/15 text-[#c25b27] text-xs font-bold shrink-0">
                B
              </span>
              <span>사실 아직도 1년이 끝났다는 게 얼떨떨해요...</span>
            </motion.button>
          </div>
        )}
      </DialogueBox>
    </div>
  );
}
