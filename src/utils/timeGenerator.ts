import type {
  AviatorCandleTile,
  BotId,
  CandleTierColor,
  GeneratorConfig,
  JetXFlightPoint,
  MinesCountOption,
  MinesEntryWindow,
  MinesMatrixState,
  NavigatorRadarPoint,
  SignalEntry,
  SignalStatusInfo,
  TimeWindowMode,
} from '../types/bot';

const SECONDS_PER_DAY = 86400;

export const WINDOW_MODE_LABELS: Record<TimeWindowMode, string> = {
  next15: 'Próximos 15 min',
  next60: 'Próxima 1 hora',
  full24h: 'Ciclo 24 Horas',
  custom: 'Janela Personalizada',
};

export function pad2(n: number): string {
  return String(Math.floor(Math.abs(n))).padStart(2, '0');
}

export function formatTimeHMS(secondsOfDay: number): string {
  const normalized = ((Math.floor(secondsOfDay) % SECONDS_PER_DAY) + SECONDS_PER_DAY) % SECONDS_PER_DAY;
  const hours = Math.floor(normalized / 3600);
  const minutes = Math.floor((normalized % 3600) / 60);
  const seconds = normalized % 60;
  return `${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}`;
}

export function formatTimeFromDate(date: Date): string {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`;
}

export function parseTimeToSeconds(value: string): number | null {
  const trimmed = value.trim();
  const match = /^(\d{2}):(\d{2})(?::(\d{2}))?$/.exec(trimmed);
  if (!match) return null;

  const hh = Number(match[1]);
  const mm = Number(match[2]);
  const ss = match[3] !== undefined ? Number(match[3]) : 0;

  if (hh < 0 || hh > 23 || mm < 0 || mm > 59 || ss < 0 || ss > 59) {
    return null;
  }

  return hh * 3600 + mm * 60 + ss;
}

export function validateGeneratorConfig(config: GeneratorConfig): string | null {
  if (!Number.isInteger(config.count) || config.count < 1 || config.count > 20) {
    return 'A quantidade de horários deve estar entre 1 e 20.';
  }

  if (config.windowMode === 'custom') {
    const startSec = parseTimeToSeconds(config.customStart);
    const endSec = parseTimeToSeconds(config.customEnd);

    if (startSec === null || endSec === null) {
      return 'Informe horários válidos no formato HH:MM para o início e fim da janela.';
    }

    if (startSec >= endSec) {
      return 'O horário inicial deve ser anterior ao horário final da janela.';
    }
  }

  return null;
}

function getSecondsOfDayFromDate(date: Date): number {
  return date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds();
}

function buildTargetTimestampForSecondsOfDay(secondsOfDay: number, nowDate: Date): number {
  const target = new Date(nowDate.getTime());
  const hh = Math.floor(secondsOfDay / 3600);
  const mm = Math.floor((secondsOfDay % 3600) / 60);
  const ss = secondsOfDay % 60;
  target.setHours(hh, mm, ss, 0);

  if (target.getTime() < nowDate.getTime() - 15_000) {
    target.setDate(target.getDate() + 1);
  }
  return target.getTime();
}

export function generateRandomSignals(
  params: {
    botIds: BotId[];
    countPerBot: number;
    windowMode: TimeWindowMode;
    customStart?: string;
    customEnd?: string;
    nowMs?: number;
    randomFn?: () => number;
    bookmakerId?: string;
    bookmakerName?: string;
  }
): SignalEntry[] {
  const {
    botIds,
    countPerBot,
    windowMode,
    customStart = '00:00',
    customEnd = '23:59',
    nowMs = Date.now(),
    randomFn = Math.random,
    bookmakerId,
    bookmakerName,
  } = params;

  const nowDate = new Date(nowMs);
  const currentSecOfDay = getSecondsOfDayFromDate(nowDate);
  const results: SignalEntry[] = [];

  for (const botId of botIds) {
    const usedSeconds = new Set<number>();
    const generatedForBot: SignalEntry[] = [];

    let minOffset = 0;
    let maxOffset = 0;
    let isRelative = true;
    let windowLabel = WINDOW_MODE_LABELS[windowMode];

    if (windowMode === 'next15') {
      minOffset = 15;
      maxOffset = 15 * 60;
    } else if (windowMode === 'next60') {
      minOffset = 20;
      maxOffset = 60 * 60;
    } else if (windowMode === 'full24h') {
      isRelative = false;
      minOffset = 0;
      maxOffset = SECONDS_PER_DAY - 1;
    } else {
      isRelative = false;
      const startSec = parseTimeToSeconds(customStart) ?? 0;
      const endSec = parseTimeToSeconds(customEnd) ?? SECONDS_PER_DAY - 1;
      minOffset = Math.min(startSec, endSec);
      maxOffset = Math.max(startSec, endSec);
      windowLabel = `${customStart}–${customEnd}`;
    }

    const span = Math.max(1, maxOffset - minOffset + 1);

    for (let i = 0; i < countPerBot; i++) {
      let chosenSecond = minOffset;
      let attempts = 0;
      do {
        const rand = Math.min(0.99999999, Math.max(0, randomFn()));
        const raw = minOffset + Math.floor(rand * span);
        chosenSecond = isRelative ? (currentSecOfDay + raw) % SECONDS_PER_DAY : raw;
        attempts++;
      } while (usedSeconds.has(chosenSecond) && attempts < 25 && span > usedSeconds.size);

      usedSeconds.add(chosenSecond);

      let targetTimestampMs: number;
      if (isRelative) {
        const rawOffset = (chosenSecond - currentSecOfDay + SECONDS_PER_DAY) % SECONDS_PER_DAY;
        targetTimestampMs = nowMs + rawOffset * 1000;
      } else {
        targetTimestampMs = buildTargetTimestampForSecondsOfDay(chosenSecond, nowDate);
      }

      generatedForBot.push({
        id: `${botId}-${nowMs}-${i}-${chosenSecond}-${Math.floor(randomFn() * 10000)}`,
        botId,
        timeString: formatTimeHMS(chosenSecond),
        secondsOfDay: chosenSecond,
        targetTimestampMs,
        windowMode,
        windowLabel,
        createdAtMs: nowMs,
        bookmakerId,
        bookmakerName,
      });
    }

    generatedForBot.sort((a, b) => a.targetTimestampMs - b.targetTimestampMs);
    results.push(...generatedForBot);
  }

  return results;
}

export function getSignalStatus(signal: SignalEntry, nowMs: number): SignalStatusInfo {
  const diffSec = Math.round((signal.targetTimestampMs - nowMs) / 1000);

  if (Math.abs(diffSec) <= 15) {
    return {
      kind: 'active',
      label: 'Em janela',
      deltaFormatted: 'Agora',
    };
  }

  if (diffSec > 15) {
    return {
      kind: 'upcoming',
      label: 'Aguardando',
      deltaFormatted: formatDurationDelta(diffSec, '+'),
    };
  }

  return {
    kind: 'passed',
    label: 'Concluído',
    deltaFormatted: formatDurationDelta(Math.abs(diffSec), '-'),
  };
}

function formatDurationDelta(totalSeconds: number, prefix: '+' | '-'): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;

  if (hrs > 0) {
    return `${prefix}${pad2(hrs)}h ${pad2(mins)}m`;
  }
  return `${prefix}${pad2(mins)}m ${pad2(secs)}s`;
}

export function formatSignalsForCopy(
  signals: SignalEntry[],
  botNames: Record<BotId, string>
): string {
  return signals
    .map((s) => {
      const casa = s.bookmakerName ? ` · ${s.bookmakerName}` : '';
      return `${botNames[s.botId]}${casa} | ${s.timeString} (${s.windowLabel})`;
    })
    .join('\n');
}

export function formatSignalsAsCsv(
  signals: SignalEntry[],
  botNames: Record<BotId, string>
): string {
  const header = 'Bot,Casa_Apostas,Horario_HH_MM_SS,Janela,Criado_Em';
  const rows = signals.map((s) => {
    const createdIso = new Date(s.createdAtMs).toISOString();
    const casa = s.bookmakerName ?? 'Geral';
    return `"${botNames[s.botId]}","${casa}","${s.timeString}","${s.windowLabel}","${createdIso}"`;
  });
  return [header, ...rows].join('\n');
}

const MIXED_TIER_PATTERN: CandleTierColor[] = [
  'purple', 'purple', 'purple',
  'blue', 'blue', 'purple',
  'pink', 'pink', 'blue',
  'blue', 'purple', 'blue',
  'purple', 'purple', 'blue',
  'pink', 'blue', 'purple',
];

export function generateAviatorCandleGrid(params?: {
  nowMs?: number;
  windowMinutes?: number;
  randomFn?: () => number;
}): { highCandles: AviatorCandleTile[]; mixedCandles: AviatorCandleTile[] } {
  const nowMs = params?.nowMs ?? Date.now();
  const windowMinutes = params?.windowMinutes ?? 60;
  const randomFn = params?.randomFn ?? Math.random;

  const nowDate = new Date(nowMs);
  const currentSec = getSecondsOfDayFromDate(nowDate);
  const spanSec = Math.max(120, windowMinutes * 60);
  const used = new Set<number>();

  const pickUniqueSecond = (): number => {
    let chosen = currentSec;
    let attempts = 0;
    do {
      const r = Math.min(0.99999999, Math.max(0, randomFn()));
      const offset = 15 + Math.floor(r * spanSec);
      chosen = (currentSec + offset) % SECONDS_PER_DAY;
      attempts++;
    } while (used.has(chosen) && attempts < 30);
    used.add(chosen);
    return chosen;
  };

  const highCandles: AviatorCandleTile[] = Array.from({ length: 12 }, (_, idx) => {
    const sec = pickUniqueSecond();
    return {
      id: `av-high-${nowMs}-${idx}-${sec}`,
      timeString: formatTimeHMS(sec),
      secondsOfDay: sec,
      group: 'high',
      tierColor: 'pink',
    };
  });

  const mixedCandles: AviatorCandleTile[] = Array.from({ length: 18 }, (_, idx) => {
    const sec = pickUniqueSecond();
    return {
      id: `av-mix-${nowMs}-${idx}-${sec}`,
      timeString: formatTimeHMS(sec),
      secondsOfDay: sec,
      group: 'mixed',
      tierColor: MIXED_TIER_PATTERN[idx % MIXED_TIER_PATTERN.length],
    };
  });

  return { highCandles, mixedCandles };
}

export function generateJetXFlightPoints(params?: {
  count?: number;
  nowMs?: number;
  randomFn?: () => number;
}): JetXFlightPoint[] {
  const count = params?.count ?? 6;
  const nowMs = params?.nowMs ?? Date.now();
  const randomFn = params?.randomFn ?? Math.random;

  const nowDate = new Date(nowMs);
  const currentSec = getSecondsOfDayFromDate(nowDate);
  const used = new Set<number>();
  const bands: Array<{ label: string; intensity: 'base' | 'boost' | 'apex' }> = [
    { label: '1.80X – 2.50X', intensity: 'base' },
    { label: '2.50X – 4.00X', intensity: 'boost' },
    { label: '5.00X – 10.00X', intensity: 'apex' },
  ];

  const points: JetXFlightPoint[] = [];
  for (let i = 0; i < count; i++) {
    let sec = currentSec;
    let offset = 30;
    let attempts = 0;
    do {
      const r = Math.min(0.99999999, Math.max(0, randomFn()));
      offset = 25 + Math.floor(r * 40 * 60);
      sec = (currentSec + offset) % SECONDS_PER_DAY;
      attempts++;
    } while (used.has(sec) && attempts < 25);
    used.add(sec);

    const bandPick = bands[Math.floor(Math.min(0.999, randomFn()) * bands.length)];
    points.push({
      id: `jx-${nowMs}-${i}-${sec}`,
      timeString: formatTimeHMS(sec),
      secondsOfDay: sec,
      targetTimestampMs: nowMs + offset * 1000,
      targetBand: bandPick.label,
      intensity: bandPick.intensity,
    });
  }

  return points.sort((a, b) => a.targetTimestampMs - b.targetTimestampMs);
}

export function generateNavigatorRadarPoints(params?: {
  count?: number;
  nowMs?: number;
  randomFn?: () => number;
}): NavigatorRadarPoint[] {
  const count = params?.count ?? 8;
  const nowMs = params?.nowMs ?? Date.now();
  const randomFn = params?.randomFn ?? Math.random;

  const nowDate = new Date(nowMs);
  const currentSec = getSecondsOfDayFromDate(nowDate);
  const used = new Set<number>();
  const sectors = ['Norte · 2.00X', 'Leste · 3.00X', 'Sul · 1.50X', 'Oeste · 5.00X'];

  const points: NavigatorRadarPoint[] = [];
  for (let i = 0; i < count; i++) {
    let sec = currentSec;
    let offset = 30;
    let attempts = 0;
    do {
      const r = Math.min(0.99999999, Math.max(0, randomFn()));
      offset = 20 + Math.floor(r * 55 * 60);
      sec = (currentSec + offset) % SECONDS_PER_DAY;
      attempts++;
    } while (used.has(sec) && attempts < 25);
    used.add(sec);

    const minuteFraction = (sec % 3600) / 3600;
    const angleDeg = Math.round(minuteFraction * 360);
    const ring = ((i % 3) + 1) as 1 | 2 | 3;
    const sectorIdx = Math.floor((angleDeg / 360) * sectors.length) % sectors.length;

    points.push({
      id: `nav-${nowMs}-${i}-${sec}`,
      timeString: formatTimeHMS(sec),
      secondsOfDay: sec,
      targetTimestampMs: nowMs + offset * 1000,
      angleDeg,
      ring,
      sectorLabel: sectors[sectorIdx],
    });
  }

  return points.sort((a, b) => a.targetTimestampMs - b.targetTimestampMs);
}

export function generateMinesMatrix(params?: {
  mineCount?: MinesCountOption;
  nowMs?: number;
  randomFn?: () => number;
}): MinesMatrixState {
  const mineCount: MinesCountOption = params?.mineCount ?? 3;
  const nowMs = params?.nowMs ?? Date.now();
  const randomFn = params?.randomFn ?? Math.random;

  const safeTargetCount = mineCount === 3 ? 5 : mineCount === 5 ? 4 : 3;
  const safeSet = new Set<number>();
  let guard = 0;
  while (safeSet.size < safeTargetCount && guard < 120) {
    const r = Math.min(0.99999999, Math.max(0, randomFn()));
    safeSet.add(Math.floor(r * 25));
    guard++;
  }
  const safeIndices = Array.from(safeSet).sort((a, b) => a - b);

  const nowDate = new Date(nowMs);
  const currentSec = getSecondsOfDayFromDate(nowDate);
  const usedSec = new Set<number>();
  const riskLabel =
    mineCount === 3
      ? '3 Minas · 5 Casas Seguras'
      : mineCount === 5
        ? '5 Minas · 4 Casas Seguras'
        : '7 Minas · 3 Casas Seguras';

  const entries: MinesEntryWindow[] = [];
  for (let i = 0; i < 4; i++) {
    let sec = currentSec;
    let offset = 30;
    let attempts = 0;
    do {
      const r = Math.min(0.99999999, Math.max(0, randomFn()));
      offset = 20 + Math.floor(r * 35 * 60);
      sec = (currentSec + offset) % SECONDS_PER_DAY;
      attempts++;
    } while (usedSec.has(sec) && attempts < 25);
    usedSec.add(sec);

    entries.push({
      id: `mines-${nowMs}-${i}-${sec}`,
      timeString: formatTimeHMS(sec),
      secondsOfDay: sec,
      targetTimestampMs: nowMs + offset * 1000,
      riskLabel,
    });
  }

  entries.sort((a, b) => a.targetTimestampMs - b.targetTimestampMs);

  return {
    mineCount,
    safeIndices,
    entries,
  };
}
