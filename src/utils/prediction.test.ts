import test from 'node:test';
import assert from 'node:assert/strict';
import {
  appendPeriodHistory,
  createInitialPatternHistory,
  formatPeriodId,
  getDigitMeta,
  getNumberBallUrl,
  getUtcPeriodInfo,
  incrementPeriodSuffix,
  predictForPeriod,
} from './prediction';

test('getNumberBallUrl returns official worker image URL for digits 0-9', () => {
  for (let d = 0; d <= 9; d++) {
    assert.equal(
      getNumberBallUrl(d),
      `https://fun-owner-number-images.funowner8.workers.dev/${d}.png`
    );
  }
});

test('getDigitMeta maps Big/Small and Red/Green/Violet accurately', () => {
  assert.deepEqual(getDigitMeta(0), { digit: 0, size: 'SMALL', color: 'RED', hasViolet: true });
  assert.deepEqual(getDigitMeta(1), { digit: 1, size: 'SMALL', color: 'GREEN', hasViolet: false });
  assert.deepEqual(getDigitMeta(5), { digit: 5, size: 'BIG', color: 'GREEN', hasViolet: true });
  assert.deepEqual(getDigitMeta(8), { digit: 8, size: 'BIG', color: 'RED', hasViolet: false });
});

test('formatPeriodId builds 17-digit YYYYMMDD100010XXX period identifier in UTC', () => {
  const date = new Date(Date.UTC(2026, 11, 31, 12, 0, 0));
  assert.equal(formatPeriodId('336', date), '20261231100010336');
  assert.equal(formatPeriodId('7', date), '20261231100010007');
});

test('getUtcPeriodInfo computes ((10001 + totalMinutes) % 1000) and countdown', () => {
  // 05:35 UTC => totalMinutes = 335 => (10001 + 335) % 1000 = 336
  const date = new Date(Date.UTC(2026, 11, 31, 5, 35, 18));
  const info = getUtcPeriodInfo(date);
  assert.equal(info.totalMinutes, 335);
  assert.equal(info.suffix, '336');
  assert.equal(info.periodId, '20261231100010336');
  assert.equal(info.secondsRemaining, 41);
});

test('predictForPeriod is deterministic and produces expected output for 336', () => {
  const date = new Date(Date.UTC(2026, 11, 31, 12, 0, 0));
  const first = predictForPeriod('336', date);
  const second = predictForPeriod('336', date);
  assert.deepEqual(first, second);
  assert.equal(first.digit, 8);
  assert.equal(first.size, 'BIG');
  assert.equal(first.color, 'RED');
  assert.equal(first.periodId, '20261231100010336');
});

test('predictForPeriod covers multiple digits and sizes across consecutive periods', () => {
  const date = new Date(2026, 11, 31, 12, 0, 0);
  const digits = new Set<number>();
  const sizes = new Set<string>();
  for (let i = 300; i < 330; i++) {
    const res = predictForPeriod(String(i), date);
    digits.add(res.digit);
    sizes.add(res.size);
  }
  assert.ok(digits.size >= 5, 'Should distribute across at least 5 distinct digits');
  assert.equal(sizes.size, 2, 'Should include both BIG and SMALL');
});

test('incrementPeriodSuffix wraps cleanly from 999 to 000', () => {
  assert.equal(incrementPeriodSuffix('336'), '337');
  assert.equal(incrementPeriodSuffix('999'), '000');
  assert.equal(incrementPeriodSuffix('009'), '010');
});

test('appendPeriodHistory deduplicates by periodId and preserves order', () => {
  const date = new Date(2026, 11, 31, 12, 0, 0);
  const initial = createInitialPatternHistory('336', date);
  assert.equal(initial.length, 6);
  assert.deepEqual(
    initial.map((x) => x.digit),
    [8, 6, 8, 1, 2, 8]
  );

  const nextPred = predictForPeriod('337', date);
  const updated = appendPeriodHistory(initial, {
    ...nextPred,
    mode: 'NUMBER',
    timestamp: date.getTime() + 60_000,
  });
  assert.equal(updated[0].suffix, '337');
  assert.equal(updated.length, 7);

  // Re-adding 336 moves it to the top without duplicating
  const updatedAgain = appendPeriodHistory(updated, {
    ...predictForPeriod('336', date),
    mode: 'BIG_SMALL',
    timestamp: date.getTime() + 120_000,
  });
  assert.equal(updatedAgain[0].suffix, '336');
  assert.equal(updatedAgain.length, 7);
});
