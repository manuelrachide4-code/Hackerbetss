import { Clock, Compass, Gem, LayoutGrid, Plane, Rocket, X } from 'lucide-react';
import type { BotId } from '../types/bot';
import { BOTS } from '../data/bots';
import { BotImage } from './BotImage';

export type NavSection = 'all' | BotId;

interface SidebarProps {
  activeNav: NavSection;
  onSelectNav: (nav: NavSection) => void;
  currentTimeFormatted: string;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeNav,
  onSelectNav,
  currentTimeFormatted,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const navItems: Array<{
    id: NavSection;
    label: string;
    sublabel: string;
    icon: typeof LayoutGrid;
  }> = [
    { id: 'all', label: 'Visão Geral', sublabel: '4 bots', icon: LayoutGrid },
    { id: 'aviator', label: 'Bot Aviator', sublabel: 'Aviator', icon: Plane },
    { id: 'jetx', label: 'Bot JetX', sublabel: 'JetX', icon: Rocket },
    { id: 'navigator', label: 'Navigator', sublabel: 'Aviator', icon: Compass },
    { id: 'mines', label: 'Bot Mines', sublabel: 'Mines', icon: Gem },
  ];

  const handleSelect = (id: NavSection) => {
    onSelectNav(id);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-[#0F172A] border-r border-slate-800/90 px-4 py-5">
      <div>
        <div className="flex items-center justify-between px-2 pb-6 border-b border-slate-800/80">
          <span className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0">
            AeroSignal
          </span>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Fechar menu lateral"
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Navegação de bots" className="mt-5 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                  isActive
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                <span className="text-[11px] text-slate-500 shrink-0 ml-2">
                  {item.sublabel}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="mt-7 pt-5 border-t border-slate-800/80">
          <p className="px-2 text-xs font-medium text-slate-400 mb-3">
            Unidades Ativas
          </p>
          <div className="space-y-2.5">
            {BOTS.map((bot) => (
              <button
                key={bot.id}
                type="button"
                onClick={() => handleSelect(bot.id)}
                className={`w-full flex items-center gap-3 p-2 rounded-lg text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                  activeNav === bot.id
                    ? 'bg-slate-800/90 text-white'
                    : 'hover:bg-slate-800/40 text-slate-300'
                }`}
              >
                <BotImage
                  bot={bot}
                  compact
                  className="w-10 h-10 rounded-md shrink-0 border border-slate-700/80"
                />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-100 truncate">
                    {bot.name}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    {bot.gameLabel}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-800/80 px-2">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <Clock className="w-3.5 h-3.5 shrink-0 text-slate-400" aria-hidden="true" />
          <span>Horário Local</span>
        </div>
        <div
          className="mt-1 font-mono-tabular text-xl font-semibold tracking-tight text-white"
          data-testid="live-clock"
        >
          {currentTimeFormatted}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[260px] shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[260px] max-w-[80vw] h-full">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
