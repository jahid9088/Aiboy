export interface TelegramWebAppLike {
  initData?: string;
  platform?: string;
  initDataUnsafe?: {
    user?: {
      first_name?: string;
      last_name?: string;
      username?: string;
    };
  };
  ready?: () => void;
  expand?: () => void;
}

export function hasTelegramLaunchParams(search: string, hash: string): boolean {
  const cleanSearch = search.startsWith('?') ? search.slice(1) : search;
  const cleanHash = hash.startsWith('#') ? hash.slice(1) : hash;

  for (const raw of [cleanSearch, cleanHash]) {
    if (!raw) continue;
    const params = new URLSearchParams(raw);
    const tgData = params.get('tgWebAppData');
    if (tgData && tgData.trim().length > 0) {
      return true;
    }
    const tgPlatform = params.get('tgWebAppPlatform')?.trim().toLowerCase();
    if (tgPlatform && tgPlatform !== 'unknown') {
      return true;
    }
  }

  return false;
}

export function isTelegramMiniAppContext(options: {
  webApp?: TelegramWebAppLike | null;
  search?: string;
  hash?: string;
}): boolean {
  const { webApp, search = '', hash = '' } = options;

  if (webApp?.initData && webApp.initData.trim().length > 0) {
    return true;
  }

  const platform = webApp?.platform?.trim().toLowerCase();
  if (webApp?.initDataUnsafe?.user && platform && platform !== 'unknown') {
    return true;
  }

  return hasTelegramLaunchParams(search, hash);
}

export function sanitizeBotUsername(raw?: string | null): string | null {
  if (!raw) return null;
  const cleaned = raw.trim().replace(/^@+/, '');
  if (!/^[a-zA-Z0-9_]{3,32}$/.test(cleaned)) {
    return null;
  }
  return cleaned;
}

export function buildTelegramBotUrl(botUsername?: string | null, startParam = 'panel'): string {
  const clean = sanitizeBotUsername(botUsername);
  if (!clean) {
    return 'https://t.me/';
  }
  return `https://t.me/${clean}?startapp=${encodeURIComponent(startParam)}`;
}

export function extractTelegramUserName(
  webApp?: TelegramWebAppLike | null,
  fallback = 'FUN OWNER'
): string {
  const user = webApp?.initDataUnsafe?.user;
  const raw = user?.first_name?.trim() || user?.username?.trim();
  return raw ? raw.toUpperCase() : fallback;
}
