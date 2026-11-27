export type BotId = 'aviator' | 'jetx' | 'navigator' | 'mines';

export type TimeWindowMode = 'next15' | 'next60' | 'full24h' | 'custom';

export interface BotDefinition {
  id: BotId;
  name: string;
  gameLabel: string;
  subtitle: string;
  imageUrl: string;
  accentHex: string;
  accentClass: string;
  accentBorderClass: string;
  accentSoftBgClass: string;
}

export interface SignalEntry {
  id: string;
  botId: BotId;
  /** Formatted HH:MM:SS string */
  timeString: string;
  /** Seconds since midnight (0..86399) */
  secondsOfDay: number;
  /** Epoch ms for the scheduled target time (used for countdown/status) */
  targetTimestampMs: number;
  /** Window mode used when generating this signal */
  windowMode: TimeWindowMode;
  /** Window label in Portuguese */
  windowLabel: string;
  /** Epoch ms when signal was generated */
  createdAtMs: number;
  /** Optional Mozambique betting house selected for this signal */
  bookmakerId?: string;
  bookmakerName?: string;
}

export interface Bookmaker {
  id: string;
  name: string;
  initials: string;
  domain: string;
  url: string;
  operator: string;
  accentHex: string;
  popular: boolean;
  supportsAviator: boolean;
  supportsJetX: boolean;
  supportsMines: boolean;
}

export interface GeneratorConfig {
  botSelection: BotId | 'all';
  count: number;
  windowMode: TimeWindowMode;
  customStart: string;
  customEnd: string;
}

export type SignalStatusKind = 'upcoming' | 'active' | 'passed';

export interface SignalStatusInfo {
  kind: SignalStatusKind;
  label: string;
  deltaFormatted: string;
}

export type CandleTierColor = 'pink' | 'purple' | 'blue';

export interface AviatorCandleTile {
  id: string;
  timeString: string;
  secondsOfDay: number;
  group: 'high' | 'mixed';
  tierColor: CandleTierColor;
}

export interface JetXFlightPoint {
  id: string;
  timeString: string;
  secondsOfDay: number;
  targetTimestampMs: number;
  targetBand: string;
  intensity: 'base' | 'boost' | 'apex';
}

export interface NavigatorRadarPoint {
  id: string;
  timeString: string;
  secondsOfDay: number;
  targetTimestampMs: number;
  angleDeg: number;
  ring: 1 | 2 | 3;
  sectorLabel: string;
}

export type MinesCountOption = 3 | 5 | 7;

export interface MinesEntryWindow {
  id: string;
  timeString: string;
  secondsOfDay: number;
  targetTimestampMs: number;
  riskLabel: string;
}

export interface MinesMatrixState {
  mineCount: MinesCountOption;
  safeIndices: number[];
  entries: MinesEntryWindow[];
}
