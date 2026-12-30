import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, MailOpen, Sparkles, Eye, EyeOff } from 'lucide-react';
import { ASSETS } from '../data/gameData';
import DustParticles from './DustParticles';
import CharacterSprite from './CharacterSprite';
import DialogueBox from './DialogueBox';
import { soundEngine } from '../utils/soundEngine';
import { sendAndFetchRandomReply } from '../utils/gasService';

function PaperPlaneOutSvg({ className = '' }) {
  // Rear-perspective paper plane pointing straight ahead into the sunset
  return (
    <svg viewBox="0 0 80 80" className={className} fill="none">
      <path
        d="M40 8L6 58L32 52L40 8Z"
        fill="#FFFDF7"
        stroke="#C59B76"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M40 8L74 58L48 52L40 8Z"
        fill="#F6E8D3"
        stroke="#C59B76"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M40 8L32 52L40 66L48 52L40 8Z"
        fill="#E9D2B3"
        stroke="#B98B64"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M40 8L40 66"
        stroke="#C59B76"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PaperPlaneInSvg({ className = '' }) {
  // Front-perspective paper plane gliding straight toward the viewer
  return (
    <svg viewBox="0 0 80 80" className={className} fill="none">
      <path
        d="M40 68L6 22L33 34L40 68Z"
        fill="#FFFDF7"
        stroke="#C59B76"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M40 68L74 22L47 34L40 68Z"
        fill="#F6E8D3"
        stroke="#C59B76"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M40 68L33 34L40 16L47 34L40 68Z"
        fill="#E9D2B3"
        stroke="#B98B64"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function WindowEvent({ teacherName = '선생님', onComplete }) {
  // 'write' | 'flying_out' | 'waiting' | 'flying_in' | 'receive'
  const [phase, setPhase] = useState('write');
  const [gazing, setGazing] = useState(false);
  const [myMessage, setMyMessage] = useState('');
  const [receivedMessage, setReceivedMessage] = useState('');
  const [receivedFrom, setReceivedFrom] = useState('익명의 선생님');
  const timersRef = useRef([]);

  useEffect(() => {
    soundEngine.playWindowAmbient(0.34);
    return () => {
      timersRef.current.forEach(clearTimeout);
      soundEngine.stopWindowAmbient();
    };
  }, []);

  useEffect(() => {
    soundEngine.playWindowAmbient(gazing ? 0.56 : 0.34);
  }, [gazing]);

  const handleSend = (e) => {
    e.preventDefault();
    const trimmed = myMessage.trim();
    if (!trimmed) return;

    // Async send to Google Apps Script (or local fallback) during the 5.9s paper plane flight
    sendAndFetchRandomReply({
      name: teacherName,
      message: trimmed,
      includeCredit: false,
    }).then((reply) => {
      setReceivedMessage(reply.message);
      setReceivedFrom(reply.fromName || '익명의 선생님');
    });

    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];

    // 1. Fly straight out into the sunset (2.0s)
    soundEngine.playPaperPlane();
    setPhase('flying_out');

    // 2. Quiet pause gazing at the sunset (1.6s)
    timersRef.current.push(
      setTimeout(() => {
        setPhase('waiting');
      }, 2050)
    );

    // 3. Reply plane gently glides in from the sunset (2.2s)
    timersRef.current.push(
      setTimeout(() => {
        soundEngine.playPaperPlane();
        setPhase('flying_in');
      }, 3650)
    );

    // 4. Unfold the reply letter paper
    timersRef.current.push(
      setTimeout(() => {
        soundEngine.playChime();
        setPhase('receive');
      }, 5900)
    );
  };

  return (
    <div className="relative w-full h-full overflow-hidden">
      <img
        src={ASSETS.bg.window}
        alt="노을 진 창문"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#2a170c]/45 via-transparent to-[#2a170c]/15 pointer-events-none" />

      <DustParticles mode="sunset" count={26} />

      {/* Sunset Gazing Mode Toggle */}
      {(phase === 'write' || phase === 'receive') && (
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setGazing((prev) => !prev);
          }}
          className="absolute bottom-3 left-3 sm:top-14 sm:bottom-auto sm:left-4 z-40 glass-cream-soft rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#4a3425] hover:bg-amber-50/95 transition flex items-center gap-1.5 cursor-pointer"
        >
          {gazing ? (
            <>
              <Eye className="w-3.5 h-3.5 text-[#d97742]" />
              <span>편지지 다시 보기</span>
            </>
          ) : (
            <>
              <EyeOff className="w-3.5 h-3.5 text-[#d97742]" />
              <span>노을 멍하니 보기</span>
            </>
          )}
        </button>
      )}

      {/* Quiet click-anywhere overlay while gazing at the sunset */}
      {gazing && (
        <div
          onClick={() => {
            soundEngine.playClick();
            setGazing(false);
          }}
          className="absolute inset-0 z-30 flex items-end justify-center pb-5 cursor-pointer"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.78 }}
            className="glass-cream-soft rounded-full px-4 py-1.5 text-xs font-serif-kr text-[#4a3425]"
          >
            잠시 노을을 바라보는 시간... (화면을 누르면 편지로 돌아가요)
          </motion.div>
        </div>
      )}

      {/* PHASE 1: WRITE ON STATIONERY LETTER PAPER */}
      {phase === 'write' && !gazing && (
        <>
          <CharacterSprite
            emotion="smile"
            position="left"
            size="compact"
            className="hidden lg:flex"
          />

          <motion.div
            initial={{ opacity: 0, y: 18, rotate: -0.8 }}
            animate={{ opacity: 1, y: 0, rotate: -0.4 }}
            className="absolute inset-x-0 top-[9%] sm:top-[11%] z-30 flex justify-center lg:pl-44 px-4"
          >
            <form
              onSubmit={handleSend}
              className="relative w-full max-w-md rounded-xl bg-[#fffaf0] text-[#3b291d] shadow-[0_18px_45px_rgba(38,20,10,0.4)] border border-[#e5d2b5] overflow-hidden"
            >
              {/* Decorative top airmail/warm border */}
              <div className="h-2 w-full bg-[repeating-linear-gradient(135deg,#d97742_0px,#d97742_12px,#fffaf0_12px,#fffaf0_20px,#e8b47c_20px,#e8b47c_32px,#fffaf0_32px,#fffaf0_40px)] opacity-85" />

              <div className="px-5 py-4 sm:px-6 sm:py-5">
                {/* Letter Header + Postage Stamp */}
                <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-[#e8d9c0]">
                  <div>
                    <div className="text-[11px] font-serif-kr text-[#9a7558]">
                      2026년 12월, 노을 진 빈 교실에서
                    </div>
                    <label
                      htmlFor="comfort-msg"
                      className="block font-serif-kr text-sm sm:text-base font-bold text-[#3b2618] mt-0.5"
                    >
                      To. 올 한 해 수고한 어딘가의 선생님께
                    </label>
                  </div>
                  {/* Cute postage stamp */}
                  <div className="shrink-0 w-11 h-12 rounded-sm border-2 border-dashed border-[#c98a5b]/70 bg-[#f9ebd6] flex flex-col items-center justify-center text-[#b55e30] select-none">
                    <Send className="w-3.5 h-3.5" />
                    <span className="text-[8px] font-bold mt-0.5">2026</span>
                  </div>
                </div>

                {/* Lined Letter Paper Textarea */}
                <div className="mt-3 relative">
                  <textarea
                    id="comfort-msg"
                    rows={3}
                    maxLength={100}
                    value={myMessage}
                    onChange={(e) => setMyMessage(e.target.value)}
                    placeholder="따뜻한 한 줄 위로를 적어주세요. 종이비행기로 접어 노을로 날려 보낼게요."
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(transparent, transparent 35px, rgba(180, 140, 100, 0.25) 35px, rgba(180, 140, 100, 0.25) 36px)',
                      lineHeight: '36px',
                    }}
                    className="w-full bg-transparent px-1 py-0.5 font-hand text-[22px] sm:text-[25px] text-[#3a2618] placeholder:text-[#b2967f] focus:outline-none resize-none"
                  />
                </div>

                {/* Footer */}
                <div className="mt-3 pt-2.5 border-t border-dashed border-[#e5d2b5] flex items-center justify-between gap-2">
                  <span className="text-[11px] font-serif-kr text-[#8f715a]">
                    From. 노을 진 교실에서 ({myMessage.length}/100)
                  </span>
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    type="submit"
                    disabled={!myMessage.trim()}
                    className="px-4 py-2 rounded-full bg-gradient-to-r from-[#d97742] to-[#c45b2c] text-amber-50 text-xs sm:text-sm font-semibold disabled:opacity-40 shadow-md flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>접어서 날려 보내기</span>
                  </motion.button>
                </div>
              </div>
            </form>
          </motion.div>

          <DialogueBox
            speaker="옆 반 선생님"
            text="노을 진짜 예쁘다. 편지지에 한 마디 적어서 종이비행기로 접어 날려볼래요?"
            showNextHint={false}
          />
        </>
      )}

      {/* PHASE 2, 3, 4: PAPER PLANE FLIGHT ANIMATIONS */}
      <AnimatePresence>
        {phase === 'flying_out' && (
          <motion.div
            key="out"
            initial={{
              left: '50%',
              top: '88%',
              scale: 2.5,
              opacity: 0.95,
              rotate: -3,
            }}
            animate={{
              left: '44%',
              top: '46%',
              scale: 0.1,
              opacity: [0.95, 1, 1, 0],
              rotate: -5,
            }}
            transition={{ duration: 2.0, ease: [0.2, 0.55, 0.35, 1] }}
            className="absolute -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none"
          >
            <PaperPlaneOutSvg className="w-24 h-24 drop-shadow-[0_12px_18px_rgba(45,24,10,0.35)]" />
          </motion.div>
        )}

        {phase === 'flying_in' && (
          <motion.div
            key="in"
            initial={{
              left: '44%',
              top: '46%',
              scale: 0.08,
              opacity: 0,
              rotate: 4,
            }}
            animate={{
              left: '50%',
              top: '55%',
              scale: 1.95,
              opacity: [0, 0.95, 1],
              rotate: 0,
            }}
            transition={{ duration: 2.2, ease: [0.25, 0.45, 0.35, 1] }}
            className="absolute -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none"
          >
            <PaperPlaneInSvg className="w-24 h-24 drop-shadow-[0_0_20px_rgba(253,224,71,0.85)]" />
          </motion.div>
        )}
      </AnimatePresence>

      {(phase === 'flying_out' || phase === 'waiting' || phase === 'flying_in') && (
        <div className="absolute bottom-10 inset-x-0 z-30 flex justify-center px-4">
          <motion.div
            key={phase}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-cream-soft rounded-full px-5 py-2 text-sm font-serif-kr text-[#3b291d]"
          >
            {phase === 'flying_out' &&
              '접어 보낸 편지가 노을빛 속으로 멀리 날아가고 있어요...'}
            {phase === 'waiting' &&
              '잠시 노을 진 운동장을 바라보고 있는데...'}
            {phase === 'flying_in' &&
              '어라, 저쪽 노을 너머에서 답장이 천천히 날아오고 있어요!'}
          </motion.div>
        </div>
      )}

      {/* PHASE 5: UNFOLDED REPLY LETTER PAPER */}
      {phase === 'receive' && !gazing && (
        <>
          <CharacterSprite
            emotion="empathy"
            position="left"
            size="compact"
            className="hidden lg:flex"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.85, rotateX: 35, y: 18 }}
            animate={{ opacity: 1, scale: 1, rotateX: 0, y: 0 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="absolute inset-x-0 top-[10%] sm:top-[13%] z-30 flex justify-center lg:pl-44 px-4"
          >
            <div className="relative w-full max-w-md rounded-xl bg-[#fffaf0] text-[#382518] shadow-[0_20px_50px_rgba(38,20,10,0.42)] border border-[#e5d2b5] overflow-hidden">
              {/* Subtle paper fold crease lines */}
              <div className="pointer-events-none absolute inset-x-0 top-1/2 h-px bg-amber-900/10" />
              <div className="pointer-events-none absolute inset-y-0 left-1/2 w-px bg-amber-900/8" />

              <div className="h-2 w-full bg-[repeating-linear-gradient(135deg,#e8b47c_0px,#e8b47c_12px,#fffaf0_12px,#fffaf0_20px,#d97742_20px,#d97742_32px,#fffaf0_32px,#fffaf0_40px)] opacity-85" />

              <div className="relative px-6 py-5 sm:px-7 sm:py-6 text-center">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/15 text-[#b55224] text-xs font-bold mb-3">
                  <MailOpen className="w-3.5 h-3.5" />
                  <span>바람 타고 도착한 동료 선생님의 편지</span>
                </div>

                <div
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(transparent, transparent 35px, rgba(180, 140, 100, 0.22) 35px, rgba(180, 140, 100, 0.22) 36px)',
                    lineHeight: '36px',
                  }}
                  className="py-2 px-2 font-hand text-[24px] sm:text-[28px] text-[#382518]"
                >
                  &ldquo;{receivedMessage}&rdquo;
                </div>

                <div className="mt-4 pt-2.5 border-t border-dashed border-[#e5d2b5] flex items-center justify-between text-[11px] font-serif-kr text-[#8a6a54]">
                  <span className="flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    내가 보낸 편지도 누군가에게 닿을 거예요
                  </span>
                  <span>From. {receivedFrom}</span>
                </div>
              </div>
            </div>
          </motion.div>

          <DialogueBox
            speaker="옆 반 선생님"
            text="어머, 바람 타고 답장이 왔네요! 괜히 코끝이 찡해지죠... 자, 이제 슬슬 교실 문단속하고 퇴근할 시간이에요."
            onNext={() =>
              onComplete({
                sentMessage: myMessage.trim(),
                receivedMessage,
              })
            }
          />
        </>
      )}
    </div>
  );
}
