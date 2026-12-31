import { useEffect, useState } from 'react';
import { INTRO_LOGO_URL } from '../assets/logos';

interface IntroSplashProps {
  userName: string;
  onComplete: () => void;
}

export function IntroSplash({ userName, onComplete }: IntroSplashProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          window.clearInterval(interval);
          return 100;
        }
        return prev + 2;
      });
    }, 28);

    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (progress >= 100) {
      const doneTimer = window.setTimeout(() => {
        onComplete();
      }, 220);
      return () => window.clearTimeout(doneTimer);
    }
  }, [progress, onComplete]);

  return (
    <section
      aria-label="BDGWIN loading screen"
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center px-6 py-10 text-center"
      style={{
        background: 'radial-gradient(ellipse 70% 38% at 50% 44%, rgba(164, 9, 22, 0.28), transparent 70%)',
      }}
    >
      {/* Double-ringed circular emblem */}
      <div className="relative flex h-[104px] w-[104px] items-center justify-center rounded-full border-2 border-white/95 shadow-[0_0_50px_rgba(224,0,26,0.6)] outline outline-1 outline-[#de1921] outline-offset-8">
        <img
          src={INTRO_LOGO_URL}
          alt="BDGWIN Emblem"
          referrerPolicy="no-referrer"
          className="h-full w-full rounded-full object-cover"
        />
      </div>

      {/* Brand Wordmark */}
      <h1 className="font-display text-hero-gradient mt-6 text-[52px] leading-none font-black tracking-[0.06em] scale-x-105">
        BDGWIN
      </h1>
      <p className="mt-2 font-mono-tabular text-[10px] font-bold tracking-[0.38em] text-[#ad8788] uppercase">
        ELITE PREDICTIONS
      </p>

      {/* Gold hairline rule with center diamond */}
      <div className="relative my-6 flex w-48 items-center justify-center" aria-hidden="true">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-[#ffbb67] to-transparent opacity-70" />
        <span className="absolute h-2.5 w-2.5 rotate-45 rounded-[1px] bg-gradient-to-br from-[#ffdd99] to-[#ff7b00] shadow-[0_0_10px_#ff9d2e]" />
      </div>

      <p className="font-mono-tabular text-[9px] font-bold tracking-[0.34em] text-[#ad8788] uppercase">
        ELITE PREDICTION SUITE
      </p>

      {/* Greeting */}
      <div className="mt-6 flex items-baseline justify-center gap-2 text-xs text-[#b49292]">
        <span>Welcome,</span>
        <span className="text-crimson-gradient font-sans text-lg font-extrabold tracking-wide">
          {userName}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="mt-7 w-64">
        <div
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Loading prediction suite"
          className="h-1 w-full overflow-hidden rounded-full bg-[#43181a]"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#803337] via-[#ff949e] to-[#ff8300] transition-transform duration-75"
            style={{
              width: '100%',
              transform: `scaleX(${progress / 100})`,
              transformOrigin: 'left center',
            }}
          />
        </div>
        <div className="mt-2.5 flex items-center justify-between font-mono-tabular text-[9px] font-bold tracking-[0.22em] text-[#ad8788]">
          <span>LOADING</span>
          <span className="text-[#ff949e]">{progress}%</span>
        </div>
      </div>

      <button
        type="button"
        onClick={onComplete}
        className="mt-8 min-h-[44px] rounded-lg px-4 py-2 font-mono-tabular text-[11px] font-semibold tracking-widest text-[#b88e91] transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-[#ff3942]"
      >
        TAP TO ENTER →
      </button>
    </section>
  );
}
