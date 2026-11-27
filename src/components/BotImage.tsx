import { useState } from 'react';
import { Compass, Gem, Plane, Rocket } from 'lucide-react';
import type { BotDefinition } from '../types/bot';

interface BotImageProps {
  bot: BotDefinition;
  className?: string;
  compact?: boolean;
}

export function BotImage({ bot, className = '', compact = false }: BotImageProps) {
  const [failed, setFailed] = useState(false);

  const renderFallbackIcon = () => {
    const iconClass = compact ? 'w-5 h-5' : 'w-10 h-10';
    if (bot.id === 'aviator') return <Plane className={`${iconClass} text-red-400`} aria-hidden="true" />;
    if (bot.id === 'jetx') return <Rocket className={`${iconClass} text-amber-400`} aria-hidden="true" />;
    if (bot.id === 'mines') return <Gem className={`${iconClass} text-emerald-400`} aria-hidden="true" />;
    return <Compass className={`${iconClass} text-sky-400`} aria-hidden="true" />;
  };

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 ${className}`}
        role="img"
        aria-label={bot.name}
      >
        {renderFallbackIcon()}
        {!compact && (
          <span className="mt-2 text-xs font-medium text-slate-300">{bot.name}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={bot.imageUrl}
      alt={`Ilustração de hardware do ${bot.name}`}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
