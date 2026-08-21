import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Lock } from "lucide-react";
import { triggerVibration } from "../lib/utils";
import coolYellowAnonymous from "../assets/images/cool_yellow_anonymous_1786018183746.jpg";
import splashImage from "../assets/images/user_provided_splash.jpg";

interface LoginViewProps {
  passcode: string;
  setPasscode: React.Dispatch<React.SetStateAction<string>>;
  passcodeError: boolean;
  setPasscodeError: React.Dispatch<React.SetStateAction<boolean>>;
  jarvisBg: string;
}

// Ultra-smooth easing curve
const smoothEase: [number, number, number, number] = [0.16, 1, 0.3, 1];

// Staggered variants for keypad buttons
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.03,
      delayChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.9 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.5,
      ease: smoothEase,
    },
  },
};

export const LoginView: React.FC<LoginViewProps> = ({
  passcode,
  setPasscode,
  passcodeError,
  setPasscodeError,
  jarvisBg,
}) => {
  const [showKeypad, setShowKeypad] = useState(false);
  const [bgSrc, setBgSrc] = useState(coolYellowAnonymous || splashImage || jarvisBg);

  // Auto-reveal floating PIN keypad after image splash effect duration (1.8s)
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowKeypad(true);
    }, 1800);

    return () => clearTimeout(timer);
  }, []);

  // Listen to physical keyboard for PIN login
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (/^[0-9]$/.test(e.key)) {
        setShowKeypad(true);
        setPasscodeError(false);
        setPasscode((prev) => {
          if (prev.length < 6) return prev + e.key;
          return prev;
        });
      } else if (e.key === "Backspace") {
        setShowKeypad(true);
        setPasscodeError(false);
        setPasscode((prev) => prev.slice(0, -1));
      } else if (e.key === "Escape" || e.key === "Delete") {
        setShowKeypad(true);
        setPasscodeError(false);
        setPasscode("");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [setPasscode, setPasscodeError]);

  const handleKeypadPress = (key: string) => {
    triggerVibration(10);
    setPasscodeError(false);
    setPasscode((prev) => {
      if (prev.length < 6) return prev + key;
      return prev;
    });
  };

  const handleKeypadBackspace = () => {
    triggerVibration(12);
    setPasscodeError(false);
    setPasscode((prev) => prev.slice(0, -1));
  };

  return (
    <div 
      onClick={() => !showKeypad && setShowKeypad(true)}
      className="h-full h-[100dvh] w-full max-w-full bg-slate-950 flex flex-col items-center justify-between font-sans text-white overflow-hidden relative select-none cursor-pointer"
    >
      {/* --- FULL SCREEN FULL-BLEED BACKGROUND IMAGE WITH ZERO SIDE GAPS --- */}
      <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <motion.img
          src={bgSrc}
          alt="Splash Screen"
          referrerPolicy="no-referrer"
          onError={() => {
            if (bgSrc !== jarvisBg) {
              setBgSrc(jarvisBg);
            }
          }}
          initial={{ scale: 1.05, filter: "brightness(1.0)" }}
          animate={{ 
            scale: showKeypad ? 1.0 : 1.0,
            filter: showKeypad ? "brightness(0.82) contrast(1.05)" : "brightness(1.0)" 
          }}
          transition={{ duration: 1.2, ease: smoothEase }}
          className="w-full h-full object-cover object-center"
        />

        {/* Smooth Subtle Vignette Overlay */}
        <motion.div 
          animate={{ opacity: showKeypad ? 0.4 : 0.15 }}
          transition={{ duration: 1.2, ease: smoothEase }}
          className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-slate-950/45" 
        />
      </div>

      {/* Top Safe Area & Header Area */}
      <div className="relative z-10 w-full pt-[calc(1rem+env(safe-area-inset-top,0px))]" />

      {/* --- ULTRA SMOOTH FLOATING PIN KEYPAD --- */}
      <AnimatePresence mode="wait">
        {showKeypad && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: smoothEase }}
            className="w-full max-w-sm px-4 flex flex-col items-center relative z-20 my-auto"
            onClick={(e) => e.stopPropagation()}
          >
              {/* Header Text & Icon */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, ease: smoothEase }}
                className="mb-4 sm:mb-5 flex flex-col items-center gap-2.5"
              >
                <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-slate-900/65 border border-slate-400/30 backdrop-blur-md flex items-center justify-center shadow-2xl">
                  <Lock className="w-6 h-6 text-emerald-400 drop-shadow-[0_0_10px_rgba(52,211,153,0.6)]" />
                </div>
                <h2 className="text-xs sm:text-sm font-mono font-bold text-slate-100 tracking-[0.28em] uppercase drop-shadow-lg">
                  MASUKKAN PIN
                </h2>
              </motion.div>

              {/* PIN Dots Display */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ 
                  opacity: 1, 
                  scale: 1,
                  x: passcodeError ? [0, -8, 8, -8, 8, 0] : 0 
                }}
                transition={{ 
                  duration: passcodeError ? 0.4 : 0.6, 
                  delay: passcodeError ? 0 : 0.2, 
                  ease: smoothEase 
                }}
                className="flex justify-center gap-4 sm:gap-5 py-2 mb-2 w-full"
              >
                {[0, 1, 2, 3, 4, 5].map((index) => {
                  const isFilled = passcode.length > index;
                  return (
                    <div
                      key={index}
                      className={`w-4 h-4 rounded-full border transition-all duration-300 ${
                        passcodeError
                          ? "border-rose-400 bg-rose-500 shadow-[0_0_14px_rgba(244,63,94,0.9)] scale-110"
                          : isFilled 
                            ? "border-emerald-400 bg-emerald-400 scale-110 shadow-[0_0_16px_rgba(52,211,153,0.9)]" 
                            : "border-slate-300/40 bg-slate-950/40 backdrop-blur-md"
                      }`}
                    />
                  );
                })}
              </motion.div>

              {/* Error Message */}
              <div className="h-6 flex items-center justify-center mb-3 sm:mb-4">
                <AnimatePresence mode="wait">
                  {passcodeError && (
                    <motion.p 
                      initial={{ opacity: 0, y: -4, scale: 0.95 }} 
                      animate={{ opacity: 1, y: 0, scale: 1 }} 
                      exit={{ opacity: 0, y: -4, scale: 0.95 }}
                      transition={{ duration: 0.25 }}
                      className="text-[11px] sm:text-xs font-bold text-rose-300 text-center uppercase tracking-wider bg-rose-950/85 px-4 py-1 rounded-full border border-rose-500/50 shadow-lg backdrop-blur-md"
                    >
                      PIN Salah! Silakan coba lagi
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              {/* STAGGERED FLOATING NUMERIC BUTTONS (ENLARGED & HARMONIOUS) */}
              <motion.div 
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-3 gap-y-4 sm:gap-y-5 gap-x-6 sm:gap-x-7 justify-items-center w-full max-w-[290px] sm:max-w-[310px] mx-auto"
              >
                {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
                  <motion.button
                    key={num}
                    variants={itemVariants}
                    whileTap={{ scale: 0.9 }}
                    type="button"
                    onClick={() => handleKeypadPress(num)}
                    className="w-[72px] h-[72px] sm:w-[78px] sm:h-[78px] rounded-full bg-slate-950/50 hover:bg-slate-900/80 active:bg-slate-800/95 text-white font-medium text-2xl sm:text-3xl flex items-center justify-center transition-all cursor-pointer shadow-2xl border border-slate-400/30 select-none outline-none backdrop-blur-md active:border-emerald-400/60"
                  >
                    {num}
                  </motion.button>
                ))}
                
                {/* Row 4: Empty space, "0", Backspace */}
                <div className="w-[72px] h-[72px] sm:w-[78px] sm:h-[78px]" />
                <motion.button
                  variants={itemVariants}
                  whileTap={{ scale: 0.9 }}
                  type="button"
                  onClick={() => handleKeypadPress("0")}
                  className="w-[72px] h-[72px] sm:w-[78px] sm:h-[78px] rounded-full bg-slate-950/50 hover:bg-slate-900/80 active:bg-slate-800/95 text-white font-medium text-2xl sm:text-3xl flex items-center justify-center transition-all cursor-pointer shadow-2xl border border-slate-400/30 select-none outline-none backdrop-blur-md active:border-emerald-400/60"
                >
                  0
                </motion.button>
                <motion.button
                  variants={itemVariants}
                  whileTap={{ scale: 0.88 }}
                  type="button"
                  onClick={handleKeypadBackspace}
                  className="w-[72px] h-[72px] sm:w-[78px] sm:h-[78px] rounded-full bg-slate-950/35 hover:bg-slate-900/65 active:bg-slate-800/85 text-slate-200 hover:text-white flex items-center justify-center transition-all cursor-pointer shadow-xl border border-slate-500/25 select-none outline-none backdrop-blur-md active:border-rose-400/60"
                  aria-label="Backspace"
                >
                  <svg width="28" height="22" viewBox="0 0 28 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 18L2 10L9 2H25C26.1 2 27 2.9 27 4V16C27 17.1 26.1 18 25 18H9Z" />
                    <path d="M14 7L20 13M20 7L14 13" />
                  </svg>
                </motion.button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      {/* Clean Bottom Footer */}
      <div className="relative z-10 w-full text-center pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]">
        <p className="text-[10px] text-slate-400 font-mono tracking-wider opacity-80">
          © GF-V104 Secure System
        </p>
      </div>
    </div>
  );
};
