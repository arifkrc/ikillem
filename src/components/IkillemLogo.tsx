import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

const SOFT_CRIMSON = '#B4433B';
const INK_DARK = '#191919';

interface IkillemLogoProps {
  animationsPaused?: boolean;
}

export function IkillemLogo({ animationsPaused = false }: IkillemLogoProps) {
  const [animCycle, setAnimCycle] = useState<number>(1);
  const [isAnimating, setIsAnimating] = useState<boolean>(!animationsPaused);
  const timerRef = useRef<number | null>(null);

  const triggerAnimation = () => {
    if (animationsPaused) return;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    setIsAnimating(true);
    setAnimCycle((c) => c + 1);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setIsAnimating(false);
    }, 2450);
  };

  useEffect(() => {
    if (animationsPaused) {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      setIsAnimating(false);
      return;
    }
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setIsAnimating(false);
    }, 2450);
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [animationsPaused]);

  if (animationsPaused) {
    return (
      <h1
        aria-label="ikillem"
        data-testid="ikillem-logo"
        className="inline-flex select-none items-baseline font-serif text-2xl font-medium tracking-tight text-[#191919] whitespace-nowrap shrink-0"
      >
        <span aria-hidden="true" className="inline-flex items-baseline">
          <span>iki</span>
          <span className="relative mx-[1.5px] inline-flex h-[26px] w-[18px] items-end justify-center align-baseline translate-y-[2.5px]">
            <svg width="9" height="26" viewBox="0 0 9 26" fill="none" className="shrink-0">
              <path
                d="M2.6 1.5V21.5H7.1"
                stroke={SOFT_CRIMSON}
                strokeWidth="2.85"
                strokeLinecap="square"
                strokeLinejoin="miter"
              />
            </svg>
            <svg width="9" height="26" viewBox="0 0 9 26" fill="none" className="ml-[0.5px] shrink-0">
              <path
                d="M4.6 1.5V21.5H8.8"
                stroke={SOFT_CRIMSON}
                strokeWidth="2.85"
                strokeLinecap="square"
                strokeLinejoin="miter"
              />
            </svg>
          </span>
          <span>em</span>
        </span>
      </h1>
    );
  }

  return (
    <h1
      aria-label="ikillem"
      onMouseEnter={() => {
        if (!isAnimating) {
          triggerAnimation();
        }
      }}
      data-testid="ikillem-logo"
      className="group inline-flex cursor-pointer select-none items-baseline font-serif text-2xl font-medium tracking-tight text-[#191919] whitespace-nowrap shrink-0"
    >
      <span aria-hidden="true" className="inline-flex items-baseline">
        <span>iki</span>

        {/* Center collision slot: Ls split outward far past i/m & spin, collide with opposing arrows, then unite pointing right together */}
        <span
          key={animCycle}
          className="relative mx-[1.5px] inline-flex h-[26px] w-[18px] items-end justify-center overflow-visible align-baseline translate-y-[2.5px]"
        >
          {/* Left bold tall "L" */}
          <motion.svg
            width="9"
            height="26"
            viewBox="0 0 9 26"
            fill="none"
            className="overflow-visible shrink-0 origin-center"
            initial={{ x: 0, rotate: 0, scaleY: 1, color: INK_DARK }}
            animate={{
              x: [0, -78, 1.5, -0.9, 0, 0],
              rotate: [0, -360, -360, -360, -360, -360],
              scaleY: [1, 1, 0.92, 1.07, 1, 1],
              color: [INK_DARK, INK_DARK, INK_DARK, '#8E362F', SOFT_CRIMSON, SOFT_CRIMSON],
            }}
            transition={{
              duration: 2.4,
              times: [0, 0.27, 0.44, 0.54, 0.72, 1],
              ease: ['easeOut', 'easeIn', 'easeOut', 'easeInOut', 'easeOut'],
            }}
          >
            {/* Tall, bold 90-degree vertical stem + crisp L base */}
            <path
              d="M2.6 1.5V21.5H7.1"
              stroke="currentColor"
              strokeWidth="2.85"
              strokeLinecap="square"
              strokeLinejoin="miter"
            />

            {/* Phase 1 approach arrow pointing RIGHT toward the incoming inverted ⅃ */}
            <motion.g
              initial={{ opacity: 0, x: -2 }}
              animate={{
                opacity: [0, 0, 1, 1, 0, 0],
                x: [-2, -1.2, 0.6, 1.0, 0, 0],
              }}
              transition={{
                duration: 2.4,
                times: [0, 0.24, 0.34, 0.48, 0.56, 1],
              }}
            >
              <path
                d="M4.8 21.5H11.4M8.7 18.8L11.6 21.5L8.7 24.2"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </motion.g>

            {/* Phase 2 unified decision arrow pointing RIGHT in the same direction as L */}
            <motion.g
              initial={{ opacity: 0, x: -2 }}
              animate={{
                opacity: [0, 0, 1, 1, 0],
                x: [-2, -2, 0.4, 0.4, -1.2],
              }}
              transition={{
                duration: 2.4,
                times: [0, 0.61, 0.67, 0.91, 0.99],
              }}
            >
              <path
                d="M4.5 21.5H9.4M7.3 19.3L9.6 21.5L7.3 23.7"
                stroke="currentColor"
                strokeWidth="2.0"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </motion.g>
          </motion.svg>

          {/* Right bold tall inverted "⅃" -> splits right & spins, charges in, settles into upright bold "L" */}
          <motion.svg
            width="9"
            height="26"
            viewBox="0 0 9 26"
            fill="none"
            className="ml-[0.5px] overflow-visible shrink-0 origin-center"
            initial={{ x: 0, rotate: 0, scaleY: 1, color: INK_DARK }}
            animate={{
              x: [0, 86, -1.5, 0.9, 0, 0],
              rotate: [0, 360, 360, 360, 360, 360],
              scaleY: [1, 1, 0.92, 1.07, 1, 1],
              color: [INK_DARK, INK_DARK, INK_DARK, '#8E362F', SOFT_CRIMSON, SOFT_CRIMSON],
            }}
            transition={{
              duration: 2.4,
              times: [0, 0.27, 0.44, 0.54, 0.72, 1],
              ease: ['easeOut', 'easeIn', 'easeOut', 'easeInOut', 'easeOut'],
            }}
          >
            {/* Tall bold vertical stem */}
            <path
              d="M4.6 1.5V21.5"
              stroke="currentColor"
              strokeWidth="2.85"
              strokeLinecap="square"
            />

            {/* Inverted ⅃ base while spinning out & charging -> smoothly becomes normal L base after impact */}
            <motion.path
              d="M4.6 21.5H0.4"
              stroke="currentColor"
              strokeWidth="2.85"
              strokeLinecap="square"
              initial={{ opacity: 1 }}
              animate={{
                opacity: [1, 1, 1, 0.45, 0, 0],
              }}
              transition={{
                duration: 2.4,
                times: [0, 0.27, 0.44, 0.55, 0.66, 1],
              }}
            />
            <motion.path
              d="M4.6 21.5H8.8"
              stroke="currentColor"
              strokeWidth="2.85"
              strokeLinecap="square"
              initial={{ opacity: 0 }}
              animate={{
                opacity: [0, 0, 0, 0.35, 1, 1],
              }}
              transition={{
                duration: 2.4,
                times: [0, 0.27, 0.47, 0.58, 0.68, 1],
              }}
            />

            {/* Phase 1 approach arrow pointing LEFT toward the incoming left L */}
            <motion.g
              initial={{ opacity: 0, x: 2 }}
              animate={{
                opacity: [0, 0, 1, 1, 0, 0],
                x: [2, 1.2, -0.6, -1.0, 0, 0],
              }}
              transition={{
                duration: 2.4,
                times: [0, 0.24, 0.34, 0.48, 0.56, 1],
              }}
            >
              <path
                d="M2.4 21.5H-4.2M-1.5 18.8L-4.4 21.5L-1.5 24.2"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </motion.g>

            {/* Phase 2 unified decision arrow after collision */}
            <motion.g
              initial={{ opacity: 0, x: -2 }}
              animate={{
                opacity: [0, 0, 1, 1, 0],
                x: [-2, -2, 1.4, 1.0, -1.0],
              }}
              transition={{
                duration: 2.4,
                times: [0, 0.55, 0.63, 0.91, 0.99],
              }}
            >
              <path
                d="M4.6 21.5H11.4M8.7 18.8L11.6 21.5L8.7 24.2"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </motion.g>
          </motion.svg>
        </span>

        <span>em</span>
      </span>
    </h1>
  );
}
