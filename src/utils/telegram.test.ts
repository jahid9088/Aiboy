import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTelegramBotUrl,
  extractTelegramUserName,
  hasTelegramLaunchParams,
  isTelegramMiniAppContext,
  sanitizeBotUsername,
} from './telegram';

test('isTelegramMiniAppContext returns false in standard Chrome browser', () => {
  assert.equal(
    isTelegramMiniAppContext({
      webApp: { initData: '', platform: 'unknown', initDataUnsafe: {} },
      search: '',
      hash: '',
    }),
    false
  );
  assert.equal(isTelegramMiniAppContext({ webApp: null, search: '?v=1', hash: '' }), false);
});

test('isTelegramMiniAppContext returns true when Telegram WebApp initData is present', () => {
  assert.equal(
    isTelegramMiniAppContext({
      webApp: {
        initData: 'query_id=AAH&user=%7B%22id%22%3A1%7D&hash=abc',
        platform: 'android',
      },
      search: '',
      hash: '',
    }),
    true
  );
});

test('hasTelegramLaunchParams detects tgWebAppData and valid tgWebAppPlatform in URL hash', () => {
  assert.equal(hasTelegramLaunchParams('', '#tgWebAppData=abc&tgWebAppPlatform=android'), true);
  assert.equal(hasTelegramLaunchParams('', '#tgWebAppPlatform=ios'), true);
  assert.equal(hasTelegramLaunchParams('', '#tgWebAppPlatform=unknown'), false);
});

test('sanitizeBotUsername strips @ and validates username characters', () => {
  assert.equal(sanitizeBotUsername('@BdgWin_Bot'), 'BdgWin_Bot');
  assert.equal(sanitizeBotUsername('  my_sureshot_bot '), 'my_sureshot_bot');
  assert.equal(sanitizeBotUsername('bad bot!'), null);
  assert.equal(sanitizeBotUsername('ab'), null);
});

test('buildTelegramBotUrl builds t.me startapp link when bot username is known', () => {
  assert.equal(
    buildTelegramBotUrl('@fun_owner_bot'),
    'https://t.me/fun_owner_bot?startapp=panel'
  );
  assert.equal(buildTelegramBotUrl(null), 'https://t.me/');
});

test('extractTelegramUserName returns uppercase Telegram user first name or fallback', () => {
  assert.equal(
    extractTelegramUserName({ initDataUnsafe: { user: { first_name: 'Rohit' } } }),
    'ROHIT'
  );
  assert.equal(extractTelegramUserName(null), 'FUN OWNER');
});
