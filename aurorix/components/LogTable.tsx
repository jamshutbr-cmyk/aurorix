
import React from 'react';
import { LogEntry, LogType } from '../types';
import { LOG_COLORS, LOG_ICONS } from '../constants';
import { AlertTriangle, MapPin, Search } from 'lucide-react';

interface LogTableProps {
  logs: LogEntry[];
  search: string;
}

const getCategoryName = (type: LogType) => {
  switch (type) {
    case LogType.CHAT: return 'ЧАТ';
    case LogType.COMMAND: return 'КОМАНДА';
    case LogType.DEATH: return 'СМЕРТЬ';
    case LogType.JOIN_LEAVE: return 'СЕССИЯ';
    case LogType.TRADE: return 'ОБМЕН';
    case LogType.PVP: return 'БИТВА';
    case LogType.MODERATION: return 'ОХРАНА';
    case LogType.BLOCK_INTERACT: return 'МИР';
    default: return type;
  }
};

const LogTable: React.FC<LogTableProps> = ({ logs, search }) => {
  return (
    <div className="w-full overflow-x-auto custom-scrollbar">
      <table className="w-full text-left border-separate border-spacing-0">
        <thead>
          <tr className="bg-white/[0.01] text-slate-500 text-[9px] uppercase font-black tracking-[0.2em] border-b border-white/5">
            <th className="px-6 py-5 w-24 border-b border-white/5">ВРЕМЯ</th>
            <th className="px-6 py-5 w-64 border-b border-white/5">ИГРОК</th>
            <th className="px-6 py-5 w-40 border-b border-white/5">КАТЕГОРИЯ</th>
            <th className="px-6 py-5 border-b border-white/5">ДЕЙСТВИЕ</th>
            <th className="px-6 py-5 w-32 text-right border-b border-white/5">ЛОКАЦИЯ</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.03]">
          {logs.length > 0 ? logs.map((log) => (
            <tr key={log.id} className="hover:bg-blue-600/[0.04] transition-all group duration-300">
              <td className="px-6 py-4 whitespace-nowrap text-xs font-mono text-slate-500 group-hover:text-blue-400 transition-colors">
                {log.timestamp}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="absolute inset-0 bg-blue-500/10 blur-lg rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <img 
                      src={`https://api.dicebear.com/7.x/pixel-art/svg?seed=${log.player}`} 
                      className="relative w-10 h-10 rounded-lg bg-slate-900 border border-white/10 shadow-lg transition-transform group-hover:scale-105"
                      alt="skin"
                    />
                  </div>
                  <span className="font-bold text-sm text-slate-200 group-hover:text-white transition-colors tracking-tight">{log.player}</span>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-widest bg-black/50 border border-white/5 ${LOG_COLORS[log.type]}`}>
                  <span className="opacity-80 scale-110">{LOG_ICONS[log.type]}</span>
                  {getCategoryName(log.type)}
                </div>
              </td>
              <td className="px-6 py-4">
                <div className="flex items-center gap-3">
                  {log.status === 'warning' && <AlertTriangle size={14} className="text-amber-500 flex-shrink-0" />}
                  <span className="font-medium text-[11px] leading-normal text-slate-400 group-hover:text-slate-200 transition-colors line-clamp-2 max-w-2xl font-mono">
                     {log.details}
                  </span>
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-right">
                <div className="inline-flex items-center gap-2 text-[10px] font-mono font-bold text-slate-600 group-hover:text-blue-500 transition-colors bg-white/5 px-2 py-1 rounded-md">
                  <MapPin size={12} className="opacity-40" />
                  {log.location}
                </div>
              </td>
            </tr>
          )) : (
            <tr>
              <td colSpan={5} className="py-32 text-center">
                <div className="flex flex-col items-center gap-4">
                  <div className="w-16 h-16 bg-white/[0.01] rounded-full border border-white/5 flex items-center justify-center">
                    <Search size={24} className="text-slate-800" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-black uppercase tracking-widest text-slate-700">Записи не найдены</p>
                  </div>
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
};

export default LogTable;
