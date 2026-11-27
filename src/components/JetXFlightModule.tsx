import { Check, Copy, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { BOT_MAP } from '../data/bots';
import type { JetXFlightPoint } from '../types/bot';
import { BotImage } from './BotImage';

interface JetXFlightModuleProps {
  points: JetXFlightPoint[];
  nowMs: number;
  onRegenerate: () => void;
}

export function JetXFlightModule({
  points,
  nowMs,
  onRegenerate,
}: JetXFlightModuleProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const jetxBot = BOT_MAP.jetx;

  const activePoint =
    points.find((p) => p.id === selectedId) ??
    points.find((p) => p.targetTimestampMs >= nowMs) ??
    points[0] ??
    null;

  const nextLaunch =
    points.find((p) => p.targetTimestampMs >= nowMs) ?? points[0] ?? null;

  const secondsUntilNext = nextLaunch
    ? Math.max(0, Math.round((nextLaunch.targetTimestampMs - nowMs) / 1000))
    : 0;
  const progressPct = nextLaunch
    ? Math.min(100, Math.max(6, Math.round(((1800 - Math.min(1800, secondsUntilNext)) / 1800) * 100)))
    : 0;

  const handleSelectAndCopy = async (point: JetXFlightPoint) => {
    setSelectedId(point.id);
    try {
      await navigator.clipboard.writeText(point.timeString);
      setCopiedId(point.id);
      window.setTimeout(() => {
        setCopiedId((curr) => (curr === point.id ? null : curr));
      }, 1400);
    } catch {
      setCopiedId(null);
    }
  };

  const chartPoints = points.map((p, idx) => {
    const x = 28 + (idx / Math.max(1, points.length - 1)) * 284;
    const y = p.intensity === 'apex' ? 28 : p.intensity === 'boost' ? 62 : 96;
    return { ...p, x, y };
  });

  const polylinePath = chartPoints.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPath =
    chartPoints.length > 0
      ? `M 28,118 L ${chartPoints.map((p) => `${p.x},${p.y}`).join(' L ')} L ${chartPoints[chartPoints.length - 1].x},118 Z`
      : '';

  return (
    <section
      aria-labelledby="jetx-flight-heading"
      data-testid="jetx-flight-module"
      className="rounded-xl bg-[#111827] border border-slate-800 overflow-hidden flex flex-col"
    >
      <div className="bg-[#161F30] border-b border-slate-800 px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <BotImage
            bot={jetxBot}
            compact
            className="w-8 h-8 rounded-md border border-slate-700 shrink-0"
          />
          <div className="min-w-0">
            <h3
              id="jetx-flight-heading"
              className="font-display text-sm font-bold text-white whitespace-nowrap"
            >
              JetX · Trajetória
            </h3>
            <p className="text-[11px] text-slate-400 whitespace-nowrap">
              Curva e janelas HH:MM:SS
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onRegenerate}
          aria-label="Gerar nova rota do JetX"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Nova Rota</span>
        </button>
      </div>

      <div className="p-4 flex-1 flex flex-col gap-4">
        <div className="rounded-lg bg-[#0B111E] border border-slate-800 p-3">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="text-slate-400">Próxima Janela</span>
            <span className="font-mono-tabular font-semibold text-amber-300">
              {nextLaunch ? nextLaunch.timeString : '--:--:--'}
            </span>
          </div>

          <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-amber-400 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="mt-3">
            <svg
              viewBox="0 0 340 130"
              className="w-full h-32 overflow-visible"
              role="img"
              aria-label="Gráfico de trajetória de horários JetX"
            >
              <defs>
                <linearGradient id="jetxAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              <line x1="20" y1="30" x2="320" y2="30" stroke="#1E293B" strokeDasharray="3 3" />
              <line x1="20" y1="64" x2="320" y2="64" stroke="#1E293B" strokeDasharray="3 3" />
              <line x1="20" y1="98" x2="320" y2="98" stroke="#1E293B" strokeDasharray="3 3" />

              {areaPath && <path d={areaPath} fill="url(#jetxAreaGrad)" />}
              {polylinePath && (
                <polyline
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={polylinePath}
                />
              )}

              {chartPoints.map((pt) => {
                const isSelected = activePoint?.id === pt.id;
                const fill =
                  pt.intensity === 'apex'
                    ? '#FBBF24'
                    : pt.intensity === 'boost'
                      ? '#F59E0B'
                      : '#94A3B8';
                return (
                  <g key={pt.id}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isSelected ? 7 : 5}
                      fill={fill}
                      stroke="#0B111E"
                      strokeWidth="2"
                      className="cursor-pointer"
                      onClick={() => handleSelectAndCopy(pt)}
                    />
                  </g>
                );
              })}
            </svg>
          </div>

          {activePoint && (
            <div className="mt-1 pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <span className="text-slate-300">
                Alvo <strong className="text-amber-300">{activePoint.targetBand}</strong>
              </span>
              <span className="font-mono-tabular font-semibold text-white">
                {activePoint.timeString}
              </span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2" data-testid="jetx-points-list">
          {points.map((point) => {
            const isSelected = activePoint?.id === point.id;
            const isCopied = copiedId === point.id;
            return (
              <button
                key={point.id}
                type="button"
                onClick={() => handleSelectAndCopy(point)}
                aria-label={`Copiar horário JetX ${point.timeString} (${point.targetBand})`}
                className={`flex items-center justify-between px-3 py-2.5 rounded-lg border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                  isSelected
                    ? 'bg-amber-500/15 border-amber-400/50 text-white'
                    : 'bg-[#0B111E] border-slate-800 hover:border-slate-700 text-slate-200'
                }`}
              >
                <div className="min-w-0">
                  <div className="font-mono-tabular text-sm font-semibold text-white">
                    {point.timeString}
                  </div>
                  <div className="text-[11px] text-amber-300/90 truncate">
                    {point.targetBand}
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
          <span>6 pontos ordenados por hora</span>
          <span>Clique para copiar</span>
        </div>
      </div>
    </section>
  );
}
