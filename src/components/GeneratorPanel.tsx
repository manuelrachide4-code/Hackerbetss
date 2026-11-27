import { AlertCircle, Check, Copy, Shuffle } from 'lucide-react';
import { useState } from 'react';
import { BOT_MAP, BOT_NAMES } from '../data/bots';
import type { BotId, GeneratorConfig, SignalEntry, TimeWindowMode } from '../types/bot';
import { formatSignalsForCopy, WINDOW_MODE_LABELS } from '../utils/timeGenerator';
import { BotImage } from './BotImage';

interface GeneratorPanelProps {
  config: GeneratorConfig;
  currentBatch: SignalEntry[];
  errorMessage: string | null;
  onChangeConfig: (next: GeneratorConfig) => void;
  onGenerate: () => void;
}

const BOT_OPTIONS: Array<{ value: BotId | 'all'; label: string }> = [
  { value: 'all', label: 'Todos' },
  { value: 'aviator', label: 'Aviator' },
  { value: 'jetx', label: 'JetX' },
  { value: 'navigator', label: 'Navigator' },
  { value: 'mines', label: 'Mines' },
];

const COUNT_OPTIONS = [1, 3, 5, 10];

const WINDOW_OPTIONS: TimeWindowMode[] = ['next15', 'next60', 'full24h', 'custom'];

export function GeneratorPanel({
  config,
  currentBatch,
  errorMessage,
  onChangeConfig,
  onGenerate,
}: GeneratorPanelProps) {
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
    if (currentBatch.length === 0) return;
    try {
      await navigator.clipboard.writeText(formatSignalsForCopy(currentBatch, BOT_NAMES));
      setCopiedAll(true);
      window.setTimeout(() => setCopiedAll(false), 1600);
    } catch {
      setCopiedAll(false);
    }
  };
  return (
    <section
      aria-labelledby="generator-heading"
      className="rounded-xl bg-[#111827] border border-slate-800 p-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-800/90">
        <div>
          <h2 id="generator-heading" className="font-display text-base font-semibold text-white">
            Configuração de Horários (HH:MM:SS)
          </h2>
          <p className="mt-0.5 text-sm text-slate-400">
            Selecione o módulo, o volume de entradas e o intervalo de tempo para calcular novos horários sincronizados.
          </p>
        </div>

        <button
          type="button"
          onClick={onGenerate}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
        >
          <Shuffle className="w-4 h-4" aria-hidden="true" />
          <span>Atualizar Horários</span>
        </button>
      </div>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        <div>
          <span className="block text-xs font-medium text-slate-300 mb-2">
            Bot de Destino
          </span>
          <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-3 gap-1 p-1 rounded-lg bg-[#0B111E] border border-slate-800">
            {BOT_OPTIONS.map((opt) => {
              const active = config.botSelection === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() =>
                    onChangeConfig({ ...config, botSelection: opt.value })
                  }
                  aria-pressed={active}
                  className={`px-3 py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                    active
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="block text-xs font-medium text-slate-300 mb-2">
            Quantidade por Bot
          </span>
          <div className="grid grid-cols-4 gap-1.5 p-1 rounded-lg bg-[#0B111E] border border-slate-800">
            {COUNT_OPTIONS.map((qty) => {
              const active = config.count === qty;
              return (
                <button
                  key={qty}
                  type="button"
                  onClick={() => onChangeConfig({ ...config, count: qty })}
                  aria-pressed={active}
                  aria-label={`Gerar ${qty} ${qty === 1 ? 'horário' : 'horários'} por bot`}
                  className={`px-3 py-2 rounded-md font-mono-tabular text-xs font-semibold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                    active
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {qty}
                </button>
              );
            })}
          </div>
        </div>

        <div className="md:col-span-2 xl:col-span-1">
          <span className="block text-xs font-medium text-slate-300 mb-2">
            Janela de Tempo
          </span>
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[#0B111E] border border-slate-800">
            {WINDOW_OPTIONS.map((mode) => {
              const active = config.windowMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onChangeConfig({ ...config, windowMode: mode })}
                  aria-pressed={active}
                  className={`px-3 py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                    active
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {WINDOW_MODE_LABELS[mode]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {config.windowMode === 'custom' && (
        <div className="mt-4 pt-4 border-t border-slate-800/80 flex flex-wrap items-end gap-4">
          <div>
            <label
              htmlFor="custom-start-time"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              Início da Janela (HH:MM)
            </label>
            <input
              id="custom-start-time"
              type="time"
              value={config.customStart}
              onChange={(e) =>
                onChangeConfig({ ...config, customStart: e.target.value })
              }
              className="px-3.5 py-2 rounded-lg bg-[#0B111E] border border-slate-700 text-sm font-mono-tabular text-white [color-scheme:dark] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            />
          </div>

          <div>
            <label
              htmlFor="custom-end-time"
              className="block text-xs font-medium text-slate-300 mb-1.5"
            >
              Fim da Janela (HH:MM)
            </label>
            <input
              id="custom-end-time"
              type="time"
              value={config.customEnd}
              onChange={(e) =>
                onChangeConfig({ ...config, customEnd: e.target.value })
              }
              className="px-3.5 py-2 rounded-lg bg-[#0B111E] border border-slate-700 text-sm font-mono-tabular text-white [color-scheme:dark] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            />
          </div>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="mt-4 flex items-center gap-2.5 rounded-lg border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-200"
        >
          <AlertCircle className="w-4 h-4 text-red-400 shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      {currentBatch.length > 0 && (
        <div className="mt-5 pt-4 border-t border-slate-800/80 space-y-3" data-testid="current-batch-panel">
          <div className="flex items-center justify-between gap-3">
            <div className="text-xs font-medium text-slate-300">
              Horários Atuais ({currentBatch.length})
            </div>
            <button
              type="button"
              onClick={handleCopyAll}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              {copiedAll ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                  <span>Copiados</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copiar Todos</span>
                </>
              )}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {currentBatch.map((signal) => {
              const bot = BOT_MAP[signal.botId];
              const isCopied = copiedId === signal.id;
              return (
                <button
                  key={signal.id}
                  type="button"
                  onClick={() => handleCopyOne(signal)}
                  aria-label={`Copiar horário ${signal.timeString} de ${bot.name}`}
                  className="flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg bg-[#0B111E] border border-slate-800 hover:border-slate-700 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <BotImage
                      bot={bot}
                      compact
                      className="w-7 h-7 rounded border border-slate-700/80 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-mono-tabular text-sm font-semibold text-white">
                        {signal.timeString}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {bot.name}
                      </div>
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
        </div>
      )}
    </section>
  );
}
