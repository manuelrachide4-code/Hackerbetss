import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatSignalsAsCsv,
  formatSignalsForCopy,
  formatTimeHMS,
  generateAviatorCandleGrid,
  generateJetXFlightPoints,
  generateMinesMatrix,
  generateNavigatorRadarPoints,
  generateRandomSignals,
  getSignalStatus,
  parseTimeToSeconds,
  validateGeneratorConfig,
} from './timeGenerator';
import { filterBookmakers, MOZAMBIQUE_BOOKMAKERS } from '../data/bookmakers';

test('formatTimeHMS formats seconds of day into HH:MM:SS', () => {
  assert.equal(formatTimeHMS(0), '00:00:00');
  assert.equal(formatTimeHMS(3661), '01:01:01');
  assert.equal(formatTimeHMS(86399), '23:59:59');
  assert.equal(formatTimeHMS(86405), '00:00:05');
});

test('parseTimeToSeconds parses valid HH:MM and HH:MM:SS strings', () => {
  assert.equal(parseTimeToSeconds('00:00'), 0);
  assert.equal(parseTimeToSeconds('14:35'), 14 * 3600 + 35 * 60);
  assert.equal(parseTimeToSeconds('23:59:59'), 86399);
  assert.equal(parseTimeToSeconds('24:00'), null);
  assert.equal(parseTimeToSeconds('12:75'), null);
  assert.equal(parseTimeToSeconds('invalid'), null);
});

test('validateGeneratorConfig rejects invalid count and invalid custom ranges', () => {
  assert.equal(
    validateGeneratorConfig({
      botSelection: 'aviator',
      count: 0,
      windowMode: 'next15',
      customStart: '10:00',
      customEnd: '12:00',
    }) !== null,
    true
  );

  assert.equal(
    validateGeneratorConfig({
      botSelection: 'jetx',
      count: 3,
      windowMode: 'custom',
      customStart: '18:00',
      customEnd: '17:00',
    }),
    'O horário inicial deve ser anterior ao horário final da janela.'
  );

  assert.equal(
    validateGeneratorConfig({
      botSelection: 'navigator',
      count: 5,
      windowMode: 'custom',
      customStart: '09:00',
      customEnd: '11:30',
    }),
    null
  );
});

test('generateRandomSignals generates distinct HH:MM:SS timestamps within custom window', () => {
  let seed = 0.1;
  const deterministicRandom = () => {
    seed = (seed + 0.17) % 1;
    return seed;
  };

  const signals = generateRandomSignals({
    botIds: ['aviator', 'navigator'],
    countPerBot: 4,
    windowMode: 'custom',
    customStart: '14:00',
    customEnd: '14:05',
    nowMs: new Date('2026-11-27T10:00:00').getTime(),
    randomFn: deterministicRandom,
  });

  assert.equal(signals.length, 8);
  const startSec = 14 * 3600;
  const endSec = 14 * 3600 + 5 * 60;

  for (const s of signals) {
    assert.match(s.timeString, /^\d{2}:\d{2}:\d{2}$/);
    assert.ok(s.secondsOfDay >= startSec && s.secondsOfDay <= endSec);
  }
});

test('getSignalStatus categorizes upcoming, active, and passed states accurately', () => {
  const baseMs = 1_700_000_000_000;
  const baseSignal = {
    id: 'test-1',
    botId: 'jetx' as const,
    timeString: '12:00:00',
    secondsOfDay: 43200,
    targetTimestampMs: baseMs,
    windowMode: 'next15' as const,
    windowLabel: 'Próximos 15 min',
    createdAtMs: baseMs - 60_000,
  };

  assert.equal(getSignalStatus(baseSignal, baseMs - 65_000).kind, 'upcoming');
  assert.equal(getSignalStatus(baseSignal, baseMs - 65_000).deltaFormatted, '+01m 05s');
  assert.equal(getSignalStatus(baseSignal, baseMs + 5_000).kind, 'active');
  assert.equal(getSignalStatus(baseSignal, baseMs + 45_000).kind, 'passed');
  assert.equal(getSignalStatus(baseSignal, baseMs + 45_000).deltaFormatted, '-00m 45s');
});

test('formatSignalsForCopy and formatSignalsAsCsv produce expected output', () => {
  const names = {
    aviator: 'Bot Aviator',
    jetx: 'Bot JetX',
    navigator: 'Navigator (Aviator)',
    mines: 'Bot Mines',
  };
  const signals = [
    {
      id: '1',
      botId: 'aviator' as const,
      timeString: '15:22:41',
      secondsOfDay: 55361,
      targetTimestampMs: 1_700_000_000_000,
      windowMode: 'next15' as const,
      windowLabel: 'Próximos 15 min',
      createdAtMs: 1_700_000_000_000,
    },
  ];

  assert.equal(
    formatSignalsForCopy(signals, names),
    'Bot Aviator | 15:22:41 (Próximos 15 min)'
  );
  const csv = formatSignalsAsCsv(signals, names);
  assert.ok(csv.startsWith('Bot,Casa_Apostas,Horario_HH_MM_SS,Janela,Criado_Em'));
  assert.ok(csv.includes('"Bot Aviator","Geral","15:22:41"'));
});

test('generateAviatorCandleGrid creates 12 high pink tiles and 18 mixed color tiles in HH:MM:SS', () => {
  let seed = 0.07;
  const detRandom = () => {
    seed = (seed + 0.13) % 1;
    return seed;
  };
  const { highCandles, mixedCandles } = generateAviatorCandleGrid({
    nowMs: new Date('2026-11-27T22:00:00').getTime(),
    randomFn: detRandom,
  });

  assert.equal(highCandles.length, 12);
  assert.equal(mixedCandles.length, 18);
  assert.ok(highCandles.every((c) => c.tierColor === 'pink' && /^\d{2}:\d{2}:\d{2}$/.test(c.timeString)));
  assert.ok(mixedCandles.some((c) => c.tierColor === 'purple'));
  assert.ok(mixedCandles.some((c) => c.tierColor === 'blue'));
  assert.ok(mixedCandles.some((c) => c.tierColor === 'pink'));
});

test('generateJetXFlightPoints and generateNavigatorRadarPoints return sorted HH:MM:SS points', () => {
  let seed = 0.19;
  const detRandom = () => {
    seed = (seed * 7 + 0.11) % 1;
    return seed;
  };
  const nowMs = new Date('2026-11-27T14:00:00').getTime();

  const jetx = generateJetXFlightPoints({ count: 6, nowMs, randomFn: detRandom });
  assert.equal(jetx.length, 6);
  for (let i = 1; i < jetx.length; i++) {
    assert.ok(jetx[i].targetTimestampMs >= jetx[i - 1].targetTimestampMs);
  }

  const nav = generateNavigatorRadarPoints({ count: 8, nowMs, randomFn: detRandom });
  assert.equal(nav.length, 8);
  assert.ok(nav.every((p) => p.angleDeg >= 0 && p.angleDeg <= 360 && [1, 2, 3].includes(p.ring)));
});

test('MOZAMBIQUE_BOOKMAKERS includes all major Mozambique operators and filterBookmakers filters accurately', () => {
  assert.ok(MOZAMBIQUE_BOOKMAKERS.length >= 15);
  const names = MOZAMBIQUE_BOOKMAKERS.map((b) => b.name);
  for (const required of ['Elephant Bet', 'Placard Moçambique', 'Premier Bet', 'Olabet', '888bet Moçambique', 'Jogabets', 'Betway Moçambique', 'TxunaBet', 'BantuBet']) {
    assert.ok(names.includes(required), `Missing ${required}`);
  }

  const placardSearch = filterBookmakers(MOZAMBIQUE_BOOKMAKERS, 'placard', 'all', 'aviator');
  assert.equal(placardSearch.length, 1);
  assert.equal(placardSearch[0].id, 'placard');

  const jetxSupported = filterBookmakers(MOZAMBIQUE_BOOKMAKERS, '', 'crash', 'jetx');
  assert.ok(jetxSupported.every((b) => b.supportsJetX));

  const minesSupported = filterBookmakers(MOZAMBIQUE_BOOKMAKERS, '', 'crash', 'mines');
  assert.ok(minesSupported.length >= 15 && minesSupported.every((b) => b.supportsMines));
});

test('generateMinesMatrix creates valid 5x5 safe cell coordinates and sorted HH:MM:SS entries', () => {
  let seed = 0.31;
  const detRandom = () => {
    seed = (seed + 0.19) % 1;
    return seed;
  };
  const nowMs = new Date('2026-11-27T16:00:00').getTime();

  const m3 = generateMinesMatrix({ mineCount: 3, nowMs, randomFn: detRandom });
  assert.equal(m3.mineCount, 3);
  assert.equal(m3.safeIndices.length, 5);
  assert.ok(m3.safeIndices.every((idx) => idx >= 0 && idx < 25));
  assert.equal(new Set(m3.safeIndices).size, 5);
  assert.equal(m3.entries.length, 4);
  for (let i = 0; i < m3.entries.length; i++) {
    assert.match(m3.entries[i].timeString, /^\d{2}:\d{2}:\d{2}$/);
    if (i > 0) {
      assert.ok(m3.entries[i].targetTimestampMs >= m3.entries[i - 1].targetTimestampMs);
    }
  }

  const m7 = generateMinesMatrix({ mineCount: 7, nowMs, randomFn: detRandom });
  assert.equal(m7.safeIndices.length, 3);
});
