import { ArrowRight, Search } from 'lucide-react';
import { useState } from 'react';
import {
  filterBookmakers,
  MOZAMBIQUE_BOOKMAKERS,
  type BookmakerFilterTab,
} from '../data/bookmakers';
import type { Bookmaker, BotDefinition } from '../types/bot';
import { BotImage } from './BotImage';

interface BookmakerSelectorProps {
  bot: BotDefinition;
  onSelectBookmaker: (bookmaker: Bookmaker) => void;
}

export function BookmakerSelector({
  bot,
  onSelectBookmaker,
}: BookmakerSelectorProps) {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<BookmakerFilterTab>('all');

  const filtered = filterBookmakers(MOZAMBIQUE_BOOKMAKERS, query, tab, bot.id);

  const filterTabs: Array<{ id: BookmakerFilterTab; label: string }> = [
    { id: 'all', label: `Todas (${MOZAMBIQUE_BOOKMAKERS.length})` },
    { id: 'popular', label: 'Mais Populares' },
    { id: 'crash', label: `Compatível (${bot.gameLabel})` },
  ];

  return (
    <section
      aria-labelledby="bookmaker-step-heading"
      data-testid="bookmaker-selector"
      className="space-y-6"
    >
      <div className="rounded-xl bg-[#111827] border border-slate-800 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-center gap-4 min-w-0">
          <BotImage
            bot={bot}
            compact
            className="w-16 h-16 rounded-xl border border-slate-700 shrink-0"
          />
          <div className="min-w-0">
            <div className="text-xs font-medium text-sky-400">
              Passo 1 de 2 · Seleção Obrigatória
            </div>
            <h1
              id="bookmaker-step-heading"
              className="mt-1 font-display text-xl sm:text-2xl font-bold text-white tracking-tight [text-wrap:balance]"
            >
              Escolha a Casa de Apostas em Moçambique
            </h1>
            <p className="mt-1 text-sm text-slate-400 max-w-2xl">
              Antes de abrir o <strong className="text-slate-200">{bot.name}</strong>, selecione em qual casa de apostas moçambicana você vai utilizar os horários <span className="font-mono-tabular text-slate-300">HH:MM:SS</span>.
            </p>
          </div>
        </div>

        <div className="shrink-0 text-left md:text-right border-t md:border-t-0 pt-3 md:pt-0 border-slate-800">
          <div className="text-xs text-slate-400">Casas Disponíveis</div>
          <div className="font-mono-tabular text-xl font-bold text-white">
            {MOZAMBIQUE_BOOKMAKERS.length} · Moçambique
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <label htmlFor="bookmaker-search" className="sr-only">
            Buscar casa de apostas em Moçambique
          </label>
          <input
            id="bookmaker-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar casa (Elephant Bet, Placard, Premier Bet...)"
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#111827] border border-slate-800 text-sm text-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          />
        </div>

        <div
          role="group"
          aria-label="Filtrar casas de apostas"
          className="flex items-center gap-1 p-1 rounded-lg bg-[#111827] border border-slate-800 self-start sm:self-auto overflow-x-auto max-w-full"
        >
          {filterTabs.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                aria-pressed={active}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                  active
                    ? 'bg-slate-800 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl bg-[#111827] border border-slate-800 px-6 py-12 text-center">
          <p className="text-sm font-medium text-slate-200">
            Nenhuma casa de apostas encontrada para "{query}".
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setTab('all');
            }}
            className="mt-3 text-xs font-medium text-sky-400 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded"
          >
            Mostrar todas as casas de Moçambique
          </button>
        </div>
      ) : (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          data-testid="bookmakers-grid"
        >
          {filtered.map((house) => (
            <button
              key={house.id}
              type="button"
              onClick={() => onSelectBookmaker(house)}
              data-testid={`bookmaker-card-${house.id}`}
              aria-label={`Selecionar ${house.name} para abrir ${bot.name}`}
              className="group text-left rounded-xl bg-[#111827] border border-slate-800 hover:border-sky-400/60 hover:bg-[#141D2E] p-4 transition-colors duration-150 flex flex-col justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <div className="flex items-start gap-3.5">
                <div
                  className="w-11 h-11 rounded-lg flex items-center justify-center font-display text-sm font-bold text-slate-950 shrink-0"
                  style={{ backgroundColor: house.accentHex }}
                  aria-hidden="true"
                >
                  {house.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-base font-semibold text-white group-hover:text-sky-300 transition-colors truncate">
                    {house.name}
                  </h2>
                  <div className="mt-0.5 font-mono-tabular text-xs text-slate-400 truncate">
                    {house.domain}
                  </div>
                  <div className="mt-1 text-xs text-slate-400 truncate">
                    {house.operator}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-400">
                  Moçambique · MZN
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-sky-400 group-hover:text-sky-300 whitespace-nowrap">
                  <span>Abrir {bot.gameLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
