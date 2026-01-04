
import React from 'react';
import { LogEntry, LogType } from '../types';
import { Activity, MessageSquare, Terminal, Users } from 'lucide-react';

interface StatsCardsProps {
  logs: LogEntry[];
}

const StatsCards: React.FC<StatsCardsProps> = ({ logs }) => {
  const stats = {
    commands: logs.filter(l => l.type === LogType.COMMAND).length,
    chats: logs.filter(l => l.type === LogType.CHAT).length,
    joins: logs.filter(l => l.type === LogType.JOIN_LEAVE).length,
    uniquePlayers: new Set(logs.map(l => l.player)).size
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="glass p-5 rounded-2xl border-white/5 flex items-center gap-5 transition-transform hover:-translate-y-1">
        <div className="w-12 h-12 bg-blue-600/10 rounded-xl flex items-center justify-center text-blue-500 border border-blue-600/20">
          <Terminal size={20} />
        </div>
        <div>
          <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Команды</p>
          <p className="text-xl font-black text-white">{stats.commands.toLocaleString()}</p>
        </div>
      </div>

      <div className="glass p-5 rounded-2xl border-white/5 flex items-center gap-5 transition-transform hover:-translate-y-1">
        <div className="w-12 h-12 bg-emerald-600/10 rounded-xl flex items-center justify-center text-emerald-500 border border-emerald-600/20">
          <MessageSquare size={20} />
        </div>
        <div>
          <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Сообщения</p>
          <p className="text-xl font-black text-white">{stats.chats.toLocaleString()}</p>
        </div>
      </div>

      <div className="glass p-5 rounded-2xl border-white/5 flex items-center gap-5 transition-transform hover:-translate-y-1">
        <div className="w-12 h-12 bg-amber-600/10 rounded-xl flex items-center justify-center text-amber-500 border border-amber-600/20">
          <Activity size={20} />
        </div>
        <div>
          <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest">События</p>
          <p className="text-xl font-black text-white">{stats.joins.toLocaleString()}</p>
        </div>
      </div>

      <div className="glass p-5 rounded-2xl border-white/5 flex items-center gap-5 transition-transform hover:-translate-y-1">
        <div className="w-12 h-12 bg-indigo-600/10 rounded-xl flex items-center justify-center text-indigo-500 border border-indigo-600/20">
          <Users size={20} />
        </div>
        <div>
          <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Игроков</p>
          <p className="text-xl font-black text-white">{stats.uniquePlayers}</p>
        </div>
      </div>
    </div>
  );
};

export default StatsCards;
