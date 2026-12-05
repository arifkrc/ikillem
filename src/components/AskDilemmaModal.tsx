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
  const [focusedSide, setFocusedSide] = useState<'A' | 'B' | null>(null);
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

  // Dynamic scale tilt based on balance between the two options + active pan focus
  const lenA = optionA.trim().length;
  const lenB = optionB.trim().length;
  const weightDelta =
    lenA === 0 && lenB === 0
      ? focusedSide === 'A'
        ? -4
        : focusedSide === 'B'
          ? 4
          : 0
      : (lenB > 0 ? 5 + Math.min(lenB, 25) * 0.2 : 0) -
        (lenA > 0 ? 5 + Math.min(lenA, 25) * 0.2 : 0);
  const scaleTiltDeg = Math.max(-9, Math.min(9, weightDelta));
  const leftPanOffsetY = -Math.sin((scaleTiltDeg * Math.PI) / 180) * 14;
  const rightPanOffsetY = Math.sin((scaleTiltDeg * Math.PI) / 180) * 14;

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
    setFocusedSide(null);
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
                  rows={2}
                  maxLength={QUESTION_MAX_LENGTH}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Örn: Hafta sonu kısa bir kaçamak mı, evde dinlenmek mi?"
                  className="w-full resize-none rounded-md border border-[#C8C3B8] bg-white px-3 py-2.5 font-serif text-base text-[#191919] placeholder:text-[#9A9A9A] focus:border-[#191919] focus:bg-white focus:outline-none"
                />
              </div>

              {/* Interactive Balance Scale with Clock Handle Pivot + Side-by-Side Equal Option Pans */}
              <div className="relative rounded-xl border border-[#EAE6DC] bg-[#FAF8F3] px-3.5 pt-2.5 pb-3.5">
                <div className="mb-1 flex flex-col items-center">
                  <div className="relative flex w-full max-w-[300px] flex-col items-center">
                    <svg
                      width="300"
                      height="68"
                      viewBox="0 0 300 68"
                      fill="none"
                      aria-hidden="true"
                      className="w-full overflow-visible"
                    >
                      {/* Center pedestal */}
                      <path
                        d="M134 64H166M150 64V22"
                        stroke="#191919"
                        strokeWidth="2"
                        strokeLinecap="round"
                      />

                      {/* Tilting scale beam */}
                      <motion.g
                        animate={{ rotate: scaleTiltDeg }}
                        transition={{ type: 'spring', stiffness: 220, damping: 20 }}
                        style={{ transformOrigin: '150px 22px' }}
                      >
                        <path
                          d="M42 22H258"
                          stroke="#191919"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                        />
                        <circle cx="42" cy="22" r="2.8" fill="#191919" />
                        <circle cx="258" cy="22" r="2.8" fill="#191919" />
                      </motion.g>

                      {/* Left & right pan cords dropping toward the two side-by-side option boxes */}
                      <motion.g
                        animate={{ y: leftPanOffsetY }}
                        transition={{ type: 'spring', stiffness: 220, damping: 20 }}
                      >
                        <path
                          d="M42 22L24 54M42 22L60 54M20 54H64"
                          stroke="#7A756B"
                          strokeWidth="1.4"
                          strokeLinecap="round"
                        />
                      </motion.g>
                      <motion.g
                        animate={{ y: rightPanOffsetY }}
                        transition={{ type: 'spring', stiffness: 220, damping: 20 }}
                      >
                        <path
                          d="M258 22L240 54M258 22L276 54M236 54H280"
                          stroke="#7A756B"
                          strokeWidth="1.4"
                          strokeLinecap="round"
                        />
                      </motion.g>
                    </svg>

                    {/* Clickable Clock Handle sitting right on the top pivot of the scale */}
                    <button
                      type="button"
                      onClick={() => setIsClockOpen((open) => !open)}
                      aria-expanded={isClockOpen}
                      data-testid="scale-clock-handle"
                      title="Süreyi saat & dakika olarak ayarla"
                      className={`group absolute top-[1px] left-1/2 -translate-x-1/2 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#191919] ${
                        isClockOpen
                          ? 'border-[#B4433B] bg-[#FFF8F6] ring-2 ring-[#B4433B]/30'
                          : 'border-[#191919] bg-white shadow-xs hover:scale-105 hover:border-[#B4433B]'
                      }`}
                    >
                      <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
                        <circle cx="13" cy="13" r="10.5" stroke="#191919" strokeWidth="1.4" />
                        <circle cx="13" cy="2.6" r="1" fill="#B4433B" />
                        <circle cx="23.4" cy="13" r="0.8" fill="#7A756B" />
                        <circle cx="13" cy="23.4" r="0.8" fill="#7A756B" />
                        <circle cx="2.6" cy="13" r="0.8" fill="#7A756B" />
                        {/* Hour hand (24h) */}
                        <g transform={`rotate(${handleHourAngleDeg} 13 13)`}>
                          <path
                            d="M13 13V7.2"
                            stroke="#B4433B"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                          />
                        </g>
                        {/* Minute hand */}
                        <g transform={`rotate(${handleMinuteAngleDeg} 13 13)`}>
                          <path
                            d="M13 13V5.4"
                            stroke="#191919"
                            strokeWidth="1.25"
                            strokeLinecap="round"
                          />
                        </g>
                        <circle cx="13" cy="13" r="1.4" fill="#191919" />
                      </svg>
                    </button>
                  </div>

                  {/* Interactive Rotary Clock & Hour/Minute Duration Panel */}
                  <AnimatePresence>
                    {isClockOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.18 }}
                        data-testid="scale-clock-popover"
                        className="mt-1.5 mb-2.5 w-full overflow-hidden rounded-lg border border-[#DCD6C8] bg-white px-3.5 py-3 shadow-xs"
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

                {/* Side-by-Side Equal Option Pans (pure white editable pan cards on all viewports) */}
                <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                  <div className="rounded-xl border-[1.5px] border-[#C8C3B8] bg-white px-3 py-2 shadow-xs transition-colors hover:border-[#8F897D] focus-within:border-[#3E745B] focus-within:ring-2 focus-within:ring-[#3E745B]/15">
                    <div className="mb-1 flex items-center justify-between">
                      <label htmlFor="dilemma-option-a" className="text-xs font-medium text-[#3E745B]">
                        Sol Kefe
                      </label>
                      <span className="text-[11px] tabular-nums text-[#767676]">
                        {optionA.length}/{OPTION_MAX_LENGTH}
                      </span>
                    </div>
                    <input
                      id="dilemma-option-a"
                      type="text"
                      maxLength={OPTION_MAX_LENGTH}
                      value={optionA}
                      onFocus={() => setFocusedSide('A')}
                      onBlur={() => setFocusedSide(null)}
                      onChange={(e) => setOptionA(e.target.value)}
                      placeholder="Birinci taraf..."
                      className="min-h-[38px] w-full bg-white text-sm text-[#191919] placeholder:text-[#9A9A9A] focus:outline-none"
                    />
                  </div>

                  <div className="rounded-xl border-[1.5px] border-[#C8C3B8] bg-white px-3 py-2 shadow-xs transition-colors hover:border-[#8F897D] focus-within:border-[#65508A] focus-within:ring-2 focus-within:ring-[#65508A]/15">
                    <div className="mb-1 flex items-center justify-between">
                      <label htmlFor="dilemma-option-b" className="text-xs font-medium text-[#65508A]">
                        Sağ Kefe
                      </label>
                      <span className="text-[11px] tabular-nums text-[#767676]">
                        {optionB.length}/{OPTION_MAX_LENGTH}
                      </span>
                    </div>
                    <input
                      id="dilemma-option-b"
                      type="text"
                      maxLength={OPTION_MAX_LENGTH}
                      value={optionB}
                      onFocus={() => setFocusedSide('B')}
                      onBlur={() => setFocusedSide(null)}
                      onChange={(e) => setOptionB(e.target.value)}
                      placeholder="Diğer taraf..."
                      className="min-h-[38px] w-full bg-white text-sm text-[#191919] placeholder:text-[#9A9A9A] focus:outline-none"
                    />
                  </div>
                </div>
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
