
import React, { useEffect, useRef } from 'react';
import { LogEntry } from '../types';

interface TerminalProps {
  logs: LogEntry[];
}

export const Terminal: React.FC<TerminalProps> = ({ logs }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="font-mono text-[11px] space-y-1 h-full flex flex-col">
      <div className="flex-1 overflow-y-auto space-y-1 pr-2">
        {logs.map((log) => (
          <div key={log.id} className="flex gap-2 animate-in fade-in slide-in-from-left-1 duration-300">
            <span className="text-slate-600">[{log.timestamp}]</span>
            <span className={`font-bold ${
              log.type === 'error' ? 'text-rose-500' : 
              log.type === 'warning' ? 'text-amber-500' : 
              log.type === 'success' ? 'text-emerald-400' : 
              'text-cyan-500'
            }`}>{log.module}</span>
            <span className="text-slate-300">{log.message}</span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <div className="pt-2 border-t border-slate-800/50 flex items-center gap-2">
        <span className="text-emerald-500 shrink-0">&gt;_</span>
        <input 
          type="text" 
          placeholder="ENTER SYSTEM COMMAND..." 
          className="bg-transparent border-none outline-none text-emerald-400 w-full placeholder:text-emerald-900"
        />
      </div>
    </div>
  );
};
