import { ArrowLeft, ArrowRightLeft, ExternalLink, RefreshCw } from 'lucide-react';
import type {
  AviatorCandleTile,
  Bookmaker,
  BotDefinition,
  JetXFlightPoint,
  MinesCountOption,
  MinesMatrixState,
  NavigatorRadarPoint,
  SignalEntry,
} from '../types/bot';
import { ActiveSignalsCard } from './ActiveSignalsCard';
import { AviatorCandleModule } from './AviatorCandleModule';
import { BookmakerSelector } from './BookmakerSelector';
import { BotImage } from './BotImage';
import { JetXFlightModule } from './JetXFlightModule';
import { MinesMatrixModule } from './MinesMatrixModule';
import { NavigatorRadarModule } from './NavigatorRadarModule';

interface BotPortalViewProps {
  bot: BotDefinition;
  selectedBookmaker: Bookmaker | null;
  currentTimeFormatted: string;
  nowMs: number;
  aviatorGrid: { highCandles: AviatorCandleTile[]; mixedCandles: AviatorCandleTile[] };
  jetxPoints: JetXFlightPoint[];
  navigatorPoints: NavigatorRadarPoint[];
  minesMatrix: MinesMatrixState;
  botSignals: SignalEntry[];
  onBackToDashboard: () => void;
  onSelectBookmaker: (bookmaker: Bookmaker) => void;
  onResetBookmaker: () => void;
  onRegenerateStation: (mineCount?: MinesCountOption) => void;
  onGenerateBatchSignals: () => void;
}

export function BotPortalView({
  bot,
  selectedBookmaker,
  currentTimeFormatted,
  nowMs,
  aviatorGrid,
  jetxPoints,
  navigatorPoints,
  minesMatrix,
  botSignals,
  onBackToDashboard,
  onSelectBookmaker,
  onResetBookmaker,
  onRegenerateStation,
  onGenerateBatchSignals,
}: BotPortalViewProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[#070B14] text-slate-100" data-testid="bot-portal-view">
      <header className="sticky top-0 z-30 h-16 bg-[#0B111E]/95 backdrop-blur border-b border-slate-800/90 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium text-slate-200 bg-slate-800/90 hover:bg-slate-700 border border-slate-700/80 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Voltar ao Painel</span>
          </button>

          <div className="hidden sm:flex items-center gap-2 text-sm min-w-0 truncate">
            <span className="font-semibold text-white truncate">{bot.name}</span>
            {selectedBookmaker && (
              <>
                <span className="text-slate-600" aria-hidden="true">
                  /
                </span>
                <span className="text-sky-400 font-medium truncate">
                  {selectedBookmaker.name}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {selectedBookmaker ? (
            <>
              <button
                type="button"
                onClick={onResetBookmaker}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700/80 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <ArrowRightLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Trocar Casa</span>
              </button>

              <a
                href={selectedBookmaker.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
              >
                <span>Abrir {selectedBookmaker.name}</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </>
          ) : (
            <div className="font-mono-tabular text-sm font-semibold text-slate-300">
              {currentTimeFormatted}
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1440px] w-full mx-auto space-y-6">
        {!selectedBookmaker ? (
          <BookmakerSelector
            bot={bot}
            onSelectBookmaker={onSelectBookmaker}
          />
        ) : (
          <>
            <section
              aria-label="Resumo do bot e casa selecionada"
              className="rounded-xl bg-[#111827] border border-slate-800 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
            >
              <div className="flex items-center gap-4 min-w-0">
                <BotImage
                  bot={bot}
                  compact
                  className="w-16 h-16 rounded-xl border border-slate-700 shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span className="font-medium text-sky-400">
                      {selectedBookmaker.name}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular">{selectedBookmaker.domain}</span>
                    <span aria-hidden="true">·</span>
                    <span>Moçambique (MZN)</span>
                  </div>
                  <h1 className="mt-1 font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
                    {bot.name} — Operando na {selectedBookmaker.name}
                  </h1>
                  <p className="mt-0.5 text-sm text-slate-400">
                    Os horários sincronizados em <span className="font-mono-tabular text-slate-200">HH:MM:SS</span> abaixo operam para a sua sessão atual em {selectedBookmaker.name}.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-5 shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-800">
                <div>
                  <div className="text-xs text-slate-400">Relógio Local</div>
                  <div className="font-mono-tabular text-lg font-semibold text-white">
                    {currentTimeFormatted}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onRegenerateStation();
                    onGenerateBatchSignals();
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold text-slate-950 bg-slate-100 hover:bg-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  <RefreshCw className="w-4 h-4" aria-hidden="true" />
                  <span>Gerar Novos Horários</span>
                </button>
              </div>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-6 xl:col-span-5">
                {bot.id === 'aviator' && (
                  <AviatorCandleModule
                    highCandles={aviatorGrid.highCandles}
                    mixedCandles={aviatorGrid.mixedCandles}
                    onRegenerate={() => onRegenerateStation()}
                  />
                )}
                {bot.id === 'jetx' && (
                  <JetXFlightModule
                    points={jetxPoints}
                    nowMs={nowMs}
                    onRegenerate={() => onRegenerateStation()}
                  />
                )}
                {bot.id === 'navigator' && (
                  <NavigatorRadarModule
                    points={navigatorPoints}
                    nowMs={nowMs}
                    onRegenerate={() => onRegenerateStation()}
                  />
                )}
                {bot.id === 'mines' && (
                  <MinesMatrixModule
                    matrix={minesMatrix}
                    onRegenerate={(mineCount) => onRegenerateStation(mineCount)}
                  />
                )}
              </div>

              <div className="lg:col-span-6 xl:col-span-7 min-w-0">
                <ActiveSignalsCard
                  signals={botSignals}
                  title={`Horários Ativos · ${selectedBookmaker.name}`}
                  subtitle={`Janelas sincronizadas em HH:MM:SS para ${bot.name} na ${selectedBookmaker.name}.`}
                  emptyLabel={`Clique abaixo para carregar novos horários HH:MM:SS para ${bot.name}.`}
                  onGenerateNew={onGenerateBatchSignals}
                />
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
