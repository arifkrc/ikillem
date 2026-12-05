import { useEffect, useRef, useState, type FormEvent, type PointerEvent } from 'react';
import { Clock, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  MAX_DURATION_MINUTES,
  OPTION_MAX_LENGTH,
  QUESTION_MAX_LENGTH,
  type DurationMinutes,
} from '../utils/dilemmaLogic';

interface AskDilemmaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    question: string;
    optionA: string;
    optionB: string;
    durationMinutes: DurationMinutes;
  }) => void;
}

const PRESET_DURATIONS: readonly { value: number; label: string }[] = [
  { value: 15, label: '15 dk' },
  { value: 60, label: '1 sa' },
  { value: 180, label: '3 sa' },
];

function formatDurationBadge(totalMinutes: number): string {
  const safe = Math.max(1, Math.min(MAX_DURATION_MINUTES, Math.round(totalMinutes)));
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  if (h === 0) return `${m} dk`;
  if (m === 0) return `${h} sa`;
  return `${h} sa ${m} dk`;
}

export function AskDilemmaModal({ isOpen, onClose, onSubmit }: AskDilemmaModalProps) {
  const [question, setQuestion] = useState('');
  const [optionA, setOptionA] = useState('');
  const [optionB, setOptionB] = useState('');
  const [durationMinutes, setDurationMinutes] = useState<number>(60);
  const [isClockOpen, setIsClockOpen] = useState<boolean>(false);
  const [dialMode, setDialMode] = useState<'hour' | 'minute'>('hour');
  const dialRef = useRef<SVGSVGElement | null>(null);
  const isDraggingDialRef = useRef<boolean>(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isClockOpen) {
          setIsClockOpen(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, isClockOpen, onClose]);

  const hours = Math.floor(durationMinutes / 60);
  const minutes = durationMinutes % 60;
  const isPreset = PRESET_DURATIONS.some((d) => d.value === durationMinutes);

  const setHoursAndMinutes = (nextH: number, nextM: number) => {
    const clampedH = Math.max(0, Math.min(24, nextH));
    const clampedM = clampedH === 24 ? 0 : Math.max(0, Math.min(59, nextM));
    const total = Math.max(1, Math.min(MAX_DURATION_MINUTES, clampedH * 60 + clampedM));
    setDurationMinutes(total);
  };

  const applyDialPointer = (e: PointerEvent<SVGSVGElement>) => {
    const svg = dialRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    // Angle clockwise starting from 12 o'clock (-PI/2)
    let angle = Math.atan2(dy, dx) + Math.PI / 2;
    if (angle < 0) angle += Math.PI * 2;
    const fraction = angle / (Math.PI * 2);

    if (dialMode === 'hour') {
      // 0..24 hours around the full 24h dial (snap to nearest hour)
      let nextH = Math.round(fraction * 24);
      if (nextH === 0 && minutes === 0) nextH = 24;
      setHoursAndMinutes(nextH, minutes);
    } else {
      // 0..55 minutes around the dial (snap to 5-minute or 1-minute steps)
      const rawM = Math.round(fraction * 60) % 60;
      const nextH = hours === 24 ? 23 : hours;
      setHoursAndMinutes(nextH, rawM);
    }
  };

  const canSubmit =
    question.trim().length > 0 &&
    optionA.trim().length > 0 &&
    optionB.trim().length > 0;

  // Mini clock handle hands at top of scale
  const handleHourAngleDeg = (hours / 24) * 360;
  const handleMinuteAngleDeg = (minutes / 60) * 360;
  const dialAngleDeg = dialMode === 'hour' ? (hours / 24) * 360 : (minutes / 60) * 360;

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    onSubmit({
      question: question.trim(),
      optionA: optionA.trim(),
      optionB: optionB.trim(),
      durationMinutes,
    });

    setQuestion('');
    setOptionA('');
    setOptionB('');
    setDurationMinutes(60);
    setIsClockOpen(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/25 px-4 backdrop-blur-[2px]"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ask-modal-title"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[calc(100dvh-2rem)] w-full max-w-[560px] overflow-y-auto rounded-xl border border-[#EAEAEA] bg-white p-5 shadow-sm sm:p-6"
          >
            <div className="mb-4 flex items-start justify-between border-b border-[#EAEAEA] pb-3.5">
              <div>
                <h2 id="ask-modal-title" className="font-serif text-xl font-medium text-[#191919]">
                  5 saniyede sor
                </h2>
                <p className="mt-0.5 text-xs text-[#6B6B6B]">
                  Kayıt olmadan anonim fikir al
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Kapat"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#6B6B6B] transition-colors hover:bg-[#F4F2EE] hover:text-[#191919] focus-visible:outline-2 focus-visible:outline-[#191919]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="dilemma-question" className="text-xs font-medium text-[#444444]">
                    İkilemin ne?
                  </label>
                  <span className="text-[11px] tabular-nums text-[#767676]">
                    {question.length}/{QUESTION_MAX_LENGTH}
                  </span>
                </div>
                <textarea
                  id="dilemma-question"
                  autoFocus
                  rows={4}
                  maxLength={QUESTION_MAX_LENGTH}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Örn: Hafta sonu kısa bir kaçamak mı, evde dinlenmek mi?"
                  className="w-full resize-none rounded-md border border-[#C8C3B8] bg-white px-3 py-2 font-serif text-[15px] leading-[1.38] text-[#191919] placeholder:text-[#9A9A9A] focus:border-[#191919] focus:bg-white focus:outline-none"
                />
              </div>

              {/* Steady Antique Brass Balance Scale with Editable Option Text Boxes Seated Directly Inside Both Pans */}
              <div className="relative rounded-xl border border-[#DFD7C4] bg-gradient-to-b from-[#FBF8F0] to-[#F6F0E3] px-3 pt-2.5 pb-3 sm:px-4">
                <div className="relative mx-auto w-full">
                  {/* Top Level Balance Beam + Center Finial + Interactive Pocket-Watch Clock Handle */}
                  <div className="relative h-[44px] w-full select-none">
                    <svg
                      viewBox="0 0 460 44"
                      preserveAspectRatio="none"
                      fill="none"
                      aria-hidden="true"
                      className="h-full w-full overflow-visible drop-shadow-[0_2px_3px_rgba(92,62,16,0.14)]"
                    >
                      <defs>
                        <linearGradient id="beam-brass-h" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#F4DFA4" />
                          <stop offset="40%" stopColor="#C99C49" />
                          <stop offset="78%" stopColor="#8A6121" />
                          <stop offset="100%" stopColor="#5D3E10" />
                        </linearGradient>
                        <linearGradient id="beam-brass-v" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#7C561B" />
                          <stop offset="30%" stopColor="#D7B161" />
                          <stop offset="52%" stopColor="#F4DFA4" />
                          <stop offset="76%" stopColor="#B88B3A" />
                          <stop offset="100%" stopColor="#6D4A14" />
                        </linearGradient>
                      </defs>

                      {/* Engraved level balance beam connecting left pan apex (22.5%) to right pan apex (77.5%) */}
                      <path
                        d="M103.5 34.5C124 34.5 142 26 174 26C198 26 212 28.8 230 28.8C248 28.8 262 26 286 26C318 26 336 34.5 356.5 34.5C359 34.5 360.5 32.8 360.5 31C360.5 29.2 358.8 28.2 356 28.2C337 28.2 317 21.5 286 21.5C261 21.5 247 24.5 230 24.5C213 24.5 199 21.5 174 21.5C143 21.5 123 28.2 104 28.2C101.2 28.2 99.5 29.2 99.5 31C99.5 32.8 101 34.5 103.5 34.5Z"
                        fill="url(#beam-brass-h)"
                        stroke="#5B3D11"
                        strokeWidth="1"
                      />
                      {/* Center fulcrum collar */}
                      <path
                        d="M222 36C222 29.5 225.5 26 230 26C234.5 26 238 29.5 238 36V44H222V36Z"
                        fill="url(#beam-brass-v)"
                        stroke="#5B3D11"
                        strokeWidth="0.95"
                      />
                    </svg>

                    {/* Circular top finial + red equilibrium pointer above pocket-watch */}
                    <svg
                      width="20"
                      height="14"
                      viewBox="0 0 20 14"
                      fill="none"
                      aria-hidden="true"
                      className="pointer-events-none absolute top-[1px] left-1/2 -translate-x-1/2 overflow-visible"
                    >
                      <path
                        d="M6 12L10 3.5L14 12"
                        stroke="#8A6121"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <circle cx="10" cy="3.5" r="2.3" fill="#E6C77E" stroke="#5B3D11" strokeWidth="0.8" />
                    </svg>

                    {/* Left & Right round brass beam-tip bosses & suspension loops (aligned at 22.5% and 77.5%) */}
                    <svg
                      width="16"
                      height="18"
                      viewBox="0 0 16 18"
                      fill="none"
                      aria-hidden="true"
                      className="pointer-events-none absolute top-[26px] left-[22.5%] -translate-x-1/2 overflow-visible"
                    >
                      <circle cx="8" cy="5.5" r="4" fill="#E6C77E" stroke="#5B3D11" strokeWidth="1" />
                      <circle cx="8" cy="12" r="2.7" fill="none" stroke="#8A6121" strokeWidth="1.5" />
                    </svg>
                    <svg
                      width="16"
                      height="18"
                      viewBox="0 0 16 18"
                      fill="none"
                      aria-hidden="true"
                      className="pointer-events-none absolute top-[26px] left-[77.5%] -translate-x-1/2 overflow-visible"
                    >
                      <circle cx="8" cy="5.5" r="4" fill="#E6C77E" stroke="#5B3D11" strokeWidth="1" />
                      <circle cx="8" cy="12" r="2.7" fill="none" stroke="#8A6121" strokeWidth="1.5" />
                    </svg>

                    {/* Antique Brass Pocket-Watch Clock Medallion seated right on the center pivot */}
                    <button
                      type="button"
                      onClick={() => setIsClockOpen((open) => !open)}
                      aria-expanded={isClockOpen}
                      data-testid="scale-clock-handle"
                      title="Süreyi saat & dakika olarak ayarla"
                      className={`group absolute top-[10px] left-1/2 z-20 -translate-x-1/2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5B3D11] ${
                        isClockOpen
                          ? 'border-[#B4433B] bg-[#FFF8F6] ring-2 ring-[#B4433B]/30'
                          : 'border-[#7C561B] bg-gradient-to-b from-[#FFFDF7] to-[#F3E9D2] shadow-[0_2px_6px_rgba(91,61,17,0.28)] hover:scale-105 hover:border-[#B4433B]'
                      }`}
                    >
                      <svg width="24" height="24" viewBox="0 0 26 26" fill="none" aria-hidden="true">
                        <circle cx="13" cy="13" r="10.2" stroke="#7C561B" strokeWidth="1.3" />
                        <circle cx="13" cy="2.9" r="1" fill="#B4433B" />
                        <circle cx="23.1" cy="13" r="0.8" fill="#8A6121" />
                        <circle cx="13" cy="23.1" r="0.8" fill="#8A6121" />
                        <circle cx="2.9" cy="13" r="0.8" fill="#8A6121" />
                        <g transform={`rotate(${handleHourAngleDeg} 13 13)`}>
                          <path
                            d="M13 13V7.2"
                            stroke="#B4433B"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                          />
                        </g>
                        <g transform={`rotate(${handleMinuteAngleDeg} 13 13)`}>
                          <path
                            d="M13 13V5.4"
                            stroke="#3F2B0D"
                            strokeWidth="1.25"
                            strokeLinecap="round"
                          />
                        </g>
                        <circle cx="13" cy="13" r="1.5" fill="#5B3D11" />
                      </svg>
                    </button>
                  </div>

                  {/* Hanging Left & Right Kefes Flanking the Central Antique Brass Column & Pedestal */}
                  <div className="relative -mt-[6px] flex w-full items-start justify-between pb-5">
                    {/* Central Turned Baluster Column, Scroll Volutes & Stepped Antique Pedestal Base */}
                    <svg
                      viewBox="0 0 72 178"
                      preserveAspectRatio="none"
                      fill="none"
                      aria-hidden="true"
                      className="pointer-events-none absolute top-0 bottom-0 left-1/2 z-0 h-full w-[42px] -translate-x-1/2 overflow-visible sm:w-[64px]"
                    >
                      <defs>
                        <linearGradient id="pillar-brass-v" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#7C561B" />
                          <stop offset="28%" stopColor="#D7B161" />
                          <stop offset="52%" stopColor="#F4DFA4" />
                          <stop offset="78%" stopColor="#B88B3A" />
                          <stop offset="100%" stopColor="#6D4A14" />
                        </linearGradient>
                        <linearGradient id="pillar-brass-h" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#F4DFA4" />
                          <stop offset="40%" stopColor="#C99C49" />
                          <stop offset="78%" stopColor="#8A6121" />
                          <stop offset="100%" stopColor="#5D3E10" />
                        </linearGradient>
                      </defs>

                      {/* Soft floor shadow under pedestal */}
                      <ellipse cx="36" cy="174" rx="34" ry="4" fill="#7A5B2A" fillOpacity="0.14" />

                      {/* Turned baluster column descending between the two kefes */}
                      <path
                        d="M31.5 0H40.5L41.5 38C43 48 44 62 42.5 74L43.5 134L45.5 156H26.5L28.5 134L29.5 74C28 62 29 48 30.5 38L31.5 0Z"
                        fill="url(#pillar-brass-v)"
                        stroke="#5B3D11"
                        strokeWidth="0.9"
                      />
                      <ellipse cx="36" cy="40" rx="7" ry="2.6" fill="url(#pillar-brass-h)" stroke="#5B3D11" strokeWidth="0.8" />
                      <ellipse cx="36" cy="88" rx="8.5" ry="2.8" fill="url(#pillar-brass-h)" stroke="#5B3D11" strokeWidth="0.8" />
                      <ellipse cx="36" cy="136" rx="9.5" ry="3" fill="url(#pillar-brass-h)" stroke="#5B3D11" strokeWidth="0.8" />

                      {/* Ornamental scroll volutes */}
                      <path
                        d="M28.5 144C19 144 15 151 11 157M43.5 144C53 144 57 151 61 157"
                        stroke="#8B6323"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                      <circle cx="11" cy="157" r="2" fill="#B88B3A" stroke="#5B3D11" strokeWidth="0.7" />
                      <circle cx="61" cy="157" r="2" fill="#B88B3A" stroke="#5B3D11" strokeWidth="0.7" />

                      {/* Stepped Antique Pedestal Base */}
                      <path
                        d="M10 164C12 158.5 17.5 156 23.5 156H48.5C54.5 156 60 158.5 62 164H10Z"
                        fill="url(#pillar-brass-v)"
                        stroke="#5B3D11"
                        strokeWidth="0.9"
                      />
                      <path
                        d="M4 169.5C4 166.5 6.5 164 10 164H62C65.5 164 68 166.5 68 169.5V172.5H4V169.5Z"
                        fill="url(#pillar-brass-h)"
                        stroke="#5B3D11"
                        strokeWidth="0.9"
                      />
                    </svg>

                    {/* LEFT KEFE: Linked Brass Chains + Borderless Radial Parchment Basin + Crescent Brass Bowl */}
                    <div className="relative z-10 ml-[1%] flex w-[43%] flex-col items-center">
                      <svg
                        viewBox="0 0 200 34"
                        preserveAspectRatio="none"
                        fill="none"
                        aria-hidden="true"
                        className="relative z-20 h-[30px] w-full shrink-0 overflow-visible"
                      >
                        <defs>
                          <linearGradient id="chain-brass-l" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#8A6324" />
                            <stop offset="50%" stopColor="#DFBA6A" />
                            <stop offset="100%" stopColor="#7A551C" />
                          </linearGradient>
                        </defs>
                        <path d="M100 0C70 11 38 19 10 31" stroke="url(#chain-brass-l)" strokeWidth="1.6" strokeLinecap="round" />
                        <path d="M100 0V26" stroke="#B69350" strokeOpacity="0.45" strokeWidth="1.15" strokeLinecap="round" />
                        <path d="M100 0C130 11 162 19 190 31" stroke="url(#chain-brass-l)" strokeWidth="1.6" strokeLinecap="round" />
                        {/* Subtle antique chain beads */}
                        {[0.26, 0.52, 0.76].map((t, idx) => (
                          <g key={idx}>
                            <circle cx={100 - t * 90} cy={t * 31 - Math.sin(t * Math.PI) * 2.4} r="1.4" fill="#F4DFA4" stroke="#6D4A14" strokeWidth="0.6" />
                            <circle cx={100 + t * 90} cy={t * 31 - Math.sin(t * Math.PI) * 2.4} r="1.4" fill="#F4DFA4" stroke="#6D4A14" strokeWidth="0.6" />
                          </g>
                        ))}
                        <circle cx="10" cy="31" r="2.5" fill="#E6C77E" stroke="#5B3D11" strokeWidth="0.85" />
                        <circle cx="190" cy="31" r="2.5" fill="#E6C77E" stroke="#5B3D11" strokeWidth="0.85" />
                      </svg>

                      <div className="relative w-full -mt-[8px]">
                        <div className="relative z-10 w-full rounded-b-[48px] bg-[radial-gradient(48%_42%_at_50%_56%,#F4E1B8_0%,#FCF7EB_55%,transparent_100%)] px-3.5 pt-2.5 pb-6 transition-all focus-within:bg-[radial-gradient(50%_44%_at_50%_56%,#F6E6C2_0%,#FFFDF7_58%,transparent_100%)]">
                          <div className="mb-1 flex items-center justify-between px-0.5">
                            <label htmlFor="dilemma-option-a" className="text-[11px] font-semibold tracking-tight text-[#3E745B]">
                              Sol Kefe
                            </label>
                            <span className="text-[10px] tabular-nums text-[#8A8170]">
                              {optionA.length}/{OPTION_MAX_LENGTH}
                            </span>
                          </div>
                          <textarea
                            id="dilemma-option-a"
                            rows={3}
                            maxLength={OPTION_MAX_LENGTH}
                            value={optionA}
                            onChange={(e) => setOptionA(e.target.value)}
                            placeholder="Birinci taraf..."
                            className="w-full resize-none bg-transparent text-center text-[12.5px] leading-[1.34] text-[#191919] placeholder:text-[#A49985] focus:outline-none sm:text-[13px]"
                          />
                        </div>

                        {/* Sculpted Crescent Antique Brass Dish Bowl Hugging the Curved Basin */}
                        <svg
                          viewBox="0 0 200 38"
                          preserveAspectRatio="none"
                          fill="none"
                          aria-hidden="true"
                          className="pointer-events-none relative z-20 -mt-[26px] h-[36px] w-full shrink-0 overflow-visible drop-shadow-[0_4px_5px_rgba(91,61,17,0.18)]"
                        >
                          <defs>
                            <linearGradient id="pan-cup-l" x1="0%" y1="0%" x2="0%" y2="100%">
                              <stop offset="0%" stopColor="#EBD08E" />
                              <stop offset="52%" stopColor="#BA8B38" />
                              <stop offset="100%" stopColor="#6E4A14" />
                            </linearGradient>
                          </defs>
                          <path
                            d="M8 2.5C20 19.5 52 25.5 100 25.5C148 25.5 180 19.5 192 2.5C183 30 146 36.5 100 36.5C54 36.5 17 30 8 2.5Z"
                            fill="url(#pan-cup-l)"
                            stroke="#5B3D11"
                            strokeWidth="0.95"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M9 3C21 20 52 25.8 100 25.8C148 25.8 179 20 191 3"
                            stroke="#F7E5B2"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                          />
                          <circle cx="19" cy="13.5" r="1.35" fill="#5B3D11" fillOpacity="0.65" />
                          <circle cx="181" cy="13.5" r="1.35" fill="#5B3D11" fillOpacity="0.65" />
                        </svg>
                      </div>
                    </div>

                    {/* RIGHT KEFE: Linked Brass Chains + Borderless Radial Parchment Basin + Crescent Brass Bowl */}
                    <div className="relative z-10 mr-[1%] flex w-[43%] flex-col items-center">
                      <svg
                        viewBox="0 0 200 34"
                        preserveAspectRatio="none"
                        fill="none"
                        aria-hidden="true"
                        className="relative z-20 h-[30px] w-full shrink-0 overflow-visible"
                      >
                        <defs>
                          <linearGradient id="chain-brass-r" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#8A6324" />
                            <stop offset="50%" stopColor="#DFBA6A" />
                            <stop offset="100%" stopColor="#7A551C" />
                          </linearGradient>
                        </defs>
                        <path d="M100 0C70 11 38 19 10 31" stroke="url(#chain-brass-r)" strokeWidth="1.6" strokeLinecap="round" />
                        <path d="M100 0V26" stroke="#B69350" strokeOpacity="0.45" strokeWidth="1.15" strokeLinecap="round" />
                        <path d="M100 0C130 11 162 19 190 31" stroke="url(#chain-brass-r)" strokeWidth="1.6" strokeLinecap="round" />
                        {[0.26, 0.52, 0.76].map((t, idx) => (
                          <g key={idx}>
                            <circle cx={100 - t * 90} cy={t * 31 - Math.sin(t * Math.PI) * 2.4} r="1.4" fill="#F4DFA4" stroke="#6D4A14" strokeWidth="0.6" />
                            <circle cx={100 + t * 90} cy={t * 31 - Math.sin(t * Math.PI) * 2.4} r="1.4" fill="#F4DFA4" stroke="#6D4A14" strokeWidth="0.6" />
                          </g>
                        ))}
                        <circle cx="10" cy="31" r="2.5" fill="#E6C77E" stroke="#5B3D11" strokeWidth="0.85" />
                        <circle cx="190" cy="31" r="2.5" fill="#E6C77E" stroke="#5B3D11" strokeWidth="0.85" />
                      </svg>

                      <div className="relative w-full -mt-[8px]">
                        <div className="relative z-10 w-full rounded-b-[48px] bg-[radial-gradient(48%_42%_at_50%_56%,#F4E1B8_0%,#FCF7EB_55%,transparent_100%)] px-3.5 pt-2.5 pb-6 transition-all focus-within:bg-[radial-gradient(50%_44%_at_50%_56%,#F6E6C2_0%,#FFFDF7_58%,transparent_100%)]">
                          <div className="mb-1 flex items-center justify-between px-0.5">
                            <label htmlFor="dilemma-option-b" className="text-[11px] font-semibold tracking-tight text-[#65508A]">
                              Sağ Kefe
                            </label>
                            <span className="text-[10px] tabular-nums text-[#8A8170]">
                              {optionB.length}/{OPTION_MAX_LENGTH}
                            </span>
                          </div>
                          <textarea
                            id="dilemma-option-b"
                            rows={3}
                            maxLength={OPTION_MAX_LENGTH}
                            value={optionB}
                            onChange={(e) => setOptionB(e.target.value)}
                            placeholder="Diğer taraf..."
                            className="w-full resize-none bg-transparent text-center text-[12.5px] leading-[1.34] text-[#191919] placeholder:text-[#A49985] focus:outline-none sm:text-[13px]"
                          />
                        </div>

                        {/* Sculpted Crescent Antique Brass Dish Bowl Hugging the Curved Basin */}
                        <svg
                          viewBox="0 0 200 38"
                          preserveAspectRatio="none"
                          fill="none"
                          aria-hidden="true"
                          className="pointer-events-none relative z-20 -mt-[26px] h-[36px] w-full shrink-0 overflow-visible drop-shadow-[0_4px_5px_rgba(91,61,17,0.18)]"
                        >
                          <defs>
                            <linearGradient id="pan-cup-r" x1="0%" y1="0%" x2="0%" y2="100%">
                              <stop offset="0%" stopColor="#EBD08E" />
                              <stop offset="52%" stopColor="#BA8B38" />
                              <stop offset="100%" stopColor="#6E4A14" />
                            </linearGradient>
                          </defs>
                          <path
                            d="M8 2.5C20 19.5 52 25.5 100 25.5C148 25.5 180 19.5 192 2.5C183 30 146 36.5 100 36.5C54 36.5 17 30 8 2.5Z"
                            fill="url(#pan-cup-r)"
                            stroke="#5B3D11"
                            strokeWidth="0.95"
                            strokeLinejoin="round"
                          />
                          <path
                            d="M9 3C21 20 52 25.8 100 25.8C148 25.8 179 20 191 3"
                            stroke="#F7E5B2"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                          />
                          <circle cx="19" cy="13.5" r="1.35" fill="#5B3D11" fillOpacity="0.65" />
                          <circle cx="181" cy="13.5" r="1.35" fill="#5B3D11" fillOpacity="0.65" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Interactive Rotary Clock & Hour/Minute Duration Panel (shown only when opened) */}
                <AnimatePresence>
                  {isClockOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.18 }}
                      data-testid="scale-clock-popover"
                      className="mt-2.5 w-full overflow-hidden rounded-lg border border-[#DCD6C8] bg-white px-3.5 py-3 shadow-xs"
                    >
                      <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
                        {/* Draggable / Clickable Rotary Clock Dial */}
                        <div className="flex flex-col items-center gap-1.5">
                          <div className="flex items-center gap-1 rounded-md bg-[#F4F2EE] p-0.5 text-[11px]">
                            <button
                              type="button"
                              onClick={() => setDialMode('hour')}
                              className={`rounded px-2.5 py-1 font-medium transition-colors ${
                                dialMode === 'hour'
                                  ? 'bg-white text-[#191919] shadow-xs'
                                  : 'text-[#6B6B6B] hover:text-[#191919]'
                              }`}
                            >
                              Saat (0-24)
                            </button>
                            <button
                              type="button"
                              onClick={() => setDialMode('minute')}
                              className={`rounded px-2.5 py-1 font-medium transition-colors ${
                                dialMode === 'minute'
                                  ? 'bg-white text-[#191919] shadow-xs'
                                  : 'text-[#6B6B6B] hover:text-[#191919]'
                              }`}
                            >
                              Dakika (0-59)
                            </button>
                          </div>

                          <svg
                            ref={dialRef}
                            width="116"
                            height="116"
                            viewBox="0 0 116 116"
                            onPointerDown={(e) => {
                              isDraggingDialRef.current = true;
                              e.currentTarget.setPointerCapture(e.pointerId);
                              applyDialPointer(e);
                            }}
                            onPointerMove={(e) => {
                              if (isDraggingDialRef.current) applyDialPointer(e);
                            }}
                            onPointerUp={() => {
                              isDraggingDialRef.current = false;
                            }}
                            onPointerCancel={() => {
                              isDraggingDialRef.current = false;
                            }}
                            className="cursor-pointer touch-none select-none"
                            aria-label="Süreyi döndürerek ayarla"
                          >
                            <circle
                              cx="58"
                              cy="58"
                              r="52"
                              fill="#FAF8F3"
                              stroke="#D4CFC3"
                              strokeWidth="1.5"
                            />
                            {Array.from({ length: 12 }).map((_, i) => {
                              const ang = (i / 12) * Math.PI * 2 - Math.PI / 2;
                              const x1 = 58 + Math.cos(ang) * 43;
                              const y1 = 58 + Math.sin(ang) * 43;
                              const x2 = 58 + Math.cos(ang) * 48;
                              const y2 = 58 + Math.sin(ang) * 48;
                              return (
                                <line
                                  key={i}
                                  x1={x1}
                                  y1={y1}
                                  x2={x2}
                                  y2={y2}
                                  stroke="#9B9589"
                                  strokeWidth={i % 3 === 0 ? '2' : '1.2'}
                                  strokeLinecap="round"
                                />
                              );
                            })}
                            <text
                              x="58"
                              y="19"
                              textAnchor="middle"
                              className="fill-[#6B6B6B] text-[9px] font-semibold"
                            >
                              {dialMode === 'hour' ? '24' : '00'}
                            </text>
                            <text
                              x="98"
                              y="61"
                              textAnchor="middle"
                              className="fill-[#6B6B6B] text-[9px] font-semibold"
                            >
                              {dialMode === 'hour' ? '6' : '15'}
                            </text>
                            <text
                              x="58"
                              y="102"
                              textAnchor="middle"
                              className="fill-[#6B6B6B] text-[9px] font-semibold"
                            >
                              {dialMode === 'hour' ? '12' : '30'}
                            </text>
                            <text
                              x="18"
                              y="61"
                              textAnchor="middle"
                              className="fill-[#6B6B6B] text-[9px] font-semibold"
                            >
                              {dialMode === 'hour' ? '18' : '45'}
                            </text>

                            {/* Rotary hand */}
                            <g transform={`rotate(${dialAngleDeg} 58 58)`}>
                              <line
                                x1="58"
                                y1="58"
                                x2="58"
                                y2="24"
                                stroke="#B4433B"
                                strokeWidth="2.4"
                                strokeLinecap="round"
                              />
                              <circle cx="58" cy="24" r="4.5" fill="#B4433B" />
                            </g>
                            <circle cx="58" cy="58" r="3.5" fill="#191919" />
                          </svg>
                        </div>

                        {/* Exact Numeric Hour & Minute Controls + Quick Caps */}
                        <div className="flex flex-1 flex-col gap-2.5 sm:pl-2">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-[#191919]">
                              Toplam Süre (Maks 24 sa)
                            </span>
                            <span className="font-semibold tabular-nums text-[#B4433B]">
                              {formatDurationBadge(durationMinutes)}
                            </span>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label
                                htmlFor="custom-duration-hours"
                                className="mb-1 block text-[11px] text-[#6B6B6B]"
                              >
                                Saat
                              </label>
                              <input
                                id="custom-duration-hours"
                                type="number"
                                min={0}
                                max={24}
                                value={hours}
                                onChange={(e) =>
                                  setHoursAndMinutes(Number(e.target.value) || 0, minutes)
                                }
                                className="w-full rounded-md border border-[#C8C3B8] bg-white px-2.5 py-1.5 text-sm font-medium tabular-nums text-[#191919] focus:border-[#191919] focus:outline-none"
                              />
                            </div>
                            <div>
                              <label
                                htmlFor="custom-duration-minutes"
                                className="mb-1 block text-[11px] text-[#6B6B6B]"
                              >
                                Dakika
                              </label>
                              <input
                                id="custom-duration-minutes"
                                type="number"
                                min={0}
                                max={hours === 24 ? 0 : 59}
                                disabled={hours === 24}
                                value={minutes}
                                onChange={(e) =>
                                  setHoursAndMinutes(hours, Number(e.target.value) || 0)
                                }
                                className="w-full rounded-md border border-[#C8C3B8] bg-white px-2.5 py-1.5 text-sm font-medium tabular-nums text-[#191919] focus:border-[#191919] focus:outline-none disabled:bg-[#F4F2EE] disabled:opacity-55"
                              />
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-1.5">
                            {[
                              { m: 30, label: '30 dk' },
                              { m: 360, label: '6 sa' },
                              { m: 720, label: '12 sa' },
                              { m: 1440, label: '24 sa' },
                            ].map((chip) => (
                              <button
                                key={chip.m}
                                type="button"
                                onClick={() => setDurationMinutes(chip.m)}
                                className={`rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                                  durationMinutes === chip.m
                                    ? 'border-[#191919] bg-[#191919] text-white'
                                    : 'border-[#D4CFC3] bg-[#FAF8F3] text-[#444444] hover:border-[#191919]'
                                }`}
                              >
                                {chip.label}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#F4F2EE] p-1" role="group" aria-label="Anket süresi">
                  {PRESET_DURATIONS.map((d) => {
                    const isActive = durationMinutes === d.value;
                    return (
                      <button
                        key={d.value}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => setDurationMinutes(d.value)}
                        className={`min-h-[36px] whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                          isActive
                            ? 'bg-white text-[#191919] shadow-xs'
                            : 'text-[#666666] hover:text-[#191919]'
                        }`}
                      >
                        {d.label}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    aria-pressed={!isPreset || isClockOpen}
                    onClick={() => setIsClockOpen((open) => !open)}
                    className={`inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      !isPreset
                        ? 'bg-white text-[#B4433B] shadow-xs'
                        : 'text-[#666666] hover:text-[#191919]'
                    }`}
                  >
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{!isPreset ? formatDurationBadge(durationMinutes) : 'Özel'}</span>
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={!canSubmit}
                  className="min-h-[44px] whitespace-nowrap shrink-0 rounded-full bg-[#191919] px-6 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#191919] disabled:cursor-not-allowed disabled:opacity-35"
                >
                  Gönder
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
