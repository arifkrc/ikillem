import { Check, Clock } from 'lucide-react';
import { motion } from 'motion/react';
import {
  calculatePercentages,
  formatRemainingTime,
  type Dilemma,
  type FocusOffset,
  type VoteChoice,
} from '../utils/dilemmaLogic';

interface DilemmaItemProps {
  dilemma: Dilemma;
  offset: FocusOffset;
  direction: 1 | -1;
  userVote?: VoteChoice;
  focusedOption?: VoteChoice;
  animationsPaused?: boolean;
  nowMs: number;
  onVote: (dilemmaId: string, choice: VoteChoice) => void;
  onFocusClick: () => void;
  onOptionFocus?: (choice: VoteChoice) => void;
}

export function DilemmaItem({
  dilemma,
  offset,
  direction,
  userVote,
  focusedOption,
  animationsPaused = false,
  nowMs,
  onVote,
  onFocusClick,
  onOptionFocus,
}: DilemmaItemProps) {
  const isEdge = offset === -1 || offset === 3;
  const isCenter = offset === 0;
  const hasVoted = Boolean(userVote);
  const { total, percentA, percentB } = calculatePercentages(
    dilemma.votes_a,
    dilemma.votes_b
  );

  // Ergonomic wheel-curve feel: top item (-1) curves away backward, primary focus sits at offset=0 (eye-level),
  // items 1 & 2 lift into readable view, bottom item (+3) curves gently toward the edge.
  const rotateX =
    offset === -1 ? 14 : offset === 2 ? -3 : offset === 3 ? -12 : 0;
  const opacity =
    offset === -1 ? 0.42 : offset === 3 ? 0.38 : offset === 2 ? 0.88 : 1;
  const scale =
    offset === -1 || offset === 3 ? 0.94 : offset === 2 ? 0.985 : 1;

  const options = [
    {
      choice: 'A' as const,
      label: dilemma.option_a,
      percent: percentA,
      fillClass: 'bg-[#D7E8DF]',
      selectedBorderClass: 'border-[#3E745B]',
    },
    {
      choice: 'B' as const,
      label: dilemma.option_b,
      percent: percentB,
      fillClass: 'bg-[#E3DAF0]',
      selectedBorderClass: 'border-[#65508A]',
    },
  ];

  const remainingLabel = formatRemainingTime(dilemma.expires_at, nowMs);
  const remainingText =
    remainingLabel === 'Süresi doldu' ? remainingLabel : `Kalan: ${remainingLabel}`;

  return (
    <motion.article
      layout={animationsPaused ? false : 'position'}
      initial={animationsPaused ? false : { opacity: 0, y: direction > 0 ? 16 : -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: animationsPaused ? 0 : 0.22,
        ease: [0.22, 1, 0.36, 1],
      }}
      data-offset={offset}
      data-dilemma-id={dilemma.id}
      className={`relative w-full px-5 transition-colors sm:px-7 ${
        isCenter
          ? 'z-10 -mt-px border-y-2 border-[#191919] bg-[#FAF6ED] py-3.5 shadow-[0_8px_24px_-12px_rgba(25,25,25,0.28)] sm:py-4'
          : 'border-b border-[#E5E3DD] bg-white py-2.5 sm:py-3'
      }`}
    >
      {isCenter && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-[#191919]"
        />
      )}

      <motion.div
        initial={false}
        animate={{
          opacity,
          scale,
          rotateX,
        }}
        transition={{
          duration: animationsPaused ? 0 : 0.22,
          ease: [0.22, 1, 0.36, 1],
        }}
        style={{
          transformPerspective: 920,
          transformOrigin:
            offset < 0 ? 'bottom center' : offset > 0 ? 'top center' : 'center center',
        }}
      >
        {isEdge ? (
          <button
            type="button"
            onClick={onFocusClick}
            aria-label={`Odaklan: ${dilemma.question}`}
            className="block w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#191919]"
          >
            <div className="mb-1 flex items-center justify-between text-[11px] text-[#7A756B]">
              <span className="inline-flex items-center gap-1 tabular-nums">
                <span>{remainingText}</span>
                <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
              </span>
              <span className="tabular-nums">{total} oy</span>
            </div>
            <h2 className="font-serif text-[15px] leading-[1.32] tracking-[-0.01em] text-[#2B2A27] text-balance">
              {dilemma.question}
            </h2>
            <div className="mt-2 grid grid-cols-2 gap-2.5" aria-hidden="true">
              {options.map((item) => {
                const isSelected = userVote === item.choice;
                return (
                  <div
                    key={item.choice}
                    className={`relative flex min-h-[38px] w-full items-center justify-between overflow-hidden rounded-lg border px-3 py-1.5 text-[12.5px] font-medium ${
                      isSelected
                        ? item.selectedBorderClass
                        : 'border-[#D5D1C8] bg-[#FAF9F6]'
                    }`}
                  >
                    {hasVoted && (
                      <div
                        style={{ width: `${item.percent}%` }}
                        className={`pointer-events-none absolute inset-y-0 left-0 ${item.fillClass}`}
                      />
                    )}
                    <span className="relative z-10 flex min-w-0 items-center gap-1.5 text-[#242424]">
                      {isSelected && (
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#191919]" aria-hidden="true" />
                      )}
                      <span className="truncate">{item.label}</span>
                    </span>
                    {hasVoted && (
                      <span className="relative z-10 ml-1.5 shrink-0 text-[11px] font-semibold tabular-nums text-[#333333]">
                        %{item.percent}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </button>
        ) : (
          <>
            <div className="mb-1 flex items-center justify-between text-[11px] text-[#7A756B]">
              <span
                className={`inline-flex items-center gap-1 tabular-nums ${
                  isCenter ? 'font-semibold text-[#191919]' : ''
                }`}
              >
                <span>{remainingText}</span>
                <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
              </span>
              <span className={`tabular-nums ${isCenter ? 'font-medium text-[#4A463F]' : ''}`}>
                {total} oy
              </span>
            </div>
            <h2
              className={`font-serif tracking-[-0.015em] text-balance ${
                isCenter
                  ? 'text-[21px] leading-[1.26] font-semibold text-[#111111] sm:text-[22px]'
                  : 'text-[15.5px] leading-[1.34] font-medium text-[#222222]'
              }`}
            >
              {dilemma.question}
            </h2>
            <div className={`grid grid-cols-2 gap-2.5 ${isCenter ? 'mt-3' : 'mt-2'}`}>
              {options.map((item) => {
                const isSelected = userVote === item.choice;
                const isKeyboardFocused =
                  isCenter && !hasVoted && focusedOption === item.choice;

                return (
                  <button
                    key={item.choice}
                    type="button"
                    disabled={hasVoted}
                    aria-pressed={isSelected}
                    data-focused-choice={isKeyboardFocused ? 'true' : undefined}
                    onFocus={() => onOptionFocus?.(item.choice)}
                    onClick={() => {
                      if (!hasVoted) {
                        onVote(dilemma.id, item.choice);
                      }
                    }}
                    className={`group relative flex w-full items-center justify-between overflow-hidden rounded-lg text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#191919] ${
                      isCenter
                        ? 'min-h-[46px] border-[1.5px] px-3.5 py-2 text-[13.5px] font-semibold'
                        : 'min-h-[40px] border px-3 py-1.5 text-[13px] font-medium'
                    } ${
                      isSelected
                        ? `${item.selectedBorderClass} bg-white shadow-none`
                        : hasVoted
                          ? 'border-[#D8D4CB] bg-white/75'
                          : isKeyboardFocused
                            ? 'border-[#191919] bg-[#FDFBF6] ring-2 ring-[#191919] ring-offset-1 shadow-[0_3px_0_0_rgba(25,25,25,0.18)]'
                            : isCenter
                              ? 'border-[#191919]/45 bg-white shadow-[0_2px_0_0_rgba(25,25,25,0.11)] hover:border-[#191919] hover:bg-[#FDFBF6] active:translate-y-px'
                              : 'border-[#C9C4B9] bg-[#FDFCFA] hover:border-[#191919] hover:bg-[#FDFBF6]'
                    } ${hasVoted ? 'cursor-default' : 'cursor-pointer'}`}
                  >
                    <motion.div
                      initial={false}
                      animate={{
                        scaleX: hasVoted ? item.percent / 100 : 0,
                      }}
                      transition={{
                        duration: animationsPaused ? 0 : 0.36,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      style={{ transformOrigin: 'left center' }}
                      className={`pointer-events-none absolute inset-0 ${item.fillClass}`}
                    />

                    <span className="relative z-10 flex min-w-0 items-center gap-1.5 text-[#141414]">
                      {isSelected && (
                        <Check className="h-3.5 w-3.5 shrink-0 text-[#191919]" aria-hidden="true" />
                      )}
                      <span
                        className={`line-clamp-2 leading-tight ${
                          isSelected ? 'font-semibold text-[#111111]' : ''
                        }`}
                      >
                        {item.label}
                      </span>
                    </span>

                    {hasVoted && (
                      <span className="relative z-10 ml-2 shrink-0 text-[12px] font-semibold tabular-nums text-[#191919]">
                        %{item.percent}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </motion.div>
    </motion.article>
  );
}
