
import React from 'react';
import { 
  MessageSquare, 
  Terminal, 
  Skull, 
  Repeat, 
  LogIn, 
  ShieldAlert, 
  Sword, 
  Hammer
} from 'lucide-react';
import { LogType } from './types';

export const LOG_COLORS: Record<LogType, string> = {
  [LogType.CHAT]: 'text-blue-400',
  [LogType.COMMAND]: 'text-purple-400',
  [LogType.DEATH]: 'text-red-400',
  [LogType.TRADE]: 'text-green-400',
  [LogType.JOIN_LEAVE]: 'text-slate-400',
  [LogType.BLOCK_INTERACT]: 'text-amber-400',
  [LogType.PVP]: 'text-orange-400',
  [LogType.MODERATION]: 'text-rose-500',
};

export const LOG_ICONS: Record<LogType, React.ReactNode> = {
  [LogType.CHAT]: <MessageSquare size={14} />,
  [LogType.COMMAND]: <Terminal size={14} />,
  [LogType.DEATH]: <Skull size={14} />,
  [LogType.TRADE]: <Repeat size={14} />,
  [LogType.JOIN_LEAVE]: <LogIn size={14} />,
  [LogType.BLOCK_INTERACT]: <Hammer size={14} />,
  [LogType.PVP]: <Sword size={14} />,
  [LogType.MODERATION]: <ShieldAlert size={14} />,
};

export const MOCK_PLAYERS = [
  'AlexPro99', 'NightWatcher', 'Solaris', 'GamerGhost', 'LunarWitch',
  'CraftMaster', 'VoidWalker', 'Aurorix_Staff', 'ShadowBlade', 'EcoWarrior'
];
