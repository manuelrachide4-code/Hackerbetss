import { Menu, RefreshCw } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { AviatorCandleModule } from './components/AviatorCandleModule';
import { BotCard } from './components/BotCard';
import { BotPortalView } from './components/BotPortalView';
import { GeneratorPanel } from './components/GeneratorPanel';
import { JetXFlightModule } from './components/JetXFlightModule';
import { MinesMatrixModule } from './components/MinesMatrixModule';
import { NavigatorRadarModule } from './components/NavigatorRadarModule';
import { Sidebar, type NavSection } from './components/Sidebar';
import { MOZAMBIQUE_BOOKMAKERS } from './data/bookmakers';
import { BOT_MAP, BOTS } from './data/bots';
import type {
  AviatorCandleTile,
  Bookmaker,
  BotId,
  GeneratorConfig,
  JetXFlightPoint,
  MinesCountOption,
  MinesMatrixState,
  NavigatorRadarPoint,
  SignalEntry,
} from './types/bot';
import {
  formatTimeFromDate,
  generateAviatorCandleGrid,
  generateJetXFlightPoints,
  generateMinesMatrix,
  generateNavigatorRadarPoints,
  generateRandomSignals,
  validateGeneratorConfig,
} from './utils/timeGenerator';

const ALL_BOT_IDS: BotId[] = ['aviator', 'jetx', 'navigator', 'mines'];

function createInitialSeedSignals(nowMs: number): SignalEntry[] {
  let seed = 0.23;
  const seededRandom = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };

  return generateRandomSignals({
    botIds: ALL_BOT_IDS,
    countPerBot: 1,
    windowMode: 'next15',
    nowMs,
    randomFn: seededRandom,
  });
}

interface ModulesState {
  aviatorGrid: { highCandles: AviatorCandleTile[]; mixedCandles: AviatorCandleTile[] };
  jetxPoints: JetXFlightPoint[];
  navigatorPoints: NavigatorRadarPoint[];
  minesMatrix: MinesMatrixState;
}

function createInitialModulesState(nowMs: number): ModulesState {
  let seed = 0.37;
  const seeded = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  return {
    aviatorGrid: generateAviatorCandleGrid({ nowMs, randomFn: seeded }),
    jetxPoints: generateJetXFlightPoints({ count: 6, nowMs, randomFn: seeded }),
    navigatorPoints: generateNavigatorRadarPoints({ count: 8, nowMs, randomFn: seeded }),
    minesMatrix: generateMinesMatrix({ mineCount: 3, nowMs, randomFn: seeded }),
  };
}

function readUrlBotState(): { botId: BotId | null; bookmaker: Bookmaker | null } {
  try {
    const params = new URLSearchParams(window.location.search);
    const botParam = params.get('bot');
    const casaParam = params.get('casa');
    const botId: BotId | null =
      botParam === 'aviator' ||
      botParam === 'jetx' ||
      botParam === 'navigator' ||
      botParam === 'mines'
        ? botParam
        : null;
    const bookmaker =
      botId && casaParam
        ? MOZAMBIQUE_BOOKMAKERS.find((b) => b.id === casaParam) ?? null
        : null;
    return { botId, bookmaker };
  } catch {
    return { botId: null, bookmaker: null };
  }
}

export default function App() {
  const initialRoute = readUrlBotState();
  const [signals, setSignals] = useState<SignalEntry[]>(() => {
    const now = Date.now();
    const base = createInitialSeedSignals(now);
    if (initialRoute.botId && initialRoute.bookmaker) {
      const bookmakerBatch = generateRandomSignals({
        botIds: [initialRoute.botId],
        countPerBot: 4,
        windowMode: 'next15',
        nowMs: now,
        bookmakerId: initialRoute.bookmaker.id,
        bookmakerName: initialRoute.bookmaker.name,
      });
      return [...bookmakerBatch, ...base.filter((s) => s.botId !== initialRoute.botId)];
    }
    return base;
  });
  const [modules, setModules] = useState<ModulesState>(() =>
    createInitialModulesState(Date.now())
  );
  const [portalBotId, setPortalBotId] = useState<BotId | null>(initialRoute.botId);
  const [selectedBookmaker, setSelectedBookmaker] = useState<Bookmaker | null>(
    initialRoute.bookmaker
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [config, setConfig] = useState<GeneratorConfig>({
    botSelection: 'all',
    count: 2,
    windowMode: 'next15',
    customStart: '12:00',
    customEnd: '14:00',
  });

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const onPopState = () => {
      const next = readUrlBotState();
      setPortalBotId(next.botId);
      setSelectedBookmaker(next.bookmaker);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const syncUrl = (botId: BotId | null, bookmaker: Bookmaker | null) => {
    try {
      const url = new URL(window.location.href);
      if (botId) {
        url.searchParams.set('bot', botId);
        if (bookmaker) {
          url.searchParams.set('casa', bookmaker.id);
        } else {
          url.searchParams.delete('casa');
        }
      } else {
        url.searchParams.delete('bot');
        url.searchParams.delete('casa');
      }
      window.history.pushState({}, '', url.toString());
    } catch {
      // Ignore history errors
    }
  };

  const handleOpenBotPortal = (botId: BotId) => {
    setPortalBotId(botId);
    setSelectedBookmaker(null);
    setMobileMenuOpen(false);
    syncUrl(botId, null);
    window.scrollTo(0, 0);
  };

  const handleSelectBookmaker = (bookmaker: Bookmaker) => {
    if (!portalBotId) return;
    setSelectedBookmaker(bookmaker);
    syncUrl(portalBotId, bookmaker);
    handleGenerateBatch([portalBotId], bookmaker);
    window.scrollTo(0, 0);
  };

  const handleResetBookmaker = () => {
    if (!portalBotId) return;
    setSelectedBookmaker(null);
    syncUrl(portalBotId, null);
    window.scrollTo(0, 0);
  };

  const handleBackToDashboard = () => {
    setPortalBotId(null);
    setSelectedBookmaker(null);
    syncUrl(null, null);
    window.scrollTo(0, 0);
  };

  const currentTimeFormatted = useMemo(
    () => formatTimeFromDate(new Date(nowMs)),
    [nowMs]
  );

  const latestByBot = useMemo<Record<BotId, SignalEntry | null>>(() => {
    const map: Record<BotId, SignalEntry | null> = {
      aviator: null,
      jetx: null,
      navigator: null,
      mines: null,
    };
    for (const signal of signals) {
      const existing = map[signal.botId];
      if (!existing || signal.createdAtMs >= existing.createdAtMs) {
        map[signal.botId] = signal;
      }
    }
    return map;
  }, [signals]);

  const nextUpcomingSignal = useMemo(() => {
    const upcoming = signals
      .filter((s) => s.targetTimestampMs >= nowMs - 15_000)
      .sort((a, b) => a.targetTimestampMs - b.targetTimestampMs);
    return upcoming[0] ?? null;
  }, [signals, nowMs]);

  const handleSidebarNav = (next: NavSection) => {
    if (next === 'all') {
      handleBackToDashboard();
      return;
    }
    handleOpenBotPortal(next);
  };

  const handleGenerateBatch = (
    overrideBotIds?: BotId[],
    bookmakerOverride?: Bookmaker | null
  ) => {
    const validationError = overrideBotIds ? null : validateGeneratorConfig(config);
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setErrorMessage(null);
    const botIds: BotId[] =
      overrideBotIds ??
      (config.botSelection === 'all' ? ALL_BOT_IDS : [config.botSelection]);

    const countPerBot = overrideBotIds ? (bookmakerOverride ? 4 : 1) : config.count;

    const generated = generateRandomSignals({
      botIds,
      countPerBot,
      windowMode: config.windowMode,
      customStart: config.customStart,
      customEnd: config.customEnd,
      nowMs: Date.now(),
      bookmakerId: bookmakerOverride?.id,
      bookmakerName: bookmakerOverride?.name,
    });

    setSignals((prev) => {
      if (!overrideBotIds && config.botSelection === 'all') {
        return generated;
      }
      const remaining = prev.filter((item) => !botIds.includes(item.botId));
      return [...generated, ...remaining];
    });

    if (!overrideBotIds) {
      const targetNow = Date.now();
      setModules((prev) => ({
        aviatorGrid: botIds.includes('aviator')
          ? generateAviatorCandleGrid({ nowMs: targetNow })
          : prev.aviatorGrid,
        jetxPoints: botIds.includes('jetx')
          ? generateJetXFlightPoints({ count: 6, nowMs: targetNow })
          : prev.jetxPoints,
        navigatorPoints: botIds.includes('navigator')
          ? generateNavigatorRadarPoints({ count: 8, nowMs: targetNow })
          : prev.navigatorPoints,
        minesMatrix: botIds.includes('mines')
          ? generateMinesMatrix({
              mineCount: prev.minesMatrix.mineCount,
              nowMs: targetNow,
            })
          : prev.minesMatrix,
      }));
    }
  };

  const handleRegenerateStation = (
    botId: BotId,
    mineCountOverride?: MinesCountOption
  ) => {
    const targetNow = Date.now();
    setModules((prev) => ({
      aviatorGrid:
        botId === 'aviator'
          ? generateAviatorCandleGrid({ nowMs: targetNow })
          : prev.aviatorGrid,
      jetxPoints:
        botId === 'jetx'
          ? generateJetXFlightPoints({ count: 6, nowMs: targetNow })
          : prev.jetxPoints,
      navigatorPoints:
        botId === 'navigator'
          ? generateNavigatorRadarPoints({ count: 8, nowMs: targetNow })
          : prev.navigatorPoints,
      minesMatrix:
        botId === 'mines'
          ? generateMinesMatrix({
              mineCount: mineCountOverride ?? prev.minesMatrix.mineCount,
              nowMs: targetNow,
            })
          : prev.minesMatrix,
    }));
  };

  if (portalBotId) {
    const activeBot = BOT_MAP[portalBotId];
    return (
      <BotPortalView
        bot={activeBot}
        selectedBookmaker={selectedBookmaker}
        currentTimeFormatted={currentTimeFormatted}
        nowMs={nowMs}
        aviatorGrid={modules.aviatorGrid}
        jetxPoints={modules.jetxPoints}
        navigatorPoints={modules.navigatorPoints}
        minesMatrix={modules.minesMatrix}
        botSignals={signals.filter((s) => s.botId === portalBotId)}
        onBackToDashboard={handleBackToDashboard}
        onSelectBookmaker={handleSelectBookmaker}
        onResetBookmaker={handleResetBookmaker}
        onRegenerateStation={(mineCount) =>
          handleRegenerateStation(portalBotId, mineCount)
        }
        onGenerateBatchSignals={() =>
          handleGenerateBatch([portalBotId], selectedBookmaker)
        }
      />
    );
  }

  return (
    <div className="min-h-screen flex bg-[#0B111E] text-slate-100">
      <Sidebar
        activeNav="all"
        onSelectNav={handleSidebarNav}
        currentTimeFormatted={currentTimeFormatted}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-[#0B111E]/95 backdrop-blur border-b border-slate-800/90 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 sm:gap-8">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menu lateral"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            <div className="flex items-center gap-2 text-sm min-w-0 truncate">
              <span className="hidden sm:inline font-medium text-slate-400 whitespace-nowrap">
                AeroSignal
              </span>
              <span className="hidden sm:inline text-slate-600" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-white truncate">
                Visão Geral dos Bots
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleGenerateBatch()}
            className="inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold text-slate-950 bg-slate-100 hover:bg-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Atualizar Sinais</span>
          </button>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1440px] w-full mx-auto space-y-6">
          <section className="rounded-xl bg-[#111827] border border-slate-800/90 px-5 py-5 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-medium text-sky-400">
                <span>Moçambique</span>
                <span aria-hidden="true" className="text-slate-600">·</span>
                <span className="text-slate-400">Operação em HH:MM:SS</span>
              </div>
              <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
                Central de Bots Aviator, JetX, Navigator e Mines
              </h1>
              <p className="mt-1.5 text-sm text-slate-400 max-w-2xl">
                Selecione um módulo para escolher sua casa de apostas em Moçambique e acompanhar as janelas sincronizadas em horas, minutos e segundos.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 shrink-0 border-t lg:border-t-0 pt-4 lg:pt-0 border-slate-800/80 lg:pl-6 lg:border-l">
              <div>
                <div className="text-xs text-slate-400">Relógio Local</div>
                <div className="font-mono-tabular text-xl font-semibold text-white">
                  {currentTimeFormatted}
                </div>
              </div>
              <div className="h-9 w-px bg-slate-800 hidden sm:block" aria-hidden="true" />
              <div>
                <div className="text-xs text-slate-400">Próxima Entrada</div>
                <div className="font-mono-tabular text-xl font-semibold text-sky-400">
                  {nextUpcomingSignal ? nextUpcomingSignal.timeString : '--:--:--'}
                </div>
              </div>
            </div>
          </section>

          <section
            aria-label="Cartões dos bots"
            className="grid gap-5 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4"
          >
            {BOTS.map((bot) => (
              <BotCard
                key={bot.id}
                bot={bot}
                latestSignal={latestByBot[bot.id]}
                isSelected={false}
                onOpenPortal={() => handleOpenBotPortal(bot.id)}
                onGenerateSingle={() => handleGenerateBatch([bot.id])}
              />
            ))}
          </section>

          <section aria-labelledby="bot-stations-heading" className="space-y-4">
            <div>
              <h2
                id="bot-stations-heading"
                className="font-display text-lg font-semibold text-white"
              >
                Estações por Bot
              </h2>
              <p className="mt-0.5 text-sm text-slate-400">
                Velas coloridas para Aviator, trajetória orbital para JetX, bússola polar para Navigator e matriz 5×5 para Mines.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
              <AviatorCandleModule
                highCandles={modules.aviatorGrid.highCandles}
                mixedCandles={modules.aviatorGrid.mixedCandles}
                onRegenerate={() => handleRegenerateStation('aviator')}
              />
              <JetXFlightModule
                points={modules.jetxPoints}
                nowMs={nowMs}
                onRegenerate={() => handleRegenerateStation('jetx')}
              />
              <NavigatorRadarModule
                points={modules.navigatorPoints}
                nowMs={nowMs}
                onRegenerate={() => handleRegenerateStation('navigator')}
              />
              <MinesMatrixModule
                matrix={modules.minesMatrix}
                onRegenerate={(mineCount) =>
                  handleRegenerateStation('mines', mineCount)
                }
              />
            </div>
          </section>

          <GeneratorPanel
            config={config}
            currentBatch={signals}
            errorMessage={errorMessage}
            onChangeConfig={(next) => {
              setErrorMessage(null);
              setConfig(next);
            }}
            onGenerate={() => handleGenerateBatch()}
          />
        </main>
      </div>
    </div>
  );
}
