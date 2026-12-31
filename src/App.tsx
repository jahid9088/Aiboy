import { useCallback, useEffect, useState } from 'react';
import { Trash2, Sparkles, ArrowUpRight } from 'lucide-react';
import { EmberBackdrop } from './components/EmberBackdrop';
import { IntroSplash } from './components/IntroSplash';
import { HomeDashboard } from './components/HomeDashboard';
import { PredictionPanel } from './components/PredictionPanel';
import { TutorialDialog } from './components/TutorialDialog';
import { TelegramGate } from './components/TelegramGate';
import { NumberBall } from './components/NumberBall';
import {
  PredictionEntry,
  PredictionMode,
  UtcPeriodInfo,
  appendPeriodHistory,
  createInitialPatternHistory,
  getUtcPeriodInfo,
  predictForPeriod,
} from './utils/prediction';
import {
  TelegramWebAppLike,
  extractTelegramUserName,
  isTelegramMiniAppContext,
  sanitizeBotUsername,
} from './utils/telegram';
import { soundEngine } from './utils/sound';

type ScreenState = 'intro' | 'home' | 'predict';

const STORAGE_KEY_HISTORY = 'bdgwin_prediction_history_v1';
const STORAGE_KEY_NAME = 'bdgwin_user_name_v1';
const SUPPORT_URL = 'https://t.me/FUN_786';

function getTelegramWebApp(): TelegramWebAppLike | null {
  if (typeof window === 'undefined') return null;
  return (
    (window as unknown as { Telegram?: { WebApp?: TelegramWebAppLike } }).Telegram?.WebApp ?? null
  );
}

function checkTelegramAccess(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get('autostart') === '1') return true;
  return isTelegramMiniAppContext({
    webApp: getTelegramWebApp(),
    search: window.location.search,
    hash: window.location.hash,
  });
}

function resolveInitialBotUsername(): string | null {
  if (typeof window !== 'undefined') {
    const fromQuery = sanitizeBotUsername(new URLSearchParams(window.location.search).get('bot'));
    if (fromQuery) return fromQuery;
  }
  const fromEnv = sanitizeBotUsername(
    (import.meta as unknown as { env?: { VITE_TELEGRAM_BOT?: string } }).env?.VITE_TELEGRAM_BOT
  );
  return fromEnv;
}

function loadInitialName(): string {
  if (typeof window === 'undefined') return 'FUN OWNER';
  try {
    const tg = getTelegramWebApp();
    tg?.ready?.();
    tg?.expand?.();
    const extracted = extractTelegramUserName(tg, '');
    if (extracted) return extracted;
    const saved = window.localStorage.getItem(STORAGE_KEY_NAME);
    return saved?.trim() || 'FUN OWNER';
  } catch {
    return 'FUN OWNER';
  }
}

function loadInitialHistory(): PredictionEntry[] {
  if (typeof window === 'undefined') return createInitialPatternHistory('336');
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_HISTORY);
    if (raw) {
      const parsed = JSON.parse(raw) as PredictionEntry[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Fallback to initial pattern
  }
  return createInitialPatternHistory('336');
}

export default function App() {
  const [isTelegramApp, setIsTelegramApp] = useState<boolean>(checkTelegramAccess);
  const [botUsername, setBotUsername] = useState<string | null>(resolveInitialBotUsername);
  const [screen, setScreen] = useState<ScreenState>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') return 'home';
    }
    return 'intro';
  });

  const [userName, setUserName] = useState<string>(loadInitialName);
  const [mode, setMode] = useState<PredictionMode>('NUMBER');
  const [utcPeriod, setUtcPeriod] = useState<UtcPeriodInfo>(() => getUtcPeriodInfo());
  const [autoSync, setAutoSync] = useState<boolean>(true);
  const [history, setHistory] = useState<PredictionEntry[]>(loadInitialHistory);
  const [periodInput, setPeriodInput] = useState<string>(() => getUtcPeriodInfo().suffix);
  const [revealedPeriodId, setRevealedPeriodId] = useState<string | null>(null);
  const [tutorialOpen, setTutorialOpen] = useState(false);

  // Sync Telegram WebApp SDK readiness and optional Worker /config bot username
  useEffect(() => {
    const tg = getTelegramWebApp();
    if (tg) {
      tg.ready?.();
      tg.expand?.();
      const tgName = extractTelegramUserName(tg, '');
      if (tgName) setUserName(tgName);
    }

    const allowed = checkTelegramAccess();
    setIsTelegramApp(allowed);

    if (!allowed && !botUsername) {
      let cancelled = false;
      fetch('/config')
        .then((res) => (res.ok ? res.json() : null))
        .then((data: { bot?: string } | null) => {
          if (cancelled || !data?.bot) return;
          const clean = sanitizeBotUsername(data.bot);
          if (clean) setBotUsername(clean);
        })
        .catch(() => {
          // Static hosting without /config endpoint; ignore gracefully
        });
      return () => {
        cancelled = true;
      };
    }
  }, [botUsername]);

  // Automatic 1-second UTC timer matching Calendar.getInstance(TimeZone.getTimeZone("UTC"))
  useEffect(() => {
    const tick = () => {
      const nextUtc = getUtcPeriodInfo(new Date());
      setUtcPeriod(nextUtc);
      if (autoSync) {
        setPeriodInput((prevSuffix) => {
          if (prevSuffix !== nextUtc.suffix) {
            setRevealedPeriodId((currentRevealed) =>
              currentRevealed === nextUtc.periodId ? currentRevealed : null
            );
            return nextUtc.suffix;
          }
          return prevSuffix;
        });
      }
    };

    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [autoSync]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(history));
    } catch {
      // Ignore storage quota issues
    }
  }, [history]);

  const handleIntroComplete = useCallback(() => {
    soundEngine.play('open');
    setScreen('home');
  }, []);

  const handleSelectMode = useCallback((nextMode: PredictionMode) => {
    setMode(nextMode);
    setScreen('predict');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handlePeriodInputChange = useCallback((next: string, keepAutoSync = false) => {
    setAutoSync(keepAutoSync);
    setPeriodInput(next);
    setRevealedPeriodId(null);
  }, []);

  const handleEnableAutoSync = useCallback(() => {
    const live = getUtcPeriodInfo(new Date());
    setUtcPeriod(live);
    setAutoSync(true);
    setPeriodInput(live.suffix);
    setRevealedPeriodId(null);
  }, []);

  const handleGetResult = useCallback((suffix: string, activeMode: PredictionMode) => {
    if (suffix.length !== 3) return;
    const result = predictForPeriod(suffix);
    const entry: PredictionEntry = {
      ...result,
      mode: activeMode,
      timestamp: Date.now(),
    };
    setRevealedPeriodId(result.periodId);
    setHistory((prev) => appendPeriodHistory(prev, entry, 24));
  }, []);

  const handleResetHistory = useCallback(() => {
    soundEngine.play('back');
    const live = getUtcPeriodInfo(new Date());
    const fresh = createInitialPatternHistory('336');
    setHistory(fresh);
    setAutoSync(true);
    setPeriodInput(live.suffix);
    setRevealedPeriodId(null);
  }, []);

  const correctToday = 32 + Math.min(history.length, 18);

  return (
    <div
      className="relative min-h-[100dvh] w-full overflow-x-hidden bg-[#050202] text-[#fff5f3]"
      style={{
        backgroundImage:
          'radial-gradient(ellipse 90% 48% at 17% 5%, rgba(52, 6, 8, 0.72), transparent), radial-gradient(ellipse 93% 47% at 78% 72%, rgba(40, 9, 9, 0.55), transparent)',
      }}
    >
      <EmberBackdrop count={!isTelegramApp || screen === 'intro' ? 48 : 36} />

      {!isTelegramApp ? (
        <TelegramGate botUsername={botUsername} supportUrl={SUPPORT_URL} />
      ) : screen === 'intro' ? (
        <main className="relative z-10 mx-auto max-w-[430px]">
          <IntroSplash userName={userName} onComplete={handleIntroComplete} />
        </main>
      ) : (
        <main className="relative z-10 mx-auto flex min-h-[100dvh] w-full max-w-5xl flex-col items-center justify-start px-3.5 py-3.5 lg:grid lg:grid-cols-[420px_1fr] lg:items-start lg:gap-8 lg:px-8 lg:py-8">
          {/* Primary Mobile-Fidelity Console */}
          <div className="w-full max-w-[420px] lg:rounded-3xl lg:border lg:border-[#4d1218]/80 lg:bg-[#090304]/90 lg:p-4 lg:shadow-[0_24px_80px_rgba(0,0,0,0.85)]">
            {screen === 'home' ? (
              <HomeDashboard
                userName={userName}
                correctToday={correctToday}
                utcPeriod={utcPeriod}
                onSelectMode={handleSelectMode}
                onOpenTutorial={() => setTutorialOpen(true)}
                supportUrl={SUPPORT_URL}
              />
            ) : (
              <PredictionPanel
                userName={userName}
                mode={mode}
                periodInput={periodInput}
                utcPeriod={utcPeriod}
                autoSync={autoSync}
                revealedPeriodId={revealedPeriodId}
                history={history}
                correctToday={correctToday}
                onModeChange={setMode}
                onPeriodInputChange={handlePeriodInputChange}
                onEnableAutoSync={handleEnableAutoSync}
                onGetResult={handleGetResult}
                onBack={() => setScreen('home')}
              />
            )}
          </div>

          {/* Desktop Companion Panel (Visible on lg: >=1024px) */}
          <aside
            aria-label="Live Pattern Analytics and Number Reference"
            className="hidden w-full space-y-5 lg:block"
          >
            {/* Quick Mode Launcher & Official 0-9 Reference */}
            <div className="crimson-card rounded-2xl p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-mono-tabular text-[10px] font-bold tracking-[0.22em] text-[#ad8788] uppercase">
                    OFFICIAL NUMBER BALLS · 0–9
                  </p>
                  <h2 className="mt-1 text-lg font-bold text-white">
                    Sureshot Parity &amp; Signal Board
                  </h2>
                </div>
                <a
                  href={SUPPORT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#50111a] bg-[#1e0608] px-3.5 py-2 text-xs font-bold text-[#ffa6ad] transition-colors hover:border-[#af101d] hover:text-white"
                >
                  <span>Admin Support</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="mt-4 grid grid-cols-5 gap-3">
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((digit) => {
                  const isBig = digit >= 5;
                  return (
                    <div
                      key={digit}
                      className="flex flex-col items-center gap-1.5 rounded-xl border border-[#3f0e14] bg-[#120405]/80 p-2.5"
                    >
                      <NumberBall digit={digit} size="md" />
                      <span className="font-mono-tabular text-[10px] font-bold tracking-wider text-[#ceb9b9]">
                        {isBig ? 'BIG' : 'SMALL'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Session Locked Period Feed */}
            <div className="crimson-card rounded-2xl p-6">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#ff394b]" />
                  <h3 className="text-sm font-bold text-white">Recent Locked Periods</h3>
                </div>
                <button
                  type="button"
                  onClick={handleResetHistory}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 font-mono-tabular text-[10px] font-bold tracking-wider text-[#ceb9b9] transition-colors hover:border-[#af101d] hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>RESET LOG</span>
                </button>
              </div>

              <div className="mt-4 divide-y divide-white/5">
                {history.slice(0, 8).map((item) => (
                  <button
                    key={item.periodId}
                    type="button"
                    onClick={() => {
                      soundEngine.play('tap');
                      setAutoSync(false);
                      setPeriodInput(item.suffix);
                      setRevealedPeriodId(item.periodId);
                      setScreen('predict');
                    }}
                    className="flex w-full items-center justify-between gap-3 py-2.5 text-left transition-colors hover:bg-white/[0.03]"
                  >
                    <div className="flex items-center gap-3">
                      <NumberBall digit={item.digit} size="sm" />
                      <div>
                        <div className="font-mono-tabular text-xs font-bold text-white">
                          Period {item.suffix}
                        </div>
                        <div className="font-mono-tabular text-[10px] text-[#ad8788]">
                          {item.periodId}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 font-mono-tabular text-xs">
                      <span
                        className={`font-bold ${
                          item.size === 'BIG' ? 'text-[#ff7078]' : 'text-[#61efb4]'
                        }`}
                      >
                        {item.size}
                      </span>
                      <span className="text-[#ad8788]">{item.confidence}%</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </main>
      )}

      <TutorialDialog
        open={tutorialOpen}
        onClose={() => setTutorialOpen(false)}
        supportUrl={SUPPORT_URL}
      />
    </div>
  );
}
