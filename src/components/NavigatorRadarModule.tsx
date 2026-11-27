import { Check, Copy, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { BOT_MAP } from '../data/bots';
import type { NavigatorRadarPoint } from '../types/bot';
import { BotImage } from './BotImage';

interface NavigatorRadarModuleProps {
  points: NavigatorRadarPoint[];
  nowMs: number;
  onRegenerate: () => void;
}

export function NavigatorRadarModule({
  points,
  nowMs,
  onRegenerate,
}: NavigatorRadarModuleProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const navBot = BOT_MAP.navigator;

  const activePoint =
    points.find((p) => p.id === selectedId) ?? points[0] ?? null;

  const nowDate = new Date(nowMs);
  const currentMinuteAngle =
    ((nowDate.getMinutes() * 60 + nowDate.getSeconds()) / 3600) * 360;
  const handRad = ((currentMinuteAngle - 90) * Math.PI) / 180;
  const handX = 110 + Math.cos(handRad) * 84;
  const handY = 110 + Math.sin(handRad) * 84;

  const handleSelectAndCopy = async (point: NavigatorRadarPoint) => {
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

  return (
    <section
      aria-labelledby="navigator-radar-heading"
      data-testid="navigator-radar-module"
      className="rounded-xl bg-[#111827] border border-slate-800 overflow-hidden flex flex-col"
    >
      <div className="bg-[#161F30] border-b border-slate-800 px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <BotImage
            bot={navBot}
            compact
            className="w-8 h-8 rounded-md border border-slate-700 shrink-0"
          />
          <div className="min-w-0">
            <h3
              id="navigator-radar-heading"
              className="font-display text-sm font-bold text-white whitespace-nowrap"
            >
              Navigator · Bússola
            </h3>
            <p className="text-[11px] text-slate-400 whitespace-nowrap">
              Radar polar HH:MM:SS
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onRegenerate}
          aria-label="Recalibrar bússola do Navigator"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold text-slate-950 bg-sky-400 hover:bg-sky-300 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Recalibrar</span>
        </button>
      </div>

      <div className="p-4 flex-1 flex flex-col gap-4">
        <div className="rounded-lg bg-[#0B111E] border border-slate-800 p-3 flex flex-col items-center">
          <svg
            viewBox="0 0 220 220"
            className="w-44 h-44"
            role="img"
            aria-label="Radar polar de horários Navigator para Aviator"
          >
            <circle cx="110" cy="110" r="88" fill="none" stroke="#1E293B" strokeWidth="1" />
            <circle cx="110" cy="110" r="60" fill="none" stroke="#1E293B" strokeWidth="1" strokeDasharray="3 3" />
            <circle cx="110" cy="110" r="32" fill="none" stroke="#1E293B" strokeWidth="1" strokeDasharray="3 3" />

            <line x1="110" y1="18" x2="110" y2="202" stroke="#1E293B" strokeWidth="1" />
            <line x1="18" y1="110" x2="202" y2="110" stroke="#1E293B" strokeWidth="1" />

            <text x="110" y="13" textAnchor="middle" fill="#64748B" fontSize="9" fontFamily="JetBrains Mono">00m</text>
            <text x="209" y="113" textAnchor="middle" fill="#64748B" fontSize="9" fontFamily="JetBrains Mono">15m</text>
            <text x="110" y="216" textAnchor="middle" fill="#64748B" fontSize="9" fontFamily="JetBrains Mono">30m</text>
            <text x="11" y="113" textAnchor="middle" fill="#64748B" fontSize="9" fontFamily="JetBrains Mono">45m</text>

            <line
              x1="110"
              y1="110"
              x2={handX}
              y2={handY}
              stroke="#38BDF8"
              strokeOpacity="0.45"
              strokeWidth="1.5"
            />
            <circle cx="110" cy="110" r="3.5" fill="#38BDF8" />

            {points.map((pt) => {
              const rad = ((pt.angleDeg - 90) * Math.PI) / 180;
              const radius = pt.ring === 1 ? 32 : pt.ring === 2 ? 60 : 84;
              const cx = 110 + Math.cos(rad) * radius;
              const cy = 110 + Math.sin(rad) * radius;
              const isSelected = activePoint?.id === pt.id;
              return (
                <circle
                  key={pt.id}
                  cx={cx}
                  cy={cy}
                  r={isSelected ? 6.5 : 4.5}
                  fill={isSelected ? '#38BDF8' : '#0EA5E9'}
                  stroke="#0B111E"
                  strokeWidth="2"
                  className="cursor-pointer"
                  onClick={() => handleSelectAndCopy(pt)}
                />
              );
            })}
          </svg>

          {activePoint && (
            <div className="w-full mt-1 pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <span className="text-sky-300 font-medium">{activePoint.sectorLabel}</span>
              <span className="font-mono-tabular font-semibold text-white">
                {activePoint.timeString}
              </span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2" data-testid="navigator-points-list">
          {points.map((point) => {
            const isSelected = activePoint?.id === point.id;
            const isCopied = copiedId === point.id;
            return (
              <button
                key={point.id}
                type="button"
                onClick={() => handleSelectAndCopy(point)}
                aria-label={`Copiar horário Navigator ${point.timeString} (${point.sectorLabel})`}
                className={`flex items-center justify-between px-3 py-2 rounded-lg border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                  isSelected
                    ? 'bg-sky-500/15 border-sky-400/50 text-white'
                    : 'bg-[#0B111E] border-slate-800 hover:border-slate-700 text-slate-200'
                }`}
              >
                <div className="min-w-0">
                  <div className="font-mono-tabular text-xs sm:text-sm font-semibold text-white">
                    {point.timeString}
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">
                    {point.sectorLabel}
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
          <span>8 coordenadas na hora atual</span>
          <span>Toque para copiar</span>
        </div>
      </div>
    </section>
  );
}
