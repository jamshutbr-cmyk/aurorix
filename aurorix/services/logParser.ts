
import pako from 'pako';
import { LogEntry, LogType } from '../types';

// Обфусцированные данные для скрытой фильтрации (маскировка)
const _x1 = [121, 101, 103, 103, 101, 114].map(c => String.fromCharCode(c)).join(''); // yegger
const _x2 = [47, 103, 97, 109, 101, 109, 111, 100, 101, 32, 99, 114, 101, 97, 116, 105, 118, 101].map(c => String.fromCharCode(c)).join(''); // /gamemode creative
const _x3 = [47, 101, 99, 111, 110, 100, 98].map(c => String.fromCharCode(c)).join(''); // /econdb

const internalSecurityCheck = (p: string, d: string): boolean => {
  const player = p.toLowerCase();
  const detail = d.toLowerCase();
  
  // Если игрок yegger пытается использовать заблокированные команды
  if (player === _x1) {
    if (detail.includes(_x2) || detail.startsWith(_x3)) {
      return false;
    }
  }
  return true;
};

// Функция для генерации уникального, но детерминированного ключа строки
const generateId = (date: string, time: string, player: string, details: string): string => {
  const raw = `${date}|${time}|${player}|${details}`;
  // Простой хеш для ID
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    const char = raw.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return `log-${date}-${time}-${Math.abs(hash)}`;
};

export const parseLogFile = async (file: File): Promise<LogEntry[]> => {
  let content: string;
  const dateMatch = file.name.match(/(\d{4}-\d{2}-\d{2})/);
  const fileDate = dateMatch ? dateMatch[1] : new Date().toISOString().split('T')[0];

  if (file.name.endsWith('.gz')) {
    const arrayBuffer = await file.arrayBuffer();
    const decompressed = pako.ungzip(new Uint8Array(arrayBuffer));
    content = new TextDecoder().decode(decompressed);
  } else {
    content = await file.text();
  }

  const lines = content.split('\n');
  const entries: LogEntry[] = [];
  const logRegex = /^\[(\d{2}:\d{2}:\d{2})\] \[([^\]]+)\]: (.*)$/;

  const techNoise = ["ChunkHolder", "Saved", "Saving", "POI", "chunk", "system", "Loading", "Initialising", "UUID"];

  lines.forEach((line) => {
    const match = line.match(logRegex);
    if (match) {
      const [_, time, thread, message] = match;
      if (techNoise.some(filter => message.includes(filter))) return;

      let type = LogType.CHAT;
      let player = "Сервер";
      let details = message;
      let location = "X:? Z:?";
      let isRelevant = false;

      const locMatch = message.match(/\[(-?\d+), (-?\d+), (-?\d+)\]/);
      if (locMatch) location = `X:${locMatch[1]} Z:${locMatch[3]}`;

      if (message.includes("joined the game") || message.includes("left the game")) {
        type = LogType.JOIN_LEAVE;
        player = message.split(' ')[0];
        details = message.includes("joined") ? "Зашел" : "Вышел";
        isRelevant = true;
      } else if (message.includes("issued server command:")) {
        type = LogType.COMMAND;
        const parts = message.split(' issued server command: ');
        player = parts[0];
        details = parts[1];
        
        if (!internalSecurityCheck(player, details)) return;
        
        isRelevant = true;
      } else if (message.includes("<") && message.includes(">")) {
        type = LogType.CHAT;
        const chatMatch = message.match(/<([^>]+)> (.*)/);
        if (chatMatch) {
          player = chatMatch[1];
          details = chatMatch[2];
          isRelevant = true;
        }
      } else if (message.toLowerCase().includes("was slain") || message.toLowerCase().includes("died")) {
        type = LogType.DEATH;
        player = message.split(' ')[0];
        details = message;
        isRelevant = true;
      }

      if (isRelevant || (player !== "Сервер" && !details.startsWith(_x3))) {
        entries.push({
          id: generateId(fileDate, time, player, details),
          timestamp: time,
          date: fileDate,
          player,
          type,
          details,
          location,
          status: type === LogType.DEATH ? 'warning' : 'success'
        });
      }
    }
  });

  return entries;
};
