
export enum LogType {
  CHAT = 'CHAT',
  COMMAND = 'COMMAND',
  DEATH = 'DEATH',
  TRADE = 'TRADE',
  JOIN_LEAVE = 'JOIN_LEAVE',
  BLOCK_INTERACT = 'BLOCK_INTERACT',
  PVP = 'PVP',
  MODERATION = 'MODERATION'
}

export interface LogEntry {
  id: string;
  timestamp: string;
  date: string; // YYYY-MM-DD
  player: string;
  type: LogType;
  details: string;
  location?: string;
  status?: 'success' | 'warning' | 'error';
}

export interface ServerStats {
  onlinePlayers: number;
  maxPlayers: number;
  tps: number;
  uptime: string;
  ramUsage: number;
}

export type LogsByDate = Record<string, LogEntry[]>;
