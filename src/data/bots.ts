import type { BotDefinition, BotId } from '../types/bot';

export const BOTS: BotDefinition[] = [
  {
    id: 'aviator',
    name: 'Bot Aviator',
    gameLabel: 'Aviator',
    subtitle: 'Leitura de velas e janelas exatas em HH:MM:SS para sessões Aviator.',
    imageUrl: '/src/assets/images/bot_aviator_1795773718490.jpg',
    accentHex: '#EF4444',
    accentClass: 'text-red-400',
    accentBorderClass: 'border-red-500/40',
    accentSoftBgClass: 'bg-red-500/10',
  },
  {
    id: 'jetx',
    name: 'Bot JetX',
    gameLabel: 'JetX',
    subtitle: 'Curva de trajetória e janelas operacionais em HH:MM:SS para JetX.',
    imageUrl: '/src/assets/images/bot_jetx_1795773718239.jpg',
    accentHex: '#F59E0B',
    accentClass: 'text-amber-400',
    accentBorderClass: 'border-amber-500/40',
    accentSoftBgClass: 'bg-amber-500/10',
  },
  {
    id: 'navigator',
    name: 'Navigator',
    gameLabel: 'Navigator · Aviator',
    subtitle: 'Bússola temporal dedicada a janelas sincronizadas Aviator em HH:MM:SS.',
    imageUrl: '/src/assets/images/bot_navigator_1795773718363.jpg',
    accentHex: '#38BDF8',
    accentClass: 'text-sky-400',
    accentBorderClass: 'border-sky-500/40',
    accentSoftBgClass: 'bg-sky-500/10',
  },
  {
    id: 'mines',
    name: 'Bot Mines',
    gameLabel: 'Mines',
    subtitle: 'Matriz tática 5×5 com casas seguras e horários de entrada em HH:MM:SS.',
    imageUrl: '/src/assets/images/bot_mines_1795775614373.jpg',
    accentHex: '#10B981',
    accentClass: 'text-emerald-400',
    accentBorderClass: 'border-emerald-500/40',
    accentSoftBgClass: 'bg-emerald-500/10',
  },
];

export const BOT_MAP: Record<BotId, BotDefinition> = {
  aviator: BOTS[0],
  jetx: BOTS[1],
  navigator: BOTS[2],
  mines: BOTS[3],
};

export const BOT_NAMES: Record<BotId, string> = {
  aviator: 'Bot Aviator',
  jetx: 'Bot JetX',
  navigator: 'Navigator',
  mines: 'Bot Mines',
};
