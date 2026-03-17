import type { MouseEvent } from 'react';
import { useCallback, useEffect, useId, useState } from 'react';
import './App.css';
import { getFortuneResult, getRandomFortuneIndex } from './fortunes';
import { useTimeoutQueue } from './hooks/useTimeoutQueue';

type Phase = 'idle' | 'shaking' | 'stickRise' | 'stickFall';
type StickStage = 'hidden' | 'rise' | 'fall';
type ModalState = 'hidden' | 'entering' | 'visible' | 'leaving';

const SHAKE_DURATION = 2000;
const STICK_RISE_DELAY = 200;
const STICK_FALL_DELAY = 400;
const MODAL_ACTIVATION_DELAY = 16;
const MODAL_DISMISS_DELAY = 300;

function FortuneHeader() {
  return (
    <header className="text-center space-y-2 max-w-lg">
      <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-yellow-400 drop-shadow-md border-b-2 border-yellow-600 pb-4 inline-block px-6 sm:px-8">
        เซียมซีออนไลน์
      </h1>
      <h2 className="text-lg sm:text-xl md:text-2xl font-semibold text-white mt-4 drop-shadow">
        เช็กดวงปี 2026 ของคุณ
      </h2>
      <p className="text-yellow-200/90 text-sm sm:text-base mt-2 max-w-sm mx-auto leading-relaxed">
        อธิษฐานจิตตั้งมั่น แล้วเขย่าเพื่อค้นหาคำแนะนำดี ๆ สำหรับความรัก การงาน และโชคลาภ
      </p>
    </header>
  );
}

interface FortuneCylinderProps {
  glowBright: boolean;
  isShaking: boolean;
  stickStage: StickStage;
  resultNumber: number;
}

function FortuneCylinder({
  glowBright,
  isShaking,
  stickStage,
  resultNumber,
}: FortuneCylinderProps) {
  return (
    <section className="relative mt-6 sm:mt-8 lg:mt-0 mb-4 w-full max-w-xs sm:max-w-sm md:max-w-md flex items-center justify-center h-[18rem] sm:h-[20rem] md:h-[22rem]">
      <div
        className={`absolute inset-0 bg-yellow-500 rounded-full blur-3xl transition-opacity duration-500 ${
          glowBright ? 'opacity-60' : 'opacity-20'
        }`}
      />

      <div
        className={`relative z-10 w-24 h-40 sm:w-28 sm:h-44 md:w-32 md:h-48 bg-gradient-to-b from-red-600 to-red-800 rounded-b-xl rounded-t-sm border-2 border-yellow-500 shadow-2xl flex flex-col items-center justify-start overflow-visible pt-2 origin-bottom ${
          isShaking ? 'shaking' : ''
        }`}
      >
        <div className="w-full h-3 bg-yellow-500 absolute top-0 rounded-t-sm opacity-80" />
        <div className="w-full h-4 bg-yellow-500 absolute bottom-4 opacity-80" />

        <div className="absolute -top-10 sm:-top-12 flex gap-1 w-full justify-center px-4">
          <div className="w-1.5 h-14 sm:h-16 bg-yellow-200 rounded-full -rotate-[15deg] translate-y-1 sm:translate-y-2 border border-yellow-600" />
          <div className="w-1.5 h-[4.5rem] sm:h-20 bg-yellow-300 rounded-full -rotate-[5deg] border border-yellow-600" />
          <div className="w-1.5 h-[4.5rem] sm:h-20 bg-yellow-100 rounded-full rotate-[5deg] translate-y-0.5 sm:translate-y-1 border border-yellow-600" />
          <div className="w-1.5 h-[4.5rem] sm:h-20 bg-yellow-400 rounded-full rotate-[15deg] border border-yellow-600" />
          <div className="w-1.5 h-14 sm:h-16 bg-yellow-200 rounded-full rotate-[25deg] translate-y-2 sm:translate-y-3 border border-yellow-600" />
        </div>

        <div className="mt-6 sm:mt-8 bg-yellow-500 text-red-900 font-bold px-2 py-4 sm:py-6 rounded text-lg sm:text-xl border border-yellow-300 writing-vertical shadow-inner flex flex-col items-center">
          <span>เซียมซี</span>
        </div>
      </div>

      {stickStage !== 'hidden' && (
        <div
          className={`falling-stick absolute top-0 z-20 w-2 h-20 sm:h-24 bg-yellow-300 rounded-full border border-yellow-600 text-center text-[10px] text-red-800 font-bold leading-none pt-1 ${
            stickStage === 'rise' ? 'falling-stick--rise' : ''
          } ${stickStage === 'fall' ? 'falling-stick--fall' : ''}`}
        >
          {resultNumber}
        </div>
      )}
    </section>
  );
}

interface FortuneModalProps {
  state: ModalState;
  onRequestClose: () => void;
  resultNumber: number;
  resultTitle: string;
  resultDescription: string;
  titleId: string;
}

function FortuneModal({
  state,
  onRequestClose,
  resultNumber,
  resultTitle,
  resultDescription,
  titleId,
}: FortuneModalProps) {
  if (state === 'hidden') {
    return null;
  }

  const isVisible = state === 'visible';

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onRequestClose();
    }
  };

  return (
    <dialog
      open
      aria-labelledby={titleId}
      aria-modal="true"
      onCancel={(event) => {
        event.preventDefault();
        onRequestClose();
      }}
      className={`fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-opacity duration-300 ${
        isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      <div
        tabIndex={-1}
        role="presentation"
        className="fixed inset-0 flex items-center justify-center"
        onClick={handleBackdropClick}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            onRequestClose();
          }
        }}
      >
        <div
          className={`fortune-paper text-red-950 w-[min(92vw,48rem)] p-6 sm:p-8 md:p-10 rounded-lg max-h-[90vh] overflow-y-auto relative transform transition-transform duration-300 ${
            isVisible ? 'scale-100' : 'scale-95'
          }`}
        >
          <div className="absolute top-2 left-2 text-red-800/20 text-4xl">✥</div>
          <div className="absolute top-2 right-2 text-red-800/20 text-4xl">✥</div>
          <div className="absolute bottom-2 left-2 text-red-800/20 text-4xl">✥</div>
          <div className="absolute bottom-2 right-2 text-red-800/20 text-4xl">✥</div>

          <div className="text-center relative z-10">
            <p className="text-lg font-medium text-red-800 mb-1">ผลการเสี่ยงทาย</p>
            <h2
              id={titleId}
              className="text-6xl font-bold text-red-600 mb-6 drop-shadow-sm flex items-center justify-center gap-2"
            >
              <span className="text-2xl text-red-800/60">ใบที่</span>
              <span>{resultNumber}</span>
            </h2>

            <div className="w-16 h-1 bg-red-800/30 mx-auto mb-6 rounded-full" />

            <h3 className="text-2xl font-semibold text-red-700 mb-4">{resultTitle}</h3>

            <p
              className="text-lg leading-relaxed mb-6 min-h-[80px] font-medium px-2"
              aria-live="polite"
              role="status"
            >
              {resultDescription}
            </p>

            <div className="space-y-3">
              <button
                type="button"
                onClick={onRequestClose}
                className="bg-red-800 hover:bg-red-700 text-yellow-100 font-medium px-6 py-2 rounded-full transition-colors w-full border border-red-600 shadow-md text-sm md:text-base"
              >
                ปิด / เขย่าใหม่
              </button>
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}

function App() {
  const { schedule: scheduleTimeout, clearAll } = useTimeoutQueue();
  const [phase, setPhase] = useState<Phase>('idle');
  const [modalState, setModalState] = useState<ModalState>('hidden');
  const [fortuneIndex, setFortuneIndex] = useState<number | null>(null);
  const modalTitleId = useId();

  const stickStage: StickStage =
    phase === 'stickRise' ? 'rise' : phase === 'stickFall' ? 'fall' : 'hidden';
  const glowBright = phase !== 'idle';
  const isShaking = phase === 'shaking';
  const result = getFortuneResult(fortuneIndex);
  const shakeDisabled = phase !== 'idle' || modalState !== 'hidden';
  const buttonLabel = phase === 'idle' ? 'เขย่าเซียมซี' : 'กำลังเขย่า...';

  const revealModal = useCallback(() => {
    setPhase('idle');
    setModalState('entering');
    scheduleTimeout(() => setModalState('visible'), MODAL_ACTIVATION_DELAY);
  }, [scheduleTimeout]);

  const startStickFall = useCallback(() => {
    setPhase('stickFall');
    scheduleTimeout(revealModal, STICK_FALL_DELAY);
  }, [revealModal, scheduleTimeout]);

  const revealStick = useCallback(
    (index: number) => {
      setFortuneIndex(index);
      setPhase('stickRise');
      scheduleTimeout(startStickFall, STICK_RISE_DELAY);
    },
    [scheduleTimeout, startStickFall]
  );

  const startShake = useCallback(() => {
    if (phase !== 'idle') {
      return;
    }

    clearAll();
    setModalState('hidden');
    setFortuneIndex(null);
    setPhase('shaking');

    scheduleTimeout(() => {
      revealStick(getRandomFortuneIndex());
    }, SHAKE_DURATION);
  }, [clearAll, phase, revealStick, scheduleTimeout]);

  const closeModal = useCallback(() => {
    if (modalState === 'hidden' || modalState === 'leaving') {
      return;
    }

    setModalState('leaving');
    scheduleTimeout(() => setModalState('hidden'), MODAL_DISMISS_DELAY);
  }, [modalState, scheduleTimeout]);

  useEffect(() => {
    if (modalState !== 'visible') {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeModal();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [closeModal, modalState]);

  useEffect(() => {
    if (modalState === 'hidden') {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [modalState]);

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-6 sm:py-8 lg:py-12 text-white">
      <div className="w-full max-w-4xl flex flex-col items-center gap-10">
        <FortuneHeader />

        <div className="flex flex-col items-center gap-8 lg:gap-10">
          <FortuneCylinder
            glowBright={glowBright}
            isShaking={isShaking}
            stickStage={stickStage}
            resultNumber={result.number}
          />

          <button
            type="button"
            onClick={startShake}
            disabled={shakeDisabled}
            className="btn-gold text-red-900 font-bold text-lg sm:text-xl px-8 sm:px-12 py-3 sm:py-4 rounded-full w-full max-w-xs sm:max-w-sm focus:outline-none focus:ring-4 focus:ring-yellow-500/50 uppercase tracking-wide"
          >
            {buttonLabel}
          </button>
        </div>
      </div>

      <FortuneModal
        state={modalState}
        onRequestClose={closeModal}
        resultNumber={result.number}
        resultTitle={result.title}
        resultDescription={result.description}
        titleId={modalTitleId}
      />
    </div>
  );
}

export default App;
