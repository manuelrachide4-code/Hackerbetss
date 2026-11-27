import { ArrowUpRight, Check, Copy, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import type { BotDefinition, SignalEntry } from '../types/bot';
import { BotImage } from './BotImage';

interface BotCardProps {
  bot: BotDefinition;
  latestSignal: SignalEntry | null;
  isSelected: boolean;
  onOpenPortal: () => void;
  onGenerateSingle: () => void;
}

export function BotCard({
  bot,
  latestSignal,
  isSelected,
  onOpenPortal,
  onGenerateSingle,
}: BotCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyLatest = async () => {
    if (!latestSignal) return;
    try {
      await navigator.clipboard.writeText(latestSignal.timeString);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <article
      data-testid={`bot-card-${bot.id}`}
      className={`flex flex-col rounded-xl bg-[#111827] border transition-colors duration-150 overflow-hidden ${
        isSelected ? bot.accentBorderClass : 'border-slate-800 hover:border-slate-700'
      }`}
    >
      <button
        type="button"
        onClick={onOpenPortal}
        aria-label={`Abrir site do ${bot.name}`}
        className="group relative aspect-[4/3] w-full bg-[#0D131F] overflow-hidden border-b border-slate-800/80 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
      >
        <BotImage
          bot={bot}
          className="w-full h-full transition-transform duration-200 group-hover:scale-[1.02]"
        />
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#111827] via-[#111827]/50 to-transparent pointer-events-none" />
      </button>

      <div className="flex flex-1 flex-col justify-between p-5 gap-4">
        <div>
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-base sm:text-lg font-semibold text-white tracking-tight min-w-0">
              <button
                type="button"
                onClick={onOpenPortal}
                className="text-left hover:text-sky-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded truncate max-w-full block"
              >
                {bot.name}
              </button>
            </h2>
            <span className={`text-xs font-medium whitespace-nowrap shrink-0 ${bot.accentClass}`}>
              Moçambique
            </span>
          </div>

          <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
            <span>{bot.gameLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">HH:MM:SS</span>
          </div>

          <p className="mt-2.5 text-sm text-slate-300 leading-relaxed">
            {bot.subtitle}
          </p>
        </div>

        <div className="pt-4 border-t border-slate-800/90">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-xs text-slate-400">Último Horário Gerado</div>
              <div
                data-testid={`bot-latest-time-${bot.id}`}
                className="mt-0.5 font-mono-tabular text-2xl font-bold tracking-tight text-white"
              >
                {latestSignal ? latestSignal.timeString : '--:--:--'}
              </div>
              <div className="mt-0.5 text-xs text-slate-400">
                {latestSignal ? latestSignal.windowLabel : 'Nenhum sinal gerado'}
              </div>
            </div>

            {latestSignal && (
              <button
                type="button"
                onClick={handleCopyLatest}
                aria-label={`Copiar horário ${latestSignal.timeString} de ${bot.name}`}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                    <span>Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copiar</span>
                  </>
                )}
              </button>
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onOpenPortal}
              aria-label={`Abrir ${bot.name} e escolher casa de apostas`}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
            >
              <span>Abrir Bot</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onGenerateSingle}
              aria-label={`Gerar horário rápido para ${bot.name}`}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-sm font-semibold text-white bg-slate-800 hover:bg-slate-700 border border-slate-700/80 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Gerar</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
