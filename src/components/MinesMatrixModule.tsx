import { Check, Copy, Gem, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { BOT_MAP } from '../data/bots';
import type { MinesCountOption, MinesEntryWindow, MinesMatrixState } from '../types/bot';
import { BotImage } from './BotImage';

interface MinesMatrixModuleProps {
  matrix: MinesMatrixState;
  onRegenerate: (mineCount: MinesCountOption) => void;
}

const MINE_COUNTS: MinesCountOption[] = [3, 5, 7];

export function MinesMatrixModule({
  matrix,
  onRegenerate,
}: MinesMatrixModuleProps) {
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const minesBot = BOT_MAP.mines;

  const activeEntry =
    matrix.entries.find((e) => e.id === selectedEntryId) ?? matrix.entries[0] ?? null;

  const safeSet = new Set(matrix.safeIndices);

  const handleSelectAndCopy = async (entry: MinesEntryWindow) => {
    setSelectedEntryId(entry.id);
    try {
      await navigator.clipboard.writeText(entry.timeString);
      setCopiedId(entry.id);
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === entry.id ? null : curr));
      }, 1400);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <section
      aria-labelledby="mines-matrix-heading"
      data-testid="mines-matrix-module"
      className="rounded-xl bg-[#111827] border border-slate-800 overflow-hidden flex flex-col"
    >
      <div className="bg-[#161F30] border-b border-slate-800 px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <BotImage
            bot={minesBot}
            compact
            className="w-8 h-8 rounded-md border border-slate-700 shrink-0"
          />
          <div className="min-w-0">
            <h3
              id="mines-matrix-heading"
              className="font-display text-sm font-bold text-white whitespace-nowrap"
            >
              Mines · Matriz 5×5
            </h3>
            <p className="text-[11px] text-slate-400 whitespace-nowrap">
              Casas seguras e HH:MM:SS
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onRegenerate(matrix.mineCount)}
          aria-label="Gerar nova matriz do Mines"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Nova Matriz</span>
        </button>
      </div>

      <div className="p-4 flex-1 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-slate-300">
            Minas na Grade
          </span>
          <div
            role="group"
            aria-label="Selecionar quantidade de minas"
            className="flex items-center gap-1 p-1 rounded-lg bg-[#0B111E] border border-slate-800"
          >
            {MINE_COUNTS.map((count) => {
              const active = matrix.mineCount === count;
              return (
                <button
                  key={count}
                  type="button"
                  onClick={() => onRegenerate(count)}
                  aria-pressed={active}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                    active
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {count} Minas
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-lg bg-[#0B111E] border border-slate-800 p-3">
          <div
            className="grid grid-cols-5 gap-1.5 max-w-[240px] mx-auto"
            role="grid"
            aria-label={`Tabuleiro Mines 5 por 5 com ${matrix.safeIndices.length} casas seguras`}
            data-testid="mines-grid-5x5"
          >
            {Array.from({ length: 25 }, (_, idx) => {
              const isSafe = safeSet.has(idx);
              const row = Math.floor(idx / 5) + 1;
              const col = (idx % 5) + 1;
              return (
                <div
                  key={idx}
                  role="gridcell"
                  aria-label={`Linha ${row} Coluna ${col}: ${isSafe ? 'Casa segura' : 'Neutra'}`}
                  data-safe={isSafe ? 'true' : 'false'}
                  className={`aspect-square rounded-md flex items-center justify-center border transition-colors ${
                    isSafe
                      ? 'bg-emerald-500/20 border-emerald-400/75 text-emerald-300'
                      : 'bg-[#111827] border-slate-800/90 text-slate-600'
                  }`}
                >
                  {isSafe ? (
                    <Gem className="w-4 h-4 text-emerald-300" aria-hidden="true" />
                  ) : (
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-700" aria-hidden="true" />
                  )}
                </div>
              );
            })}
          </div>

          {activeEntry && (
            <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <span className="text-emerald-300 font-medium">{activeEntry.riskLabel}</span>
              <span className="font-mono-tabular font-semibold text-white">
                {activeEntry.timeString}
              </span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2" data-testid="mines-entries-list">
          {matrix.entries.map((entry) => {
            const isSelected = activeEntry?.id === entry.id;
            const isCopied = copiedId === entry.id;
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => handleSelectAndCopy(entry)}
                aria-label={`Copiar horário Mines ${entry.timeString}`}
                className={`flex items-center justify-between px-3 py-2.5 rounded-lg border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${
                  isSelected
                    ? 'bg-emerald-500/15 border-emerald-400/50 text-white'
                    : 'bg-[#0B111E] border-slate-800 hover:border-slate-700 text-slate-200'
                }`}
              >
                <div className="min-w-0">
                  <div className="font-mono-tabular text-sm font-semibold text-white">
                    {entry.timeString}
                  </div>
                  <div className="text-[11px] text-emerald-300/90 truncate">
                    {matrix.safeIndices.length} estrelas · {matrix.mineCount} minas
                  </div>
                </div>
                {isCopied ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-auto pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
          <span>
            {matrix.safeIndices.length} casas seguras · {matrix.mineCount} minas
          </span>
          <span>Clique para copiar</span>
        </div>
      </div>
    </section>
  );
}
