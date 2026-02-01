
import React from 'react';

interface PanelProps {
  title: string;
  children: React.ReactNode;
  className?: string;
  icon?: React.ReactNode;
  headerAction?: React.ReactNode;
}

export const Panel: React.FC<PanelProps> = ({ title, children, className = '', icon, headerAction }) => {
  return (
    <div className={`glass-panel flex flex-col h-full rounded-lg overflow-hidden border border-slate-800 ${className}`}>
      <div className="flex items-center justify-between px-4 py-2 bg-slate-900/50 border-b border-slate-800">
        <div className="flex items-center gap-2">
          {icon && <span className="text-cyan-400">{icon}</span>}
          <h2 className="text-[10px] uppercase tracking-[0.2em] font-bold text-slate-400">{title}</h2>
        </div>
        {headerAction}
      </div>
      <div className="flex-1 overflow-auto p-4 relative">
        {children}
      </div>
    </div>
  );
};
