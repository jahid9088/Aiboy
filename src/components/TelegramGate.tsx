import { ArrowUpRight, Lock, ShieldAlert } from 'lucide-react';
import { HEADER_LOGO_URL } from '../assets/logos';
import { buildTelegramBotUrl, sanitizeBotUsername } from '../utils/telegram';

interface TelegramGateProps {
  botUsername: string | null;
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

export function TelegramGate({ botUsername, supportUrl }: TelegramGateProps) {
  const cleanBot = sanitizeBotUsername(botUsername);
  const botLaunchUrl = buildTelegramBotUrl(cleanBot);

  return (
    <main
      aria-label="Open with Telegram Bot"
      className="relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-[440px] flex-col items-center justify-center px-4 py-8"
    >
      <section className="crimson-card w-full rounded-3xl p-6 text-center shadow-[0_24px_80px_rgba(0,0,0,0.85)]">
        {/* Emblem */}
        <div className="mx-auto flex h-[84px] w-[84px] items-center justify-center rounded-full border-2 border-white/90 outline-1 outline-offset-[6px] outline-[#de1921] shadow-[0_0_40px_rgba(224,0,26,0.45)]">
          <img
            src={HEADER_LOGO_URL}
            alt="BDGWIN Logo"
            referrerPolicy="no-referrer"
            className="h-full w-full rounded-full object-cover"
          />
        </div>

        <h1 className="font-display text-crimson-gradient mt-5 text-[28px] leading-none font-black tracking-[0.1em]">
          BDGWIN
        </h1>
        <p className="font-mono-tabular mt-1.5 text-[9px] font-bold tracking-[0.28em] text-[#ad8788] uppercase">
          TELEGRAM MINI APP ONLY
        </p>

        {/* Status Pill */}
        <div className="mt-4 flex justify-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#91101e] bg-[#2a070b]/85 px-3 py-1 font-mono-tabular text-[9.5px] font-bold tracking-[0.16em] text-[#ffa6ad] uppercase shadow-[0_0_16px_rgba(255,0,20,0.2)]">
            <Lock className="h-3 w-3 text-[#ff394b]" />
            <span>BROWSER ACCESS BLOCKED</span>
          </span>
        </div>

        {/* Message Box */}
        <div className="mt-5 rounded-2xl border border-[#4d1218] bg-[#120405]/80 p-4 text-left">
          <div className="flex items-center gap-2 text-[#ff9c9e]">
            <ShieldAlert className="h-4 w-4 shrink-0 text-[#ff394b]" />
            <h2 className="text-[14px] font-extrabold text-white">Open with Telegram Bot</h2>
          </div>

          <p className="mt-2 text-[12px] leading-relaxed text-[#ceb9b9]">
            Yeh panel sirf connected <strong className="text-white">Telegram Bot</strong> ke andar Mini App ke roop mein open hota hai. Chrome ya direct website par yeh open nahi hoga.
          </p>

          {cleanBot ? (
            <div className="mt-3 flex items-center justify-between rounded-xl border border-[#1a5637] bg-[#081d12]/70 px-3 py-2 font-mono-tabular text-[11px]">
              <span className="text-[#9cc5b0]">CONNECTED BOT</span>
              <span className="font-bold text-[#61efb4]">@{cleanBot}</span>
            </div>
          ) : (
            <div className="mt-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 font-mono-tabular text-[10.5px] text-[#ad8788]">
              Open your connected Telegram Bot &rarr; Tap <span className="text-white">Open App</span>
            </div>
          )}
        </div>

        {/* Primary CTA */}
        <a
          href={botLaunchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-b from-[#ff4451] via-[#f90018] to-[#ae0009] px-4 py-3 text-[13px] font-black tracking-[0.1em] text-white uppercase shadow-[inset_0_1px_1px_rgba(255,163,163,0.7),0_8px_24px_rgba(250,0,23,0.45)] transition-all duration-150 hover:brightness-110 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-white"
        >
          <TelegramPlaneIcon className="h-5 w-5 shrink-0" />
          <span>OPEN WITH TELEGRAM BOT</span>
          <ArrowUpRight className="h-4 w-4 shrink-0" />
        </a>

        <div className="mt-4 flex items-center justify-center gap-3 font-mono-tabular text-[10px]">
          <a
            href={supportUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#ad8788] underline decoration-white/20 underline-offset-4 transition-colors hover:text-white"
          >
            Contact Support
          </a>
        </div>
      </section>
    </main>
  );
}
