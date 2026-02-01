
import React, { useState, useEffect, useCallback } from 'react';
import { Panel } from './components/Panel.tsx';
import { Terminal } from './components/Terminal.tsx';
import { EvolutionEngine } from './components/EvolutionEngine.tsx';
import { Assistant } from './components/Assistant.tsx';
import { MotionRadar } from './components/MotionRadar.tsx';
import { EngineeringLab } from './components/EngineeringLab.tsx';
import { RemoteControl } from './components/RemoteControl.tsx';
import { Factory } from './components/Factory.tsx';
import { Debugger } from './components/Debugger.tsx';
import { GlobalNetwork } from './components/GlobalNetwork.tsx';
import { LogEntry, SystemStatus, SystemMode } from './types.ts';
import { INITIAL_LOGS } from './constants.tsx';

const App: React.FC = () => {
  const [logs, setLogs] = useState<LogEntry[]>(INITIAL_LOGS);
  const [mode, setMode] = useState<SystemMode>('AWAKE');
  const [isHandsFree, setIsHandsFree] = useState(false);
  const [globalBalance, setGlobalBalance] = useState(0.00);
  const [status, setStatus] = useState<SystemStatus>({
    cpu: 12,
    ram: 45,
    uptime: '00:00:00',
    connectivity: 'HYBRID',
    kernelVersion: 'OS_CON_26.5.0_AGI',
    scrapingRate: 142,
    lastBackup: 'Just now'
  });

  const addLog = useCallback((module: string, message: string, type: 'info' | 'success' | 'warning' | 'error' | 'debug') => {
    const newLog: LogEntry = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString([], { hour12: false }),
      module: module.toUpperCase(),
      message,
      type
    };
    setLogs(prev => [...prev.slice(-99), newLog]);
  }, []);

  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      const diff = Math.floor((Date.now() - startTime) / 1000);
      const h = Math.floor(diff / 3600).toString().padStart(2, '0');
      const m = Math.floor((diff % 3600) / 60).toString().padStart(2, '0');
      const s = (diff % 60).toString().padStart(2, '0');
      
      setStatus(prev => ({
        ...prev,
        uptime: `${h}:${m}:${s}`,
        cpu: mode === 'AWAKE' ? Math.floor(Math.random() * 20) + 15 : Math.floor(Math.random() * 5) + 5,
        ram: 42 + Math.sin(diff / 10) * 2,
      }));
    }, 1000);
    return () => clearInterval(interval);
  }, [mode]);

  return (
    <div className="h-screen w-screen bg-[#020617] text-slate-400 p-3 grid grid-cols-12 gap-3 overflow-hidden relative font-sans selection:bg-cyan-500/30">
      <div className="scanline" />
      
      {/* HEADER BAR */}
      <header className="col-span-12 h-12 glass-panel rounded-lg flex items-center justify-between px-6 border border-slate-800/60 shadow-[0_0_40px_rgba(0,0,0,0.4)]">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full shadow-[0_0_12px] ${mode === 'AWAKE' ? 'bg-cyan-500 shadow-cyan-500 animate-pulse' : 'bg-slate-700'}`} />
            <h1 className="text-[12px] font-black tracking-[0.5em] text-white uppercase">CONNECTOR<span className="text-cyan-500">_OS</span></h1>
          </div>
          <div className="h-4 w-px bg-slate-800" />
          <div className="flex gap-6 text-[9px] font-mono tracking-tighter uppercase">
            <div><span className="text-slate-600">CPU:</span> <span className="text-cyan-400">{status.cpu}%</span></div>
            <div><span className="text-slate-600">RAM:</span> <span className="text-emerald-400">{status.ram.toFixed(1)}GB</span></div>
            <div className="flex items-center gap-2">
              <span className="text-slate-600">WALLET:</span> 
              <span className="text-emerald-400 font-bold tracking-normal">${globalBalance.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className={`flex items-center gap-3 px-4 py-1 rounded-full border transition-all ${isHandsFree ? 'border-cyan-500 bg-cyan-500/10' : 'border-slate-800 bg-slate-900/40'}`}>
            <span className={`text-[8px] font-black uppercase ${isHandsFree ? 'text-cyan-400' : 'text-slate-600'}`}>Omni_Vision_Link</span>
            <button 
              onClick={() => setIsHandsFree(!isHandsFree)} 
              className={`relative h-4 w-8 rounded-full transition-colors ${isHandsFree ? 'bg-cyan-500' : 'bg-slate-800'}`}
            >
              <span className={`absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all ${isHandsFree ? 'left-[18px]' : 'left-0.5'}`} />
            </button>
          </div>
          <span className="text-[10px] text-white font-black tracking-widest">{status.kernelVersion}</span>
        </div>
      </header>

      {/* LEFT COLUMN: Evolution & Mastery Logs */}
      <aside className="col-span-3 flex flex-col gap-3 h-[calc(100vh-6.5rem)]">
        <Panel title="Evolution Engine (DNA)" className="flex-[0.8]" icon={<DnaIcon />}>
          <EvolutionEngine onMutate={addLog} />
        </Panel>
        <Panel title="Live Logs (Universal Events)" className="flex-[1.2]" icon={<TerminalIcon />}>
          <Terminal logs={logs} />
        </Panel>
        <Panel title="Global Mesh (Ingestion)" className="flex-[0.6]" icon={<GlobeIcon />}>
          <GlobalNetwork />
        </Panel>
      </aside>

      {/* CENTER COLUMN: Control & Production */}
      <main className="col-span-6 flex flex-col gap-3 h-[calc(100vh-6.5rem)] overflow-hidden">
        <Panel title="Omni-Vision Command Hub" className="flex-[1.8]" icon={<EyeIcon />}>
          <Assistant 
            mode={mode} 
            onModeChange={setMode} 
            isHandsFreeActive={isHandsFree} 
            onHandsFreeToggle={setIsHandsFree}
            onSystemLog={addLog}
            onBalanceUpdate={setGlobalBalance}
          />
        </Panel>
        <div className="flex-[1] grid grid-cols-2 gap-3 overflow-hidden">
          <Panel title="AI Factory (Auto-Deploy)" className="h-full" icon={<FactoryIcon />}>
            <Factory onDeploy={(asset) => addLog('FACTORY', `Auto-deployed Asset: ${asset}`, 'success')} />
          </Panel>
          <Panel title="Surgeon Debugger (Auto-Diag)" className="h-full" icon={<LogicIcon />}>
            <Debugger onAction={(act) => addLog('DEBUGGER', act, 'info')} />
          </Panel>
        </div>
      </main>

      {/* RIGHT COLUMN: Environment & Hardware */}
      <aside className="col-span-3 flex flex-col gap-3 h-[calc(100vh-6.5rem)]">
        <Panel title="Remote Control (Universal CRCS)" className="flex-[0.8]" icon={<RemoteIcon />}>
          <RemoteControl onExecute={(target) => addLog('REMOTE', `Executed virtual action on ${target}`, 'debug')} />
        </Panel>
        <Panel title="RF Signal Radar" className="flex-[0.8]" icon={<RadarIcon />}>
          <MotionRadar />
        </Panel>
        <Panel title="Engineering Lab (Hardware)" className="flex-[1.2]" icon={<LabIcon />}>
          <EngineeringLab />
        </Panel>
      </aside>
    </div>
  );
};

// SVG Icons
const GlobeIcon = () => <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" /></svg>;
const TerminalIcon = () => <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
const DnaIcon = () => <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m0 11v1m4-12v1m0 11v1M8 4v1m0 11v1m4-7a2 2 0 100-4 2 2 0 000 4zm0 0a2 2 0 100 4 2 2 0 000-4z" /></svg>;
const EyeIcon = () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>;
const RadarIcon = () => <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><circle cx="12" cy="12" r="9" strokeWidth="2" /><path d="M12 12l5-5" strokeWidth="2" strokeLinecap="round" /></svg>;
const LabIcon = () => <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.673.337a4 4 0 01-2.574.344l-3.147-.63a2 2 0 01-1.583-1.424l-.178-.89a2 2 0 01.373-1.612l.983-1.311a6 6 0 001.127-3.446V6.5a2 2 0 012-2h6.084a2 2 0 011.82 1.172l1.135 2.527a6 6 0 003.892 3.48l1.395.465a2 2 0 011.23 2.583l-.707 2.121z" /></svg>;
const LogicIcon = () => <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>;
const RemoteIcon = () => <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" /></svg>;
const FactoryIcon = () => <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>;

export default App;
