import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { ADVISOR_NAME_MAX_LENGTH, DEFAULT_ADVISOR_NAME, normalizeAdvisorName } from '../utils/dilemmaLogic';

interface WelcomeNameModalProps {
  isOpen: boolean;
  onConfirm: (name: string) => void;
}

export const WelcomeNameModal: React.FC<WelcomeNameModalProps> = ({ isOpen, onConfirm }) => {
  const [nameInput, setNameInput] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onConfirm(DEFAULT_ADVISOR_NAME);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onConfirm]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirm(normalizeAdvisorName(nameInput));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#191919]/30 px-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="welcome-advisor-title"
          data-testid="welcome-name-modal"
        >
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.985 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[390px] rounded-2xl border border-[#DED9CF] bg-[#FBF9F5] p-7 text-[#191919] shadow-[0_24px_60px_rgba(25,25,25,0.18)] sm:p-8"
          >
            <p className="text-[11px] font-medium tracking-[0.06em] text-[#6B675E]">
              ikillem · Danışma Ofisi
            </p>
            <h2
              id="welcome-advisor-title"
              className="mt-2 font-serif text-[28px] font-semibold leading-[1.16] tracking-[-0.02em] text-[#191919]"
            >
              Danışma masan hazır
            </h2>
            <p className="mt-2.5 text-[14px] leading-[1.5] text-[#57534E]">
              Adını yaz; masandaki isimliğe ve duvardaki belgelere işlensin. Dışarıdakiler yanıtladıkça sıraya gelecek.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="advisor-name-input"
                  className="block text-[11px] font-medium text-[#6B675E]"
                >
                  Danışman adı
                </label>
                <input
                  ref={inputRef}
                  id="advisor-name-input"
                  type="text"
                  value={nameInput}
                  maxLength={ADVISOR_NAME_MAX_LENGTH}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Örn: Arif, Deniz, Ece..."
                  autoComplete="off"
                  data-testid="welcome-name-input"
                  className="mt-1.5 w-full border-b border-[#CFC9BE] bg-transparent pb-2 text-[17px] font-medium text-[#191919] placeholder:text-[#A39E93] focus:border-[#3E745B] focus:outline-none"
                />
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#8C877D]">
                  <span>İstersen sol üstteki kalemden sonra değiştirebilirsin.</span>
                  <span className="tabular-nums">
                    {nameInput.length}/{ADVISOR_NAME_MAX_LENGTH}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  onClick={() => onConfirm(DEFAULT_ADVISOR_NAME)}
                  data-testid="welcome-name-skip"
                  className="order-2 rounded-full px-3 py-2 text-[13px] font-medium text-[#6B675E] transition-colors hover:bg-[#EFECE5] hover:text-[#191919] sm:order-1"
                >
                  Anonim devam et
                </button>
                <button
                  type="submit"
                  data-testid="welcome-name-submit"
                  className="order-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#191919] px-5 py-2.5 text-[13px] font-medium text-[#FBF9F5] transition-colors hover:bg-[#3E745B] sm:order-2"
                >
                  <span>Masaya geç</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
