import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  Check,
  Target,
  BarChart3,
  Delete,
  Volume2,
  VolumeX,
  RotateCw,
  Clock,
  Sparkles,
} from 'lucide-react';
import {
  PredictionEntry,
  PredictionMode,
  UtcPeriodInfo,
  incrementPeriodSuffix,
  predictForPeriod,
} from '../utils/prediction';
import { soundEngine } from '../utils/sound';
import { NumberBall } from './NumberBall';

interface PredictionPanelProps {
  userName: string;
  mode: PredictionMode;
  periodInput: string;
  utcPeriod: UtcPeriodInfo;
  autoSync: boolean;
  revealedPeriodId: string | null;
  history: PredictionEntry[];
  correctToday: number;
  onModeChange: (mode: PredictionMode) => void;
  onPeriodInputChange: (next: string, keepAutoSync?: boolean) => void;
  onEnableAutoSync: () => void;
  onGetResult: (suffix: string, mode: PredictionMode) => void;
  onBack: () => void;
}

const KEYPAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✓'] as const;

export function PredictionPanel({
  userName,
  mode,
  periodInput,
  utcPeriod,
  autoSync,
  revealedPeriodId,
  history,
  correctToday,
  onModeChange,
  onPeriodInputChange,
  onEnableAutoSync,
  onGetResult,
  onBack,
}: PredictionPanelProps) {
  const [muted, setMuted] = useState(soundEngine.isMuted());
  const [hint, setHint] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [scanDigit, setScanDigit] = useState(0);
  const [revealBurstKey, setRevealBurstKey] = useState(0);

  const scanTimerRef = useRef<number | null>(null);
  const lockTimerRef = useRef<number | null>(null);

  const clearAnimationTimers = useCallback(() => {
    if (scanTimerRef.current !== null) {
      window.clearInterval(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    if (lockTimerRef.current !== null) {
      window.clearTimeout(lockTimerRef.current);
      lockTimerRef.current = null;
    }
    setIsAnalyzing(false);
  }, []);

  useEffect(() => {
    return () => clearAnimationTimers();
  }, [clearAnimationTimers]);

  // Cancel active scan if periodInput changes externally (e.g. UTC rollover)
  useEffect(() => {
    clearAnimationTimers();
  }, [periodInput, clearAnimationTimers]);

  const isComplete = periodInput.length === 3;
  const activePrediction = isComplete ? predictForPeriod(periodInput) : null;
  const isRevealed = Boolean(activePrediction && revealedPeriodId === activePrediction.periodId);
  const lastSix = history.slice(0, 6);
  const countdown = `00:${String(utcPeriod.secondsRemaining).padStart(2, '0')}`;

  const toggleSound = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    soundEngine.setMuted(nextMuted);
    if (!nextMuted) soundEngine.play('tap');
  };

  const handleDigit = (d: string) => {
    clearAnimationTimers();
    soundEngine.play('tap');
    setHint(null);
    if (periodInput.length >= 3) {
      onPeriodInputChange(d, false);
    } else {
      onPeriodInputChange(periodInput + d, false);
    }
  };

  const handleBackspace = () => {
    clearAnimationTimers();
    soundEngine.play('back');
    setHint(null);
    if (periodInput.length > 0) {
      onPeriodInputChange(periodInput.slice(0, -1), false);
    }
  };

  const handleTriggerResult = () => {
    if (isAnalyzing) return;
    if (periodInput.length < 3) {
      soundEngine.play('back');
      setHint('Enter all 3 digits of the period number');
      return;
    }

    setHint(null);
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      soundEngine.play('ok');
      setRevealBurstKey((k) => k + 1);
      onGetResult(periodInput, mode);
      return;
    }

    const targetSuffix = periodInput;
    const targetMode = mode;
    setIsAnalyzing(true);
    soundEngine.play('tap');

    let step = 0;
    scanTimerRef.current = window.setInterval(() => {
      step += 1;
      setScanDigit((prev) => (prev + 3 + (step % 2)) % 10);
      if (step % 3 === 0) soundEngine.play('tap');
    }, 65);

    lockTimerRef.current = window.setTimeout(() => {
      clearAnimationTimers();
      soundEngine.play('ok');
      setRevealBurstKey((k) => k + 1);
      onGetResult(targetSuffix, targetMode);
    }, 640);
  };

  const handleNextPeriod = () => {
    clearAnimationTimers();
    soundEngine.play('tap');
    setHint(null);
    const base = periodInput.length === 3 ? periodInput : utcPeriod.suffix;
    const nextSuffix = incrementPeriodSuffix(base);
    onPeriodInputChange(nextSuffix, false);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleTriggerResult();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const displayDigits = [0, 1, 2].map((i) => periodInput[i] ?? '·').join(' ');

  return (
    <section aria-label="BDGWIN Prediction Panel" className="relative z-10 flex flex-col">
      {/* Top Bar */}
      <div className="grid grid-cols-3 items-center">
        <button
          type="button"
          onClick={() => {
            soundEngine.play('back');
            onBack();
          }}
          aria-label="Back to Home"
          className="flex h-[38px] w-[38px] items-center justify-center rounded-[10px] border border-white/10 bg-[#080303]/80 text-white transition-colors hover:border-[#af101d] hover:bg-[#240709] focus-visible:outline-2 focus-visible:outline-[#ff3942]"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div className="flex justify-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#91101e] bg-[#1e0508]/90 px-3.5 py-1.5 font-mono-tabular text-[9px] font-bold tracking-[0.14em] text-[#ffa6ad] shadow-[0_0_18px_rgba(255,0,20,0.22)]">
            <span className="text-[#ff394b]" aria-hidden="true">
              ●
            </span>
            <span>VERIFIED</span>
          </span>
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={toggleSound}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            className="flex h-[38px] w-[38px] items-center justify-center rounded-[10px] border border-white/10 bg-[#080303]/80 text-[#ceb9b9] transition-colors hover:border-[#af101d] hover:text-white focus-visible:outline-2 focus-visible:outline-[#ff3942]"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Dual Scrolling Marquee Strip */}
      <div
        className="marquee-mask my-2 overflow-hidden border-y border-white/5 py-1 whitespace-nowrap"
        aria-hidden="true"
      >
        <div className="animate-marquee flex w-max font-sans text-[8.5px] font-bold tracking-[0.22em] text-[#fff5f3]/90 uppercase">
          <span>{`${correctToday} CORRECT TODAY ♦ LIVE NOW ♦ 24/7 ACTIVE ♦ `.repeat(4)}</span>
          <span>{`${correctToday} CORRECT TODAY ♦ LIVE NOW ♦ 24/7 ACTIVE ♦ `.repeat(4)}</span>
        </div>
        <div className="animate-marquee-reverse mt-0.5 flex w-max font-sans text-[8.5px] font-bold tracking-[0.22em] text-[#e42a3b] uppercase">
          <span>{'ELITE ♦ TRUSTED ♦ SURESHOT ♦ PREMIUM ♦ '.repeat(4)}</span>
          <span>{'ELITE ♦ TRUSTED ♦ SURESHOT ♦ PREMIUM ♦ '.repeat(4)}</span>
        </div>
      </div>

      {/* Verified Welcome Card */}
      <div className="crimson-card flex items-center gap-3 rounded-2xl px-3.5 py-2">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] border border-[#af101d] bg-gradient-to-br from-[#750710] to-[#270004] text-[#ffa3a8] shadow-[0_0_13px_rgba(255,0,21,0.2)]">
          <Check className="h-4 w-4" strokeWidth={2.5} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[12px] font-bold text-white">
            Welcome {userName} ✓
          </div>
          <div className="font-mono-tabular text-[9px] text-[#b58f90]">
            Auto-Verified · UTC Timer Synced
          </div>
        </div>
        <span className="shrink-0 rounded-full border border-[#91101e] bg-[#1a0507] px-2.5 py-1 font-mono-tabular text-[8.5px] font-bold tracking-wider text-[#ffa6ad] uppercase">
          {mode === 'NUMBER' ? 'NUMBER' : 'BIG / SMALL'}
        </span>
      </div>

      {/* Mode Switcher Segmented Control */}
      <div
        role="tablist"
        aria-label="Prediction Mode"
        className="mt-2 grid grid-cols-2 gap-1 rounded-[14px] border border-[#4d1218] bg-[#120405] p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'NUMBER'}
          onClick={() => {
            soundEngine.play('number');
            onModeChange('NUMBER');
          }}
          className={`flex min-h-[40px] items-center justify-center gap-2 rounded-[10px] px-3 py-1.5 text-xs font-bold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[#ff3942] ${
            mode === 'NUMBER'
              ? 'bg-gradient-to-b from-[#ff424d] via-[#fa0017] to-[#b4000a] text-white shadow-[0_4px_16px_rgba(250,0,23,0.4)]'
              : 'text-[#9e7d7f] hover:text-white'
          }`}
        >
          <Target className="h-4 w-4" />
          <span>Number</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={mode === 'BIG_SMALL'}
          onClick={() => {
            soundEngine.play('size');
            onModeChange('BIG_SMALL');
          }}
          className={`flex min-h-[40px] items-center justify-center gap-2 rounded-[10px] px-3 py-1.5 text-xs font-bold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-[#ff3942] ${
            mode === 'BIG_SMALL'
              ? 'bg-gradient-to-b from-[#ff424d] via-[#fa0017] to-[#b4000a] text-white shadow-[0_4px_16px_rgba(250,0,23,0.4)]'
              : 'text-[#9e7d7f] hover:text-white'
          }`}
        >
          <BarChart3 className="h-4 w-4" />
          <span>Big / Small</span>
        </button>
      </div>

      {/* Period Number & Automatic UTC Timer Row */}
      <div className="mt-2">
        <div className="mb-1 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-mono-tabular text-[8.5px] font-bold tracking-[0.2em] text-[#ad8788] uppercase">
              PERIOD NUMBER
            </span>
            <span
              data-testid="utc-countdown"
              className="inline-flex items-center gap-1 font-mono-tabular text-[9.5px] font-bold text-[#ff949a]"
            >
              <Clock className="h-3 w-3" />
              <span>UTC {countdown}</span>
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                soundEngine.play('tap');
                setHint(null);
                onEnableAutoSync();
              }}
              aria-pressed={autoSync}
              className={`inline-flex min-h-[26px] items-center gap-1 rounded-md border px-2 py-0.5 font-mono-tabular text-[9px] font-bold tracking-wider transition-colors ${
                autoSync
                  ? 'border-[#155737] bg-[#082214] text-[#61efb4]'
                  : 'border-[#50111a] bg-[#1b0507] text-[#ffa6ad] hover:border-[#af101d] hover:text-white'
              }`}
            >
              <span>{autoSync ? '● AUTO UTC' : 'SYNC UTC'}</span>
            </button>

            <button
              type="button"
              onClick={handleNextPeriod}
              className="inline-flex min-h-[26px] items-center gap-1 rounded-md border border-[#50111a] bg-[#1b0507] px-2 py-0.5 font-mono-tabular text-[9px] font-bold tracking-wider text-[#ff949a] transition-colors hover:border-[#af101d] hover:text-white"
            >
              <RotateCw className="h-2.5 w-2.5" />
              <span>NEXT +1</span>
            </button>
          </div>
        </div>

        <div
          data-testid="period-display"
          className="flex items-center justify-between rounded-xl border border-[#731620] bg-[#080303]/90 px-4 py-2 shadow-[inset_0_0_20px_rgba(180,0,10,0.12)]"
        >
          <span className="font-mono-tabular text-[18px] font-extrabold tracking-[0.3em] text-white">
            {displayDigits}
          </span>
          <span className="font-mono-tabular text-[11px] font-bold text-[#ad8788]">
            {periodInput.length}/3
          </span>
        </div>
        {hint && (
          <p role="alert" className="mt-1 font-mono-tabular text-[10px] text-[#ff8f96]">
            {hint}
          </p>
        )}
      </div>

      {/* Main Sureshot Prediction Card */}
      <div
        data-testid="prediction-card"
        className="crimson-card mt-2 flex flex-col items-center justify-between rounded-2xl px-4 py-3 text-center"
      >
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[#78151b] bg-[#1c0406]/90 px-3 py-1 font-mono-tabular text-[9px] font-bold tracking-[0.14em] text-[#ffa6ad]">
          <span>SURESHOT</span>
          <span aria-hidden="true">•</span>
          <span>
            PERIOD {activePrediction ? activePrediction.periodId : '·················'}
          </span>
        </div>

        <div className="my-2.5 flex min-h-[122px] w-full items-center justify-center">
          {isAnalyzing && activePrediction ? (
            <div
              data-testid="analyzing-animation"
              className="flex flex-col items-center justify-center gap-2.5"
            >
              <div className="relative flex h-24 w-24 items-center justify-center">
                {/* Outer spinning crimson ring */}
                <span
                  aria-hidden="true"
                  className="animate-orbit absolute inset-0 rounded-full border-2 border-transparent border-t-[#ff3346] border-r-[#ff8300]/80 shadow-[0_0_24px_rgba(255,34,54,0.35)]"
                />
                {/* Inner counter-rotating ring */}
                <span
                  aria-hidden="true"
                  className="animate-orbit-reverse absolute inset-2 rounded-full border-2 border-transparent border-b-[#ff949e] border-l-[#fa0017]"
                />
                {mode === 'NUMBER' ? (
                  <NumberBall digit={scanDigit} size="md" className="opacity-90" />
                ) : (
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-full border font-display text-sm font-black tracking-wider text-white ${
                      scanDigit % 2 === 0
                        ? 'border-[#ff5a65] bg-[#6b0812]'
                        : 'border-[#2bd989] bg-[#0a4a2e]'
                    }`}
                  >
                    {scanDigit % 2 === 0 ? 'BIG' : 'SML'}
                  </div>
                )}
              </div>
              <div className="font-mono-tabular text-[10px] font-bold tracking-[0.2em] text-[#ffa6ad] uppercase">
                LOCKING PERIOD #{activePrediction.suffix}...
              </div>
            </div>
          ) : activePrediction && isRevealed ? (
            mode === 'NUMBER' ? (
              <div
                key={`num-${activePrediction.periodId}-${revealBurstKey}`}
                className="relative flex flex-col items-center gap-1.5"
              >
                <div className="relative flex items-center justify-center">
                  <span
                    aria-hidden="true"
                    className="animate-shockwave pointer-events-none absolute h-20 w-20 rounded-full border-2 border-[#ff424d]/80 shadow-[0_0_26px_rgba(255,51,70,0.6)]"
                  />
                  <div className="animate-ball-pop">
                    <NumberBall digit={activePrediction.digit} size="lg" />
                  </div>
                </div>
                <div className="animate-fade-up font-mono-tabular text-[10px] font-bold tracking-[0.16em] text-[#ceb9b9]">
                  {activePrediction.size} · {activePrediction.color}
                  {activePrediction.hasViolet ? ' + VIOLET' : ''} · {activePrediction.confidence}%
                </div>
              </div>
            ) : (
              <div
                key={`size-${activePrediction.periodId}-${revealBurstKey}`}
                className="relative flex flex-col items-center gap-2"
              >
                <div className="relative flex items-center justify-center">
                  <span
                    aria-hidden="true"
                    className={`animate-shockwave pointer-events-none absolute h-20 w-36 rounded-2xl border-2 ${
                      activePrediction.size === 'BIG'
                        ? 'border-[#ff5a65]/80'
                        : 'border-[#2bd989]/80'
                    }`}
                  />
                  <div
                    className={`animate-ball-pop flex h-[80px] min-w-[176px] flex-col items-center justify-center rounded-2xl border px-6 shadow-[0_0_32px_rgba(255,34,54,0.28)] ${
                      activePrediction.size === 'BIG'
                        ? 'border-[#ff5a65] bg-gradient-to-b from-[#7a0914] via-[#450309] to-[#1a0204]'
                        : 'border-[#2bd989] bg-gradient-to-b from-[#0c5c39] via-[#073621] to-[#041b10] shadow-[0_0_32px_rgba(43,217,137,0.24)]'
                    }`}
                  >
                    <span className="font-display text-[30px] leading-none font-black tracking-[0.14em] text-white">
                      {activePrediction.size}
                    </span>
                    <span className="mt-1 font-mono-tabular text-[10px] font-bold tracking-[0.2em] text-white/80">
                      {activePrediction.size === 'BIG' ? 'RANGE 5 – 9' : 'RANGE 0 – 4'}
                    </span>
                  </div>
                </div>
                <div className="animate-fade-up flex items-center gap-2 font-mono-tabular text-[10px] font-bold tracking-[0.14em] text-[#ceb9b9]">
                  <NumberBall digit={activePrediction.digit} size="xs" />
                  <span>
                    SUGGESTED {activePrediction.digit} · {activePrediction.confidence}% CONFIDENCE
                  </span>
                </div>
              </div>
            )
          ) : activePrediction ? (
            <div className="flex flex-col items-center gap-2.5 py-1">
              <p className="font-mono-tabular text-[10px] font-bold tracking-[0.16em] text-[#ceb9b9] uppercase">
                {autoSync ? 'AUTO PERIOD READY' : 'PERIOD READY'} · #{activePrediction.suffix}
              </p>
              <button
                type="button"
                onClick={handleTriggerResult}
                disabled={isAnalyzing}
                className="inline-flex min-h-[46px] min-w-[200px] items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#ff4451] via-[#f90018] to-[#ae0009] px-6 py-2.5 text-xs font-extrabold tracking-[0.16em] text-white uppercase shadow-[inset_0_1px_1px_#ffa3a3,0_6px_22px_rgba(250,0,23,0.45)] transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-white"
              >
                <Sparkles className="h-4 w-4" />
                <span>GET RESULT</span>
              </button>
              <p className="font-mono-tabular text-[9.5px] text-[#ad8788]">
                Click GET RESULT to reveal {mode === 'NUMBER' ? 'Number' : 'Big / Small'}
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 py-2">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-dashed border-[#83202b] bg-[#1a0507] font-mono-tabular text-base font-bold text-[#ff949a]">
                {periodInput.length}/3
              </div>
              <p className="font-mono-tabular text-[10px] tracking-wider text-[#ad8788]">
                ENTER 3-DIGIT PERIOD OR TAP SYNC UTC
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 font-mono-tabular text-[9.5px] font-medium text-[#b58f90]">
          <span
            className={isAnalyzing ? 'text-[#ffbb67]' : isRevealed ? 'text-[#ff394b]' : 'text-[#61efb4]'}
            aria-hidden="true"
          >
            ●
          </span>
          <span>
            {isAnalyzing
              ? 'Scanning pattern & calculating sureshot...'
              : isRevealed
                ? 'Locked prediction · play with confidence'
                : `Auto UTC timer running · next period in ${countdown}`}
          </span>
        </div>
      </div>

      {/* Pattern • Last 6 Strip */}
      <div
        data-testid="pattern-last-6"
        className="mt-2 flex items-center justify-between gap-2 rounded-xl border border-[#4d1218] bg-[#120405]/90 px-3 py-2"
      >
        <div className="flex shrink-0 items-center gap-1.5 font-mono-tabular text-[8.5px] font-bold tracking-[0.14em] text-[#ad8788] uppercase">
          <BarChart3 className="h-3.5 w-3.5 text-[#ff394b]" />
          <span>PATTERN · LAST 6</span>
        </div>

        <div className="flex items-center gap-1.5">
          {lastSix.map((item) =>
            mode === 'NUMBER' ? (
              <button
                key={item.periodId}
                type="button"
                title={`Period ${item.suffix}: ${item.digit} (${item.size})`}
                aria-label={`Period ${item.suffix} number ${item.digit}`}
                onClick={() => {
                  soundEngine.play('tap');
                  onPeriodInputChange(item.suffix, false);
                  onGetResult(item.suffix, mode);
                }}
                className="rounded-full transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-[#ff3942]"
              >
                <NumberBall digit={item.digit} size="xs" />
              </button>
            ) : (
              <button
                key={item.periodId}
                type="button"
                title={`Period ${item.suffix}: ${item.size} (${item.digit})`}
                aria-label={`Period ${item.suffix} ${item.size}`}
                onClick={() => {
                  soundEngine.play('tap');
                  onPeriodInputChange(item.suffix, false);
                  onGetResult(item.suffix, mode);
                }}
                className={`flex h-7 w-7 items-center justify-center rounded-full border font-mono-tabular text-[11px] font-extrabold transition-transform hover:scale-110 focus-visible:outline-2 focus-visible:outline-[#ff3942] ${
                  item.size === 'BIG'
                    ? 'border-[#ff5a65] bg-[#6b0812] text-white'
                    : 'border-[#2bd989] bg-[#0a4a2e] text-[#9ff7cb]'
                }`}
              >
                {item.size === 'BIG' ? 'B' : 'S'}
              </button>
            )
          )}
        </div>
      </div>

      {/* 3x4 Numeric Keypad */}
      <div className="mt-2 grid grid-cols-3 gap-1.5" role="group" aria-label="Period keypad">
        {KEYPAD_KEYS.map((key) => {
          if (key === '⌫') {
            return (
              <button
                key={key}
                type="button"
                onClick={handleBackspace}
                aria-label="Delete digit"
                className="flex h-[44px] items-center justify-center rounded-xl border border-[#83121d] bg-[#300306] text-[#ff515b] transition-all hover:brightness-125 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-[#ff3942]"
              >
                <Delete className="h-5 w-5" />
              </button>
            );
          }

          if (key === '✓') {
            return (
              <button
                key={key}
                type="button"
                onClick={handleTriggerResult}
                aria-label="Confirm period"
                className="flex h-[44px] items-center justify-center rounded-xl bg-gradient-to-b from-[#ff4451] via-[#f90018] to-[#ae0009] text-lg font-extrabold text-white shadow-[inset_0_1px_1px_#ffa3a3,0_6px_18px_rgba(250,0,23,0.4)] transition-all hover:brightness-110 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-white"
              >
                <Check className="h-5 w-5" strokeWidth={3} />
              </button>
            );
          }

          return (
            <button
              key={key}
              type="button"
              onClick={() => handleDigit(key)}
              aria-label={`Digit ${key}`}
              className="flex h-[44px] items-center justify-center rounded-xl border border-white/10 bg-white/[0.045] font-mono-tabular text-[17px] font-extrabold text-white transition-all hover:border-[#af101d]/70 hover:bg-white/[0.09] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-[#ff3942]"
            >
              {key}
            </button>
          );
        })}
      </div>
    </section>
  );
}
