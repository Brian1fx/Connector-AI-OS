import React, { useEffect, useRef, useState } from 'react';

export const MotionRadar: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [signals, setSignals] = useState<{ id: string; rssi: number; type: 'WIFI' | 'BLE' | 'LAN' }[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let angle = 0;
    const reflections: { x: number; y: number; life: number; color: string; size: number }[] = [];

    const animate = () => {
      ctx.fillStyle = 'rgba(2, 6, 23, 0.2)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      
      // Fix: Ensure radius r is never negative to avoid IndexSizeError
      const r = Math.max(0, Math.min(cx, cy) - 20);

      if (r > 0) {
        // Draw Radar Background (Signal Rings)
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.05)';
        ctx.lineWidth = 1;
        for (let i = 1; i <= 4; i++) {
          ctx.beginPath();
          ctx.arc(cx, cy, (r * i) / 4, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Draw Echolocation Ripples (Wi-Fi disturbance)
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.1)';
        ctx.lineWidth = 2;
        const rippleRadius = ((Date.now() % 3000) / 3000) * r;
        ctx.beginPath();
        ctx.arc(cx, cy, rippleRadius, 0, Math.PI * 2);
        ctx.stroke();

        // Draw Sweep
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        const sweepX = cx + Math.cos(angle) * r;
        const sweepY = cy + Math.sin(angle) * r;
        ctx.lineTo(sweepX, sweepY);
        
        const gradient = ctx.createConicGradient(angle, cx, cy);
        gradient.addColorStop(0, 'rgba(34, 211, 238, 0.4)');
        gradient.addColorStop(0.1, 'rgba(34, 211, 238, 0)');
        ctx.strokeStyle = gradient;
        ctx.lineWidth = 4;
        ctx.stroke();
      }

      // Simulate Reflections (Presence)
      if (Math.random() > 0.94 && r > 0) {
        const dist = Math.random() * r;
        const pAngle = Math.random() * Math.PI * 2;
        reflections.push({
          x: cx + Math.cos(pAngle) * dist,
          y: cy + Math.sin(pAngle) * dist,
          life: 1.0,
          color: Math.random() > 0.7 ? '#10b981' : '#22d3ee',
          size: Math.random() * 3 + 1
        });
      }

      reflections.forEach((p, i) => {
        const alpha = Math.floor(p.life * 255).toString(16).padStart(2, '0');
        ctx.fillStyle = p.color + alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        
        // Add a small glow to "active" reflections
        if (p.life > 0.8) {
          ctx.shadowBlur = 10;
          ctx.shadowColor = p.color;
          ctx.stroke();
          ctx.shadowBlur = 0;
        }

        p.life -= 0.005;
        if (p.life <= 0) reflections.splice(i, 1);
      });

      angle += 0.02;
      requestAnimationFrame(animate);
    };

    const handleResize = () => {
      if (canvas) {
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
      }
    };

    window.addEventListener('resize', handleResize);
    handleResize();
    animate();

    const signalInterval = setInterval(() => {
      setSignals([
        { id: 'WIFI_CSI_DIST', rssi: -45 - Math.random() * 15, type: 'WIFI' },
        { id: 'BLE_ALPHA_PROX', rssi: -50 - Math.random() * 10, type: 'BLE' },
        { id: 'LAN_TRAFFIC_BURST', rssi: -70 - Math.random() * 20, type: 'LAN' },
      ]);
    }, 1500);

    return () => {
      window.removeEventListener('resize', handleResize);
      clearInterval(signalInterval);
    };
  }, []);

  return (
    <div className="w-full h-full relative flex flex-col">
      <div className="flex-1 min-h-0">
        <canvas ref={canvasRef} className="w-full h-full" />
      </div>
      <div className="absolute bottom-0 left-0 right-0 p-2 grid grid-cols-3 gap-2 pointer-events-none">
        {signals.map(s => (
          <div key={s.id} className="bg-slate-900/90 border border-slate-800 p-2 rounded flex flex-col gap-1">
            <div className="flex justify-between items-center">
              <span className={`text-[7px] font-black tracking-tighter ${
                s.type === 'WIFI' ? 'text-cyan-400' : s.type === 'BLE' ? 'text-emerald-400' : 'text-amber-400'
              } uppercase`}>{s.type}_SENSE</span>
              <div className={`w-1 h-1 rounded-full ${s.rssi > -55 ? 'bg-emerald-500 shadow-[0_0_5px_#10b981]' : 'bg-slate-700'}`} />
            </div>
            <span className="text-[8px] text-slate-300 font-mono truncate leading-none">{s.id}</span>
            <div className="flex justify-between items-center text-[7px] text-slate-500 font-mono">
               <span>RSSI: {s.rssi.toFixed(0)}dBm</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};