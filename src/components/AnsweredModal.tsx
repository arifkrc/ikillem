import { Check, Clock, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect } from 'react';
import {
  calculatePercentages,
  formatRemainingTime,
  type Dilemma,
  type VoteChoice,
} from '../utils/dilemmaLogic';

interface AnsweredModalProps {
  isOpen: boolean;
  items: Dilemma[];
  userVotes: Readonly<Record<string, VoteChoice>>;
  nowMs: number;
  onClose: () => void;
}

export function AnsweredModal({
  isOpen,
  items,
  userVotes,
  nowMs,
  onClose,
}: AnsweredModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="answered-modal-title"
          data-testid="answered-modal"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#191919]/45"
          />

          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.985 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex max-h-[82vh] w-full max-w-[540px] flex-col overflow-hidden rounded-2xl border border-[#DFDBD2] bg-white shadow-[0_24px_60px_-20px_rgba(25,25,25,0.35)]"
          >
            <header className="flex shrink-0 items-center justify-between gap-4 border-b border-[#E5E3DD] bg-[#FAF6ED] px-5 py-4 sm:px-6">
              <div>
                <h2
                  id="answered-modal-title"
                  className="font-serif text-xl font-semibold tracking-[-0.015em] text-[#191919]"
                >
                  Cevapladıklarım
                </h2>
                <p className="mt-0.5 text-xs text-[#6B665D]">
                  {items.length > 0
                    ? `${items.length} ikileme karar verdin`
                    : 'Kararların burada birikir'}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Kapat"
                data-testid="answered-modal-close"
                className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#D8D3C9] bg-white text-[#2E2D29] transition-colors hover:border-[#191919] hover:text-[#191919] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#191919]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6">
              {items.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="font-serif text-base text-[#3D3A35]">
                    Henüz cevapladığın bir soru yok.
                  </p>
                  <p className="mt-1.5 text-xs text-[#7A756B]">
                    Önündeki ikilemlere oy verdikçe seçimlerin ve yüzdeler burada listelenir.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-[#ECE9E2]">
                  {items.map((item) => {
                    const userChoice = userVotes[item.id];
                    const { total, percentA, percentB } = calculatePercentages(
                      item.votes_a,
                      item.votes_b
                    );
                    const remainingLabel = formatRemainingTime(item.expires_at, nowMs);
                    const remainingText =
                      remainingLabel === 'Süresi doldu'
                        ? remainingLabel
                        : `Kalan: ${remainingLabel}`;

                    const options = [
                      {
                        choice: 'A' as const,
                        label: item.option_a,
                        percent: percentA,
                        fillClass: 'bg-[#D7E8DF]',
                        selectedBorderClass: 'border-[#3E745B]',
                      },
                      {
                        choice: 'B' as const,
                        label: item.option_b,
                        percent: percentB,
                        fillClass: 'bg-[#E3DAF0]',
                        selectedBorderClass: 'border-[#65508A]',
                      },
                    ];

                    return (
                      <li key={item.id} className="py-4 first:pt-1 last:pb-2">
                        <div className="mb-1.5 flex items-center justify-between text-[11px] text-[#7A756B]">
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <span>{remainingText}</span>
                            <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                          </span>
                          <span className="tabular-nums">{total} oy</span>
                        </div>

                        <h3 className="font-serif text-[16px] leading-[1.35] font-medium tracking-[-0.01em] text-[#191919]">
                          {item.question}
                        </h3>

                        <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                          {options.map((opt) => {
                            const isSelected = userChoice === opt.choice;
                            return (
                              <div
                                key={opt.choice}
                                className={`relative flex min-h-[40px] w-full items-center justify-between overflow-hidden rounded-lg border px-3 py-1.5 text-[12.5px] ${
                                  isSelected
                                    ? `${opt.selectedBorderClass} bg-white font-semibold`
                                    : 'border-[#DCD8CF] bg-[#FAF9F6] font-medium text-[#524F49]'
                                }`}
                              >
                                <div
                                  style={{ width: `${opt.percent}%` }}
                                  className={`pointer-events-none absolute inset-y-0 left-0 ${opt.fillClass}`}
                                />
                                <span className="relative z-10 flex min-w-0 items-center gap-1.5 text-[#141414]">
                                  {isSelected && (
                                    <Check
                                      className="h-3.5 w-3.5 shrink-0 text-[#191919]"
                                      aria-hidden="true"
                                    />
                                  )}
                                  <span className="line-clamp-2 leading-tight">{opt.label}</span>
                                </span>
                                <span className="relative z-10 ml-1.5 shrink-0 text-[11.5px] font-semibold tabular-nums text-[#262522]">
                                  %{opt.percent}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
