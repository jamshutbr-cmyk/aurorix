
import React, { useState, useMemo } from 'react';
import { 
  Search, ShieldCheck, Lock, Upload, LogOut, FileText, 
  ChevronLeft, Calendar, ChevronRight, Zap, UserPlus, 
  Monitor, LayoutGrid, Activity, X, PanelLeftClose, PanelLeftOpen,
  Eye, Filter
} from 'lucide-react';
import { LogEntry, LogType, LogsByDate } from './types';
import { parseLogFile } from './services/logParser';
import LogTable from './components/LogTable';
import StatsCards from './components/StatsCards';

const ENTRIES_PER_PAGE = 15; 
const ADMIN_KEY = 'aurorix2025';

const App: React.FC = () => {
  const [logsByDate, setLogsByDate] = useState<LogsByDate>({});
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [quickFilter, setQuickFilter] = useState<'NONE' | 'GAMEMODE' | 'CONNECTIONS' | 'CREATIVE' | 'DEATHS'>('NONE');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [search, setSearch] = useState('');
  const [view, setView] = useState<'public' | 'admin'>('public');
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [password, setPassword] = useState('');

  const availableDates = useMemo(() => 
    Object.keys(logsByDate).sort((a, b) => b.localeCompare(a)), 
    [logsByDate]
  );

  const currentLogs = useMemo(() => {
    if (!selectedDate) return [];
    let logs = logsByDate[selectedDate] || [];
    
    if (quickFilter === 'GAMEMODE') {
      logs = logs.filter(log => log.details.toLowerCase().includes('gamemode'));
    } else if (quickFilter === 'CONNECTIONS') {
      logs = logs.filter(log => log.type === LogType.JOIN_LEAVE);
    } else if (quickFilter === 'CREATIVE') {
      logs = logs.filter(log => log.details.toLowerCase().includes('creative'));
    } else if (quickFilter === 'DEATHS') {
      logs = logs.filter(log => log.type === LogType.DEATH);
    }

    if (search) {
      logs = logs.filter(log => 
        log.player.toLowerCase().includes(search.toLowerCase()) ||
        log.details.toLowerCase().includes(search.toLowerCase())
      );
    }

    return logs;
  }, [selectedDate, logsByDate, search, quickFilter]);

  const totalPages = Math.max(1, Math.ceil(currentLogs.length / ENTRIES_PER_PAGE));
  const paginatedLogs = useMemo(() => {
    const start = (currentPage - 1) * ENTRIES_PER_PAGE;
    return currentLogs.slice(start, start + ENTRIES_PER_PAGE);
  }, [currentLogs, currentPage]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    try {
      const newLogsByDate = { ...logsByDate };
      for (let i = 0; i < files.length; i++) {
        const parsed = await parseLogFile(files[i]);
        if (parsed.length > 0) {
          const date = parsed[0].date;
          
          // Получаем существующие ID для этой даты, чтобы избежать дублей
          const existingLogs = newLogsByDate[date] || [];
          const existingIds = new Set(existingLogs.map(l => l.id));
          
          // Фильтруем только новые уникальные записи
          const uniqueNewLogs = parsed.filter(log => !existingIds.has(log.id));
          
          if (uniqueNewLogs.length > 0) {
            newLogsByDate[date] = [...existingLogs, ...uniqueNewLogs].sort((a, b) => b.timestamp.localeCompare(a.timestamp));
          }
        }
      }
      setLogsByDate(newLogsByDate);
      if (Object.keys(newLogsByDate).length > 0 && !selectedDate) setSelectedDate(Object.keys(newLogsByDate)[0]);
    } catch (err) { alert("Ошибка загрузки"); }
  };

  if (view === 'admin') {
    return (
      <div className="min-h-screen bg-[#050507] flex items-center justify-center p-6">
        <div className="w-full max-w-md glass p-8 rounded-[1.5rem] border-white/10 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 to-indigo-600"></div>
          {!isAdminAuthenticated ? (
            <div className="space-y-6">
              <div className="text-center">
                <h2 className="text-xl font-bold text-white mb-1 uppercase tracking-tighter">Вход</h2>
                <p className="text-slate-500 text-[10px] uppercase font-bold tracking-widest">Персонал Aurorix</p>
              </div>
              <form onSubmit={(e) => { e.preventDefault(); if (password === ADMIN_KEY) setIsAdminAuthenticated(true); else alert('Отказ в доступе'); }} className="space-y-4">
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
                  <input 
                    type="password" 
                    placeholder="Пароль"
                    className="w-full bg-white/5 border border-white/10 p-4 pl-12 rounded-xl text-white outline-none focus:border-blue-500 transition-all font-mono text-base"
                    onChange={e => setPassword(e.target.value)}
                  />
                </div>
                <button className="w-full bg-blue-600 hover:bg-blue-500 text-white py-4 rounded-xl font-bold text-xs uppercase tracking-widest transition-all">Войти</button>
              </form>
              <button onClick={() => setView('public')} className="w-full text-slate-500 hover:text-white text-[10px] uppercase font-bold tracking-widest transition-colors">Отмена</button>
            </div>
          ) : (
            <div className="text-center space-y-6">
              <div className="w-20 h-20 bg-blue-600/10 rounded-2xl flex items-center justify-center mx-auto border border-blue-600/20">
                <Upload size={32} className="text-blue-500" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white mb-1 uppercase">Загрузка</h2>
                <p className="text-slate-500 text-xs px-4">Загрузите файлы .log или .gz. Система автоматически отсеет дубликаты.</p>
              </div>
              <label className="block px-4">
                <input type="file" className="hidden" multiple onChange={handleFileUpload} />
                <div className="bg-white text-black px-6 py-4 rounded-xl font-bold text-xs uppercase tracking-widest cursor-pointer hover:scale-[1.02] transition-transform text-center">Выбрать логи</div>
              </label>
              <div className="flex justify-center gap-6 border-t border-white/5 pt-6">
                <button onClick={() => setView('public')} className="text-blue-500 text-[10px] font-bold uppercase tracking-widest">К логам</button>
                <button onClick={() => setIsAdminAuthenticated(false)} className="text-red-500 text-[10px] font-bold uppercase tracking-widest">Выход</button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#050507]">
      {/* Шапка (уменьшена высота) */}
      <header className="h-16 glass border-b border-white/5 flex items-center justify-between px-8 sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <div className="bg-blue-600 p-2 rounded-lg glow-blue">
            <ShieldCheck size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tighter text-white">AURORIX <span className="text-blue-500 uppercase">Control</span></h1>
          </div>
        </div>
        
        <div className="hidden md:flex items-center gap-8">
          <div className="flex flex-col items-end">
             <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Статус</span>
             <span className="text-xs font-bold text-slate-400">Сервер активен</span>
          </div>
          <button onClick={() => setView('admin')} className="flex items-center gap-2 bg-white/5 hover:bg-white/10 px-4 py-2 rounded-lg border border-white/10 transition-all text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-white">
            <Upload size={14} /> Управление
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Боковая панель (уменьшена ширина) */}
        <aside className={`glass border-r border-white/5 transition-all duration-300 flex flex-col ${isSidebarOpen ? 'w-72' : 'w-20'}`}>
          <div className="p-4 flex items-center justify-between border-b border-white/5">
            {isSidebarOpen && <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Календарь</span>}
            <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-white/5 rounded-lg transition-colors text-slate-400">
              {isSidebarOpen ? <PanelLeftClose size={20} /> : <PanelLeftOpen size={20} />}
            </button>
          </div>
          <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-2">
            {availableDates.length > 0 ? availableDates.map(date => (
              <button 
                key={date}
                onClick={() => { setSelectedDate(date); setCurrentPage(1); }}
                className={`w-full flex items-center gap-4 p-3 rounded-xl transition-all group ${selectedDate === date ? 'bg-blue-600 text-white glow-blue' : 'hover:bg-white/5 text-slate-400 border border-transparent'}`}
              >
                <Calendar size={18} className={selectedDate === date ? 'text-white' : 'text-blue-500'} />
                {isSidebarOpen && (
                  <div className="flex flex-col items-start text-left">
                    <span className="text-xs font-bold tracking-tight">{date}</span>
                    <span className="text-[9px] opacity-60 uppercase font-black">{logsByDate[date].length} событий</span>
                  </div>
                )}
              </button>
            )) : (
              <div className="flex flex-col items-center justify-center h-40 text-slate-700">
                <FileText size={32} className="mb-2 opacity-20" />
                {isSidebarOpen && <span className="text-[10px] uppercase font-bold text-center">Нет логов</span>}
              </div>
            )}
          </div>
        </aside>

        {/* Основной контент (уменьшены отступы) */}
        <main className="flex-1 overflow-y-auto custom-scrollbar">
          <div className="p-6 lg:p-8 max-w-[1800px] mx-auto space-y-6">
            
            {/* Панель фильтров (компактнее) */}
            <div className="glass p-3 rounded-2xl flex flex-col xl:flex-row items-center gap-4 shadow-xl">
              <div className="flex items-center gap-1 p-1 bg-black/40 rounded-xl border border-white/5 w-full xl:w-auto overflow-x-auto no-scrollbar">
                {[
                  { id: 'NONE', label: 'Все', icon: <LayoutGrid size={14} /> },
                  { id: 'GAMEMODE', label: 'Режимы', icon: <Monitor size={14} /> },
                  { id: 'CONNECTIONS', label: 'Входы', icon: <UserPlus size={14} /> },
                  { id: 'CREATIVE', label: 'Креатив', icon: <Zap size={14} /> },
                  { id: 'DEATHS', label: 'Смерти', icon: <Activity size={14} /> }
                ].map(f => (
                  <button 
                    key={f.id}
                    onClick={() => { setQuickFilter(f.id as any); setCurrentPage(1); }}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all whitespace-nowrap ${quickFilter === f.id ? 'bg-blue-600 text-white' : 'text-slate-500 hover:text-white hover:bg-white/5'}`}
                  >
                    {f.icon} {f.label}
                  </button>
                ))}
              </div>

              <div className="relative flex-1 w-full">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
                <input 
                  type="text" 
                  placeholder="Поиск по нику или команде..."
                  className="w-full bg-black/40 border border-white/10 text-xs py-3 pl-11 pr-4 rounded-xl focus:border-blue-500 outline-none transition-all placeholder:text-slate-700 text-white"
                  value={search}
                  onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
                />
              </div>

              <div className="flex items-center gap-4 bg-black/40 px-4 py-2 rounded-xl border border-white/5 min-w-[150px] justify-between">
                <button disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)} className="p-1 hover:text-blue-500 disabled:opacity-10 transition-colors"><ChevronLeft size={20} /></button>
                <span className="text-xs font-bold text-white tabular-nums">{currentPage} <span className="text-slate-700 mx-1">/</span> {totalPages}</span>
                <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)} className="p-1 hover:text-blue-500 disabled:opacity-10 transition-colors"><ChevronRight size={20} /></button>
              </div>
            </div>

            {/* Статистика */}
            {selectedDate && <StatsCards logs={logsByDate[selectedDate]} />}

            {/* Таблица */}
            <div className="relative overflow-hidden rounded-3xl border border-white/5 shadow-2xl bg-[#08080A]">
              <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500/30 to-transparent"></div>
              <LogTable logs={paginatedLogs} search={search} />
            </div>

            {/* Пейджинг снизу */}
            {totalPages > 1 && (
              <div className="flex justify-center gap-2 py-6 overflow-x-auto no-scrollbar">
                {Array.from({length: Math.min(totalPages, 12)}, (_, i) => {
                  const p = i + 1;
                  return (
                    <button 
                      key={p}
                      onClick={() => setCurrentPage(p)}
                      className={`min-w-[40px] h-10 rounded-lg text-[10px] font-bold transition-all border ${currentPage === p ? 'bg-blue-600 text-white border-blue-500 glow-blue' : 'bg-white/5 text-slate-500 hover:text-white border-white/10'}`}
                    >
                      {p}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
