import { Target, BarChart3, Trophy, BookOpen, ChevronRight } from 'lucide-react';
import { HEADER_LOGO_URL } from '../assets/logos';
import { PredictionMode, UtcPeriodInfo } from '../utils/prediction';
import { soundEngine } from '../utils/sound';

interface HomeDashboardProps {
  userName: string;
  correctToday: number;
  utcPeriod: UtcPeriodInfo;
  onSelectMode: (mode: PredictionMode) => void;
  onOpenTutorial: () => void;
  supportUrl: string;
}

function TelegramPlaneIcon({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg
      className={className}
      role="img"
      aria-label="Telegram"
      viewBox="0 0 32 32"
      fill="none"
    >
      <circle cx="16" cy="16" r="16" fill="#229ED9" />
      <path
        fill="#fff"
        d="M6.1 15.5 24 8.6c1.1-.4 1.7.2 1.5 1.5l-3 13.8c-.2 1-.9 1.3-1.8.7l-5.1-3.8-2.5 2.4c-.3.3-.5.5-1 .5l.4-5.2 9.4-8.5c.4-.4-.1-.6-.6-.3L9.7 17.2l-3.6-1.1c-.7-.2-.7-.4 0-.6Z"
      />
    </svg>
  );
}

export function HomeDashboard({
  userName,
  correctToday,
  utcPeriod,
  onSelectMode,
  onOpenTutorial,
  supportUrl,
}: HomeDashboardProps) {
  const handleModeClick = (mode: PredictionMode) => {
    soundEngine.play(mode === 'NUMBER' ? 'number' : 'size');
    onSelectMode(mode);
  };

  const countdown = `00:${String(utcPeriod.secondsRemaining).padStart(2, '0')}`;

  return (
    <section aria-label="BDGWIN Home Dashboard" className="relative z-10 flex flex-col">
      {/* Header Row */}
      <header className="flex items-center gap-2.5">
        <div className="h-[46px] w-[46px] shrink-0 overflow-hidden rounded-full shadow-[0_0_21px_rgba(237,0,23,0.48)]">
          <img
            src={HEADER_LOGO_URL}
            alt="BDGWIN Logo"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="font-display text-crimson-gradient truncate text-[20px] leading-tight font-black tracking-[0.08em]">
            BDGWIN
          </div>
          <div className="font-mono-tabular text-[8.5px] font-bold tracking-[0.2em] text-[#ad8788] uppercase">
            SURESHOT · PREMIUM
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full border border-[#155737] bg-[#081d12]/70 px-2.5 py-1 font-mono-tabular text-[9px] font-bold tracking-wider text-[#61efb4]">
            <span aria-hidden="true">●</span>
            <span>{correctToday}</span>
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-[#91101e] bg-[#2a070b]/80 px-2.5 py-1 font-mono-tabular text-[9px] font-bold tracking-wider text-[#ffa6ad] shadow-[0_0_16px_rgba(255,0,20,0.2)]">
            <span aria-hidden="true">✓</span>
            <span>ACTIVE</span>
          </span>
        </div>
      </header>

      {/* Greeting */}
      <div className="mt-5">
        <p className="font-mono-tabular text-[8.5px] font-bold tracking-[0.22em] text-[#ad8788] uppercase">
          WELCOME BACK
        </p>
        <h1 className="mt-1 text-[25px] leading-tight font-bold tracking-tight text-white">
          Hey, <span className="text-crimson-gradient">{userName}</span>
        </h1>
      </div>

      {/* Dual Scrolling Marquee Strip */}
      <div
        className="marquee-mask my-3.5 overflow-hidden border-y border-white/5 py-1.5 whitespace-nowrap"
        aria-hidden="true"
      >
        <div className="animate-marquee flex w-max font-sans text-[9px] font-bold tracking-[0.24em] text-[#fff5f3]/90 uppercase">
          <span>{'NUMBER 0–9 🔸 BIG / SMALL 🔸 AUTO UNLOCKED 🔸 '.repeat(4)}</span>
          <span>{'NUMBER 0–9 🔸 BIG / SMALL 🔸 AUTO UNLOCKED 🔸 '.repeat(4)}</span>
        </div>
        <div className="animate-marquee-reverse mt-0.5 flex w-max font-sans text-[9px] font-bold tracking-[0.24em] text-[#e42a3b] uppercase">
          <span>{'BDGWIN ◆ PREMIUM ◆ INSTANT ACCESS ◆ ELITE ◆ '.repeat(4)}</span>
          <span>{'BDGWIN ◆ PREMIUM ◆ INSTANT ACCESS ◆ ELITE ◆ '.repeat(4)}</span>
        </div>
      </div>

      {/* Main Info Card */}
      <div className="crimson-card rounded-2xl p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Trophy className="h-[18px] w-[18px] shrink-0 text-[#ff394b]" />
            <h2 className="text-[13px] font-bold text-white">Bdgwin Prediction Bot</h2>
          </div>
          <span className="font-mono-tabular text-[10px] font-bold tracking-wider text-[#ffa6ad]">
            UTC {countdown}
          </span>
        </div>
        <p className="mt-2 text-[11.5px] leading-relaxed text-[#ceb9b9]">
          Live UTC period <span className="font-mono-tabular font-bold text-white">{utcPeriod.suffix}</span> is synced automatically.
          <br />
          Choose Number or Big / Small below and click Get Result.
        </p>
        <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 font-mono-tabular text-[8.5px] font-bold tracking-[0.16em] text-[#61efb4] uppercase">
          <span>♢ &nbsp; AUTO UTC SYSTEM ACTIVE</span>
          <span>PERIOD #{utcPeriod.suffix}</span>
        </div>
      </div>

      {/* 3-Column Stats */}
      <div className="my-3 grid grid-cols-3 gap-2">
        <div className="rounded-xl border border-[#50111a] bg-gradient-to-br from-[#240709]/80 to-[#110606]/50 px-2 py-2.5 text-center">
          <div className="text-crimson-gradient font-mono-tabular text-xl font-black">0–9</div>
          <div className="mt-0.5 font-mono-tabular text-[7.5px] font-bold tracking-[0.16em] text-[#ad8788] uppercase">
            NUMBERS
          </div>
        </div>
        <div className="rounded-xl border border-[#50111a] bg-gradient-to-br from-[#240709]/80 to-[#110606]/50 px-2 py-2.5 text-center">
          <div className="text-crimson-gradient font-mono-tabular text-xl font-black">
            {correctToday}
          </div>
          <div className="mt-0.5 font-mono-tabular text-[7.5px] font-bold tracking-[0.16em] text-[#ad8788] uppercase">
            CORRECT TODAY
          </div>
        </div>
        <div className="rounded-xl border border-[#50111a] bg-gradient-to-br from-[#240709]/80 to-[#110606]/50 px-2 py-2.5 text-center">
          <div className="text-crimson-gradient font-mono-tabular text-xl font-black">2</div>
          <div className="mt-0.5 font-mono-tabular text-[7.5px] font-bold tracking-[0.16em] text-[#ad8788] uppercase">
            MODES
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-2.5">
        <button
          type="button"
          onClick={() => handleModeClick('NUMBER')}
          className="group flex min-h-[62px] w-full items-center gap-3 rounded-[15px] border border-[#4d1218] bg-gradient-to-r from-[#290809]/85 to-[#170909]/85 px-3.5 py-3 text-left transition-all duration-150 hover:border-[#af101d] hover:brightness-110 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-[#ff3942]"
        >
          <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[10px] border border-[#af101d] bg-gradient-to-br from-[#750710] to-[#270004] text-[#ffa3a8] shadow-[0_0_13px_rgba(255,0,21,0.22)]">
            <Target className="h-[19px] w-[19px]" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[12px] font-extrabold tracking-wide text-white">
              GET NUMBER SURESHOT
            </span>
            <span className="mt-0.5 block truncate text-[10px] text-[#b58f90]">
              Pinpoint single-digit predictions
            </span>
          </span>
          <ChevronRight className="h-5 w-5 shrink-0 text-[#cc323e] transition-transform group-hover:translate-x-0.5" />
        </button>

        <button
          type="button"
          onClick={() => handleModeClick('BIG_SMALL')}
          className="group flex min-h-[62px] w-full items-center gap-3 rounded-[15px] border border-[#4d1218] bg-gradient-to-r from-[#290809]/85 to-[#170909]/85 px-3.5 py-3 text-left transition-all duration-150 hover:border-[#af101d] hover:brightness-110 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-[#ff3942]"
        >
          <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[10px] border border-[#af101d] bg-gradient-to-br from-[#750710] to-[#270004] text-[#ffa3a8] shadow-[0_0_13px_rgba(255,0,21,0.22)]">
            <BarChart3 className="h-[19px] w-[19px]" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[12px] font-extrabold tracking-wide text-white">
              GET BIG / SMALL SURESHOT
            </span>
            <span className="mt-0.5 block truncate text-[10px] text-[#b58f90]">
              Best big-small outcome forecast
            </span>
          </span>
          <ChevronRight className="h-5 w-5 shrink-0 text-[#cc323e] transition-transform group-hover:translate-x-0.5" />
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.play('tap');
            onOpenTutorial();
          }}
          className="group flex min-h-[62px] w-full items-center gap-3 rounded-[15px] border border-[#4d1218] bg-gradient-to-r from-[#290809]/85 to-[#170909]/85 px-3.5 py-3 text-left transition-all duration-150 hover:border-[#af101d] hover:brightness-110 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-[#ff3942]"
        >
          <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[10px] border border-[#af101d] bg-gradient-to-br from-[#750710] to-[#270004] text-[#ffa3a8] shadow-[0_0_13px_rgba(255,0,21,0.22)]">
            <BookOpen className="h-[19px] w-[19px]" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[12px] font-extrabold tracking-wide text-white">
              HOW TO USE / TUTORIAL
            </span>
            <span className="mt-0.5 block truncate text-[10px] text-[#b58f90]">
              Quick period number prediction guide
            </span>
          </span>
          <ChevronRight className="h-5 w-5 shrink-0 text-[#cc323e] transition-transform group-hover:translate-x-0.5" />
        </button>

        <a
          href={supportUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => soundEngine.play('tap')}
          className="group flex min-h-[62px] w-full items-center gap-3 rounded-[15px] border border-[#4d1218] bg-gradient-to-r from-[#290809]/85 to-[#170909]/85 px-3.5 py-3 text-left transition-all duration-150 hover:border-[#af101d] hover:brightness-110 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-[#ff3942]"
        >
          <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-[10px] border border-[#af101d] bg-gradient-to-br from-[#750710] to-[#270004] shadow-[0_0_13px_rgba(255,0,21,0.22)]">
            <TelegramPlaneIcon className="h-6 w-6" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[12px] font-extrabold tracking-wide text-white">
              CONTACT SUPPORT
            </span>
            <span className="mt-0.5 block truncate text-[10px] text-[#b58f90]">
              Talk directly to admin
            </span>
          </span>
          <ChevronRight className="h-5 w-5 shrink-0 text-[#cc323e] transition-transform group-hover:translate-x-0.5" />
        </a>
      </div>

      {/* Clean Footer Status */}
      <p className="mt-6 text-center font-mono-tabular text-[9.5px] font-bold tracking-[0.18em] text-[#61efb4]/80 uppercase">
        ✓ &nbsp; INSTANT ACCESS ENABLED
      </p>
    </section>
  );
}
