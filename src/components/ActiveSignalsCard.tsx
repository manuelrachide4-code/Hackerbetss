import { Check, Copy, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { BOT_MAP, BOT_NAMES } from '../data/bots';
import type { SignalEntry } from '../types/bot';
import { formatSignalsForCopy } from '../utils/timeGenerator';
import { BotImage } from './BotImage';

interface ActiveSignalsCardProps {
  signals: SignalEntry[];
  title: string;
  subtitle: string;
  emptyLabel: string;
  onGenerateNew: () => void;
}

export function ActiveSignalsCard({
  signals,
  title,
  subtitle,
  emptyLabel,
  onGenerateNew,
}: ActiveSignalsCardProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  const handleCopyOne = async (signal: SignalEntry) => {
    try {
      await navigator.clipboard.writeText(signal.timeString);
      setCopiedId(signal.id);
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === signal.id ? null : curr));
      }, 1400);
    } catch {
      setCopiedId(null);
    }
  };

  const handleCopyAll = async () => {
    if (signals.length === 0) return;
    try {
      await navigator.clipboard.writeText(formatSignalsForCopy(signals, BOT_NAMES));
      setCopiedAll(true);
      window.setTimeout(() => setCopiedAll(false), 1600);
    } catch {
      setCopiedAll(false);
    }
  };

  return (
    <section
      aria-labelledby="active-signals-heading"
      data-testid="active-signals-card"
      className="rounded-xl bg-[#111827] border border-slate-800 overflow-hidden"
    >
      <div className="p-5 border-b border-slate-800/90 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2
            id="active-signals-heading"
            className="font-display text-base font-semibold text-white"
          >
            {title}
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">{subtitle}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyAll}
            disabled={signals.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            {copiedAll ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <span>Copiados</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copiar Lista</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onGenerateNew}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Atualizar Sinais</span>
          </button>
        </div>
      </div>

      {signals.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm text-slate-300">{emptyLabel}</p>
          <button
            type="button"
            onClick={onGenerateNew}
            className="mt-4 inline-flex items-center justify-center px-4 py-2 rounded-lg text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
          >
            Gerar Horários HH:MM:SS
          </button>
        </div>
      ) : (
        <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3" data-testid="active-signals-grid">
          {signals.map((signal) => {
            const bot = BOT_MAP[signal.botId];
            const isCopied = copiedId === signal.id;
            return (
              <button
                key={signal.id}
                type="button"
                onClick={() => handleCopyOne(signal)}
                aria-label={`Copiar horário ${signal.timeString} de ${bot.name}`}
                className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg bg-[#0B111E] border border-slate-800 hover:border-slate-700 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <BotImage
                    bot={bot}
                    compact
                    className="w-9 h-9 rounded-md border border-slate-700/80 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="font-mono-tabular text-lg font-bold text-white leading-tight">
                      {signal.timeString}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-400 truncate">
                      {signal.bookmakerName ? `${signal.bookmakerName} · ` : ''}
                      {signal.windowLabel}
                    </div>
                  </div>
                </div>

                {isCopied ? (
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                ) : (
                  <Copy className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
