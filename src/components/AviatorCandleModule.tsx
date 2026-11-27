import { BookOpen, Check, RefreshCw, X } from 'lucide-react';
import { useState } from 'react';
import { BOT_MAP } from '../data/bots';
import type { AviatorCandleTile, CandleTierColor } from '../types/bot';
import { BotImage } from './BotImage';

interface AviatorCandleModuleProps {
  highCandles: AviatorCandleTile[];
  mixedCandles: AviatorCandleTile[];
  onRegenerate: () => void;
}

const TILE_COLOR_CLASSES: Record<CandleTierColor, string> = {
  pink: 'bg-[#EC0D5A] hover:bg-[#FF1F6D] text-white',
  purple: 'bg-[#7D0A9D] hover:bg-[#9314B8] text-white',
  blue: 'bg-[#0284FF] hover:bg-[#2395FF] text-white',
};

export function AviatorCandleModule({
  highCandles,
  mixedCandles,
  onRegenerate,
}: AviatorCandleModuleProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [manualOpen, setManualOpen] = useState(false);
  const aviatorBot = BOT_MAP.aviator;

  const handleCopyTile = async (tile: AviatorCandleTile) => {
    try {
      await navigator.clipboard.writeText(tile.timeString);
      setCopiedId(tile.id);
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === tile.id ? null : curr));
      }, 1300);
    } catch {
      setCopiedId(null);
    }
  };

  const renderTileButton = (tile: AviatorCandleTile, bandDesc: string) => {
    const isCopied = copiedId === tile.id;
    return (
      <button
        key={tile.id}
        type="button"
        onClick={() => handleCopyTile(tile)}
        aria-label={`Copiar horário ${tile.timeString} (${bandDesc})`}
        className={`h-10 rounded-md font-mono-tabular text-[13px] sm:text-sm font-semibold tracking-tight transition-transform active:scale-[0.98] flex items-center justify-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${TILE_COLOR_CLASSES[tile.tierColor]}`}
      >
        {isCopied ? (
          <>
            <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="text-xs font-sans">Copiado</span>
          </>
        ) : (
          <span>{tile.timeString}</span>
        )}
      </button>
    );
  };

  return (
    <section
      aria-labelledby="aviator-candles-heading"
      data-testid="aviator-candle-module"
      className="rounded-xl bg-[#05070C] border border-slate-800 overflow-hidden flex flex-col"
    >
      <div className="bg-[#181C26] border-b border-slate-800 px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <BotImage
            bot={aviatorBot}
            compact
            className="w-8 h-8 rounded-md border border-slate-700 shrink-0"
          />
          <div className="min-w-0">
            <h3
              id="aviator-candles-heading"
              className="font-display text-sm font-bold text-white whitespace-nowrap"
            >
              Aviator · Velas
            </h3>
            <p className="text-[11px] text-slate-400 whitespace-nowrap">
              30 horários HH:MM:SS
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setManualOpen((v) => !v)}
            aria-expanded={manualOpen}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-200 hover:text-white hover:bg-slate-800 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Manual</span>
          </button>

          <button
            type="button"
            onClick={onRegenerate}
            aria-label="Gerar novas velas do Aviator"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold text-white bg-[#EC0D5A] hover:bg-[#FF1F6D] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-300"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Atualizar</span>
          </button>
        </div>
      </div>

      {manualOpen && (
        <div
          role="region"
          aria-label="Manual da grade Aviator"
          className="bg-[#0E131E] border-b border-slate-800 px-4 py-3 text-xs text-slate-300 space-y-1.5"
        >
          <div className="flex items-center justify-between">
            <span className="font-semibold text-white">Como usar a Grade de Velas</span>
            <button
              type="button"
              onClick={() => setManualOpen(false)}
              aria-label="Fechar manual"
              className="p-1 rounded text-slate-400 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
          <p>
            O bloco superior exibe 12 horários de entrada para <strong className="text-pink-400">Velas de 2.00X a 5.00X</strong>. O bloco inferior organiza 18 horários coloridos por faixa para <strong className="text-sky-400">Velas de 1.50X a 3.50X</strong>.
          </p>
          <p className="text-slate-400">
            Clique em qualquer bloco <span className="font-mono-tabular text-slate-200">HH:MM:SS</span> para copiar imediatamente.
          </p>
        </div>
      )}

      <div className="p-4 space-y-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2.5 mb-3">
            <span className="h-px flex-1 bg-slate-600/80" aria-hidden="true" />
            <span className="font-display text-sm font-bold text-white text-center whitespace-nowrap">
              Velas de 2.00X (A) 5.00X
            </span>
            <span className="h-px flex-1 bg-slate-600/80" aria-hidden="true" />
          </div>

          <div
            className="grid grid-cols-3 gap-2"
            data-testid="aviator-high-candles"
          >
            {highCandles.map((tile) => renderTileButton(tile, 'Vela 2.00X a 5.00X'))}
          </div>
        </div>

        <div>
          <div className="flex items-center gap-2.5 mb-3">
            <span className="h-px flex-1 bg-slate-600/80" aria-hidden="true" />
            <span className="font-display text-sm font-bold text-white text-center whitespace-nowrap">
              Velas de 1.50X (A) 3.50X
            </span>
            <span className="h-px flex-1 bg-slate-600/80" aria-hidden="true" />
          </div>

          <div
            className="grid grid-cols-3 gap-2"
            data-testid="aviator-mixed-candles"
          >
            {mixedCandles.map((tile) => renderTileButton(tile, 'Vela 1.50X a 3.50X'))}
          </div>
        </div>

        <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
          <span>Azul 1.50X · Roxo 2.00X · Rosa 3.50X+</span>
          <span>Toque para copiar</span>
        </div>
      </div>
    </section>
  );
}
