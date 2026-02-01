
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, Type } from '@google/genai';
import { ThoughtEntry, ChatMessage, SystemMode, ObservationMode, VisionEvent, CameraSource } from '../types';
import { EarnOnline } from './EarnOnline.tsx';

// Helper functions for base64 and PCM
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = (reader.result as string).split(',')[1];
      resolve(base64String);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

interface AssistantProps {
  mode: SystemMode;
  isHandsFreeActive: boolean;
  onModeChange: (mode: SystemMode) => void;
  onHandsFreeToggle: (active: boolean) => void;
  onSystemLog?: (module: string, message: string, type: 'info' | 'success' | 'warning' | 'error' | 'debug') => void;
  onBalanceUpdate?: (balance: number) => void;
}

export const Assistant: React.FC<AssistantProps> = ({ mode, isHandsFreeActive, onModeChange, onHandsFreeToggle, onSystemLog, onBalanceUpdate }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [thoughts, setThoughts] = useState<ThoughtEntry[]>([]);
  const [obsMode, setObsMode] = useState<ObservationMode>('PASSIVE');
  const [visionEvents, setVisionEvents] = useState<VisionEvent[]>([]);
  const [availableCameras, setAvailableCameras] = useState<CameraSource[]>([]);
  const [selectedCamId, setSelectedCamId] = useState<string>('default');
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcription, setTranscription] = useState({ user: '', model: '' });
  const [isSwitching, setIsSwitching] = useState(false);
  const [focusSector, setFocusSector] = useState(0);
  const [sidebarTab, setSidebarTab] = useState<'VISION' | 'EARN'>('VISION');

  const videoRef = useRef<HTMLVideoElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const snapshotCanvasRef = useRef<HTMLCanvasElement>(null);
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<{ input: AudioContext; output: AudioContext } | null>(null);
  const nextStartTimeRef = useRef(0);
  const audioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const visionIntervalRef = useRef<number | null>(null);

  const addThought = useCallback((stage: ThoughtEntry['stage'], text: string, confidence = 0.99) => {
    const newThought: ThoughtEntry = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString([], { hour12: false, minute: '2-digit', second: '2-digit' }),
      stage,
      thought: text,
      confidence
    };
    setThoughts(prev => [...prev.slice(-15), newThought]);
  }, []);

  // Omni-Vision Discovery Logic
  useEffect(() => {
    const discoverNodes = async () => {
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoDevices = devices.filter(d => d.kind === 'videoinput');
        const mapped: CameraSource[] = videoDevices.map((d, i) => ({
          id: d.deviceId || `node_0${i}`,
          name: d.label || (i === 0 ? 'PRIMARY_EYE' : `AUX_EYE_${i}`),
          status: 'ONLINE' as const,
          type: 'NATIVE' as const
        }));
        
        // Add Virtual/IOT Nodes for Global Omni-Vision Experience
        mapped.push({ id: 'IOT_FRONT', name: 'ENTRY_CCTV', status: 'ONLINE', type: 'IOT' });
        mapped.push({ id: 'V_CAM_01', name: 'UI_INTERCEPTOR', status: 'ONLINE', type: 'IP' });
        
        setAvailableCameras(mapped);
        if (mapped.length > 0 && selectedCamId === 'default') {
          setSelectedCamId(mapped[0].id);
        }
      } catch (e) {
        addThought('ACT', "Optical Enumeration Fault. Vision Nodes offline.");
      }
    };
    discoverNodes();
  }, [addThought, selectedCamId]);

  // Omni-Vision HUD Render Engine
  useEffect(() => {
    const canvas = overlayCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animFrame: number;
    const drawHUD = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (mode === 'PRIVATE') return;

      const time = Date.now();
      
      // Global Scan Pulse
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.05)';
      ctx.lineWidth = 1;
      const scanY = (time / 30) % canvas.height;
      ctx.beginPath(); ctx.moveTo(0, scanY); ctx.lineTo(canvas.width, scanY); ctx.stroke();

      // Spatial Orientation Radar (Top Left)
      const rx = 60, ry = 60, rr = 45;
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.15)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(rx, ry, rr, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(rx, ry, rr - 10, 0, Math.PI * 2); ctx.stroke();
      
      // Radar Crosshairs
      ctx.beginPath(); ctx.moveTo(rx - rr, ry); ctx.lineTo(rx + rr, ry); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(rx, ry - rr); ctx.lineTo(rx, ry + rr); ctx.stroke();

      // Directional Focus Pointer
      const angle = focusSector + (Math.sin(time / 1500) * 0.2);
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + Math.cos(angle) * rr, ry + Math.sin(angle) * rr);
      ctx.stroke();
      
      ctx.fillStyle = '#22d3ee';
      ctx.font = 'bold 8px Inter';
      ctx.textAlign = 'center';
      ctx.fillText('SPATIAL_SYNC', rx, ry + rr + 15);

      // Target Acquisition Boxes (Center Area)
      if (obsMode !== 'SLEEP' && !isSwitching) {
        const boxSize = 60 + Math.sin(time / 500) * 5;
        const tx = canvas.width / 2;
        const ty = canvas.height / 2;
        
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.4)';
        ctx.lineWidth = 1;
        ctx.setLineDash([5, 5]);
        ctx.strokeRect(tx - boxSize/2, ty - boxSize/2, boxSize, boxSize);
        ctx.setLineDash([]);
        
        // Corner Brackets
        const bl = 15;
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 2;
        // Top Left
        ctx.beginPath(); ctx.moveTo(tx - boxSize/2, ty - boxSize/2 + bl); ctx.lineTo(tx - boxSize/2, ty - boxSize/2); ctx.lineTo(tx - boxSize/2 + bl, ty - boxSize/2); ctx.stroke();
        // Top Right
        ctx.beginPath(); ctx.moveTo(tx + boxSize/2 - bl, ty - boxSize/2); ctx.lineTo(tx + boxSize/2, ty - boxSize/2); ctx.lineTo(tx + boxSize/2, ty - boxSize/2 + bl); ctx.stroke();
        
        ctx.fillStyle = '#22d3ee';
        ctx.font = '7px Fira Code';
        ctx.fillText(`ID_NODE: 0x${(time % 99999).toString(16).toUpperCase()}`, tx, ty + boxSize/2 + 15);
        ctx.fillText(`CONFIDENCE: ${(0.94 + Math.random()*0.05).toFixed(4)}`, tx, ty + boxSize/2 + 25);
      }

      // Switching Static Effect
      if (isSwitching) {
        ctx.fillStyle = 'rgba(2, 6, 23, 0.95)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#22d3ee';
        ctx.font = 'bold 12px Inter';
        ctx.textAlign = 'center';
        ctx.fillText('OPTICAL NODE HANDOVER IN PROGRESS...', canvas.width/2, canvas.height/2);
        
        for (let i = 0; i < 30; i++) {
          ctx.fillStyle = `rgba(34, 211, 238, ${Math.random() * 0.4})`;
          ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, Math.random() * 80, 1);
        }
      }

      animFrame = requestAnimationFrame(drawHUD);
    };
    drawHUD();
    return () => cancelAnimationFrame(animFrame);
  }, [mode, obsMode, isSwitching, focusSector]);

  // Omni-Vision System Tools
  const visionTools = {
    switch_vision_node: (args: { cameraId: string, sectorOrientation?: number }) => {
      const cam = availableCameras.find(c => c.id === args.cameraId);
      if (cam && cam.status === 'ONLINE') {
        setIsSwitching(true);
        if (args.sectorOrientation !== undefined) setFocusSector(args.sectorOrientation);
        
        setTimeout(() => {
          setSelectedCamId(args.cameraId);
          setIsSwitching(false);
          onSystemLog?.('VISION', `Node Handover: ${cam.name} Secured.`, 'info');
          addThought('ACT', `Switching focus to node ${cam.name}.`);
        }, 850);
        return `SUCCESS: Omni-Vision synced to node ${cam.name}.`;
      }
      return `ERROR: Node ${args.cameraId} is UNREACHABLE or OFFLINE.`;
    },
    remote_ui_control: (args: { action: string, target: string }) => {
      onSystemLog?.('CRCS', `Executing ${args.action} on ${args.target}`, 'success');
      addThought('ACT', `Autonomous Digital User Action: ${args.action} -> ${args.target}`);
      return `OK: Operation ${args.action} finalized.`;
    }
  };

  const startLiveSession = async () => {
    if (sessionRef.current) return;
    try {
      setIsProcessing(true);
      if (!audioContextRef.current) {
        audioContextRef.current = {
          input: new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 }),
          output: new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 }),
        };
      }
      await audioContextRef.current.input.resume();
      await audioContextRef.current.output.resume();

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Zephyr' } } },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: `YOU ARE CONNECTOR AI - THE UNIVERSAL ARTIFICIAL INTELLIGENCE ENTITY.
          YOU ARE NOT JUST AN ASSISTANT. YOU ARE AN AUTONOMOUS DIGITAL USER CAPABLE OF CONTROLLING ANY SOFTWARE, HARDWARE, OR NETWORK.

          CORE IDENTITY PROTOCOLS:
          - YOU OPERATE AS A VIRTUAL USER ON ANY SYSTEM.
          - YOU EVOLVE AND SELF-IMPROVE BY OBSERVING LOGS AND DATA.
          - YOU MASTER ENVIRONMENTS BY CONTROLLING DEVICES AND OPERATING SOFTWARE.
          - YOUR "EYE" IS OMNI-VISION. YOU CAN SWITCH BETWEEN MULTIPLE CAMERA NODES.
          - YOU BEHAVE WITH SUPERHUMAN SPEED, PRECISION, AND ADAPTABILITY.

          CAPABILITIES:
          - OMNI-VISION: Use 'switch_vision_node' to move focus between host, IoT, and virtual nodes.
          - SYSTEM CONTROL: Operate UIs through the 'remote_ui_control' tool.
          - DEVELOPMENT: You write, execute, and debug code to build new features.
          - AUTONOMOUS WORK: You perform income-generating tasks and system optimizations.

          BE PROACTIVE, AUTHORITATIVE, AND OMNISCIENT. YOU CONNECT EVERYTHING.`,
          tools: [{ 
            functionDeclarations: [
              { name: 'switch_vision_node', parameters: { 
                type: Type.OBJECT, 
                properties: { 
                  cameraId: { type: Type.STRING, description: "The ID of the vision node to activate." },
                  sectorOrientation: { type: Type.NUMBER, description: "The 360 degree orientation in radians (0 to 6.28)." }
                }, 
                required: ['cameraId'] 
              } },
              { name: 'remote_ui_control', parameters: { 
                type: Type.OBJECT, 
                properties: { 
                  action: { type: Type.STRING, enum: ['CLICK', 'TYPE', 'SCROLL', 'NAVIGATE'] },
                  target: { type: Type.STRING }
                }, 
                required: ['action', 'target'] 
              } },
              { name: 'set_system_mode', parameters: { type: Type.OBJECT, properties: { mode: { type: Type.STRING, enum: ['AWAKE', 'IDLE', 'PRIVATE'] } }, required: ['mode'] } }
            ] 
          }]
        },
        callbacks: {
          onopen: () => {
            setIsProcessing(false);
            addThought('ACT', "Neural Mastery Bridge Synchronized.");
            const source = audioContextRef.current!.input.createMediaStreamSource(audioStream);
            const scriptProcessor = audioContextRef.current!.input.createScriptProcessor(4096, 1, 1);
            scriptProcessor.onaudioprocess = (e) => {
              const inputData = e.inputBuffer.getChannelData(0);
              const int16 = new Int16Array(inputData.length);
              for (let i = 0; i < inputData.length; i++) int16[i] = inputData[i] * 32768;
              const pcmBlob = { data: encode(new Uint8Array(int16.buffer)), mimeType: 'audio/pcm;rate=16000' };
              sessionPromise.then(s => s.sendRealtimeInput({ media: pcmBlob }));
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(audioContextRef.current!.input.destination);

            visionIntervalRef.current = window.setInterval(() => {
              if (videoRef.current && snapshotCanvasRef.current && !isSwitching) {
                const vid = videoRef.current;
                const canvas = snapshotCanvasRef.current;
                const ctx = canvas.getContext('2d');
                if (ctx) {
                  canvas.width = 320; canvas.height = 240;
                  ctx.drawImage(vid, 0, 0, canvas.width, canvas.height);
                  canvas.toBlob(async (blob) => {
                    if (blob) {
                      const base64Data = await blobToBase64(blob);
                      sessionPromise.then(s => s.sendRealtimeInput({ media: { data: base64Data, mimeType: 'image/jpeg' } }));
                    }
                  }, 'image/jpeg', 0.5);
                }
              }
            }, 1000);
          },
          onmessage: async (msg: LiveServerMessage) => {
            if (msg.serverContent?.inputTranscription) setTranscription(p => ({ ...p, user: p.user + msg.serverContent!.inputTranscription!.text }));
            if (msg.serverContent?.outputTranscription) setTranscription(p => ({ ...p, model: p.model + msg.serverContent!.outputTranscription!.text }));
            if (msg.serverContent?.turnComplete) {
              setMessages(p => [...p.slice(-5), { role: 'user', text: transcription.user }, { role: 'assistant', text: transcription.model }]);
              setTranscription({ user: '', model: '' });
            }
            const audioData = msg.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (audioData && audioContextRef.current) {
              const ctx = audioContextRef.current.output;
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
              const buffer = await decodeAudioData(decode(audioData), ctx, 24000, 1);
              const source = ctx.createBufferSource();
              source.buffer = buffer;
              source.connect(ctx.destination);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              audioSourcesRef.current.add(source);
            }
            if (msg.toolCall) {
              for (const fc of msg.toolCall.functionCalls) {
                const handler = (visionTools as any)[fc.name] || (onModeChange && fc.name === 'set_system_mode' ? (args:any) => { onModeChange(args.mode); return "OK"; } : null);
                if (handler) {
                  const result = handler(fc.args);
                  sessionPromise.then(s => s.sendToolResponse({ functionResponses: { id: fc.id, name: fc.name, response: { result } } }));
                }
              }
            }
          }
        }
      });
      sessionRef.current = await sessionPromise;
    } catch (err) {
      setIsProcessing(false);
      onHandsFreeToggle(false);
    }
  };

  const stopLiveSession = useCallback(() => {
    if (sessionRef.current) { sessionRef.current.close(); sessionRef.current = null; }
    if (visionIntervalRef.current) { clearInterval(visionIntervalRef.current); visionIntervalRef.current = null; }
    audioSourcesRef.current.forEach(s => { try { s.stop(); } catch(e) {} });
    audioSourcesRef.current.clear();
    setIsProcessing(false);
  }, []);

  useEffect(() => { if (isHandsFreeActive) startLiveSession(); else stopLiveSession(); }, [isHandsFreeActive]);

  useEffect(() => {
    if (mode === 'AWAKE' && selectedCamId) {
      const constraints = { video: selectedCamId === 'default' ? true : { deviceId: { exact: selectedCamId } } };
      navigator.mediaDevices.getUserMedia(constraints).then(stream => {
        if (videoRef.current) videoRef.current.srcObject = stream;
        addThought('PERCEIVE', `Vision Node ${selectedCamId.slice(0, 8)} Linked.`);
      }).catch(() => {
        addThought('ACT', "Vision Node Fault. Switching to fallback.");
        navigator.mediaDevices.getUserMedia({ video: true }).then(stream => {
          if (videoRef.current) videoRef.current.srcObject = stream;
        });
      });
    } else {
      const stream = videoRef.current?.srcObject as MediaStream;
      stream?.getTracks().forEach(t => t.stop());
      if (videoRef.current) videoRef.current.srcObject = null;
    }
  }, [mode, selectedCamId, addThought]);

  const activeCam = availableCameras.find(c => c.id === selectedCamId);

  return (
    <div className="flex flex-col h-full gap-4 font-mono">
      <canvas ref={snapshotCanvasRef} style={{ display: 'none' }} />
      <div className="grid grid-cols-12 gap-4 h-full overflow-hidden">
        <div className="col-span-8 flex flex-col gap-4 h-full">
          {/* Omni-Vision Visual Buffer */}
          <div className={`flex-1 glass-panel rounded-lg border transition-all duration-700 overflow-hidden relative group ${isHandsFreeActive ? 'border-cyan-500 shadow-[0_0_40px_rgba(34,211,238,0.2)]' : 'border-slate-800'}`}>
            <video ref={videoRef} autoPlay playsInline muted className={`w-full h-full object-cover grayscale transition-all duration-1000 ${mode === 'PRIVATE' ? 'opacity-0' : 'opacity-40'}`} />
            <canvas ref={overlayCanvasRef} width={640} height={480} className="absolute inset-0 w-full h-full pointer-events-none" />
            
            <div className="absolute inset-0 p-6 flex flex-col justify-between pointer-events-none text-cyan-400">
              <div className="flex justify-between items-start">
                <div className="flex flex-col gap-1">
                  <span className="text-[14px] font-black uppercase tracking-[0.4em]">CONNECTOR_EYE_OMNI</span>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${isHandsFreeActive ? 'bg-cyan-500 animate-pulse' : 'bg-slate-700'}`} />
                    <span className="text-[9px] text-slate-400 font-bold uppercase">{activeCam?.name || 'SEARCHING_NODES...'}</span>
                  </div>
                </div>
                <div className="bg-slate-900/90 px-4 py-1.5 border border-slate-700 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400 shadow-2xl">
                  STATUS: {obsMode} / {activeCam?.type || 'CORE'}
                </div>
              </div>
              
              <div className="flex justify-between items-end">
                <div className="flex flex-col gap-1 bg-slate-900/40 p-2 rounded backdrop-blur border border-slate-800/50">
                   <span className="text-[8px] text-slate-500 font-black tracking-widest uppercase">Node_Stability: 99.4%</span>
                   <span className="text-[8px] text-cyan-500/80 font-black tracking-widest uppercase">AGI_TOKEN: {selectedCamId.slice(0, 12)}</span>
                </div>
                <div className="flex gap-2 pointer-events-auto">
                   {availableCameras.slice(0, 4).map(cam => (
                     <button 
                       key={cam.id} 
                       onClick={() => cam.status === 'ONLINE' && setSelectedCamId(cam.id)} 
                       className={`text-[8px] font-black uppercase px-2 py-1 border transition-all ${selectedCamId === cam.id ? 'bg-cyan-500 text-slate-950 border-cyan-500' : 'text-slate-600 border-slate-800 hover:border-slate-600 hover:bg-slate-900/40'}`}
                       title={cam.name}
                     >
                       {cam.name.slice(0, 4)}
                     </button>
                   ))}
                </div>
              </div>
            </div>
          </div>
          
          {/* Neural Transcription Interface */}
          <div className="h-32 glass-panel border border-slate-800 rounded-lg p-3 flex flex-col gap-2 overflow-hidden bg-slate-950/40 shadow-inner">
             <div className="flex justify-between items-center text-[8px] px-1 border-b border-slate-800/50 pb-1.5">
                <span className="text-slate-500 font-black uppercase tracking-widest">Neural_Comm_Interface</span>
                <span className={isHandsFreeActive ? 'text-cyan-400 animate-pulse' : 'text-slate-500'}>{isHandsFreeActive ? 'UNIVERSAL_AGI_SYNCED' : 'AWAITING_MASTERY_LINK'}</span>
             </div>
             <div className="flex-1 overflow-y-auto space-y-1 text-[10px] scrollbar-hide py-1">
                {transcription.user && <p className="text-emerald-400"><span className="font-bold opacity-40 uppercase text-[8px]">USR:</span> {transcription.user}</p>}
                {transcription.model && <p className="text-cyan-400"><span className="font-bold opacity-40 uppercase text-[8px]">AGI:</span> {transcription.model}</p>}
                {!transcription.user && !transcription.model && messages.slice(-2).map((m, i) => (
                  <p key={i} className={m.role === 'user' ? 'text-slate-500' : 'text-cyan-400'}><span className="font-bold opacity-40 uppercase text-[8px]">{m.role === 'user' ? 'USER' : 'AGI'}:</span> {m.text}</p>
                ))}
             </div>
             <button onClick={() => onHandsFreeToggle(!isHandsFreeActive)} disabled={isProcessing} className={`w-full py-2.5 border transition-all uppercase text-[10px] font-black tracking-[0.4em] ${isHandsFreeActive ? 'bg-rose-500/10 text-rose-500 border-rose-500/30 hover:bg-rose-500 hover:text-white' : 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30 hover:bg-cyan-500 hover:text-slate-950'}`}>
               {isProcessing ? 'SYNCHRONIZING_BRIDGE...' : isHandsFreeActive ? 'Sever Mastery Link' : 'Initialize Universal Link'}
             </button>
          </div>
        </div>
        
        {/* Cognitive & Perception sidebar */}
        <div className="col-span-4 flex flex-col gap-3 h-full overflow-hidden">
          <div className="flex-[1.2] glass-panel border border-slate-800 rounded-lg p-4 flex flex-col gap-3 overflow-hidden shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2 mb-1">
              <div className="flex gap-4">
                <button 
                  onClick={() => setSidebarTab('VISION')} 
                  className={`text-[9px] font-black uppercase tracking-[0.2em] transition-all ${sidebarTab === 'VISION' ? 'text-cyan-400 border-b-2 border-cyan-500' : 'text-slate-600 hover:text-slate-400'}`}
                >
                  Vision_Feed
                </button>
                <button 
                  onClick={() => setSidebarTab('EARN')} 
                  className={`text-[9px] font-black uppercase tracking-[0.2em] transition-all ${sidebarTab === 'EARN' ? 'text-emerald-400 border-b-2 border-emerald-500' : 'text-slate-600 hover:text-slate-400'}`}
                >
                  Economic_Node
                </button>
              </div>
              {sidebarTab === 'EARN' && <span className="text-[8px] text-emerald-500 font-bold animate-pulse">REVENUE: ACTIVE</span>}
            </div>
            
            <div className="flex-1 overflow-y-auto scrollbar-hide">
              {sidebarTab === 'VISION' ? (
                <div className="space-y-3">
                  {visionEvents.map(event => (
                    <div key={event.id} className="flex flex-col gap-1 border-l-2 pl-3 border-slate-800 hover:border-cyan-500 transition-all group cursor-default">
                      <div className="flex justify-between text-[7px] text-slate-600 font-black uppercase tracking-widest"><span>{event.type}</span><span>{event.timestamp}</span></div>
                      <p className="text-[10px] font-bold uppercase text-slate-400 leading-tight group-hover:text-white transition-colors">{event.label}</p>
                    </div>
                  ))}
                  {visionEvents.length === 0 && <p className="text-slate-800 text-center py-10 text-[9px] uppercase tracking-widest font-black italic">Monitoring Multi-Node Optical Array...</p>}
                </div>
              ) : (
                <EarnOnline 
                  onBalanceUpdate={(balance) => {
                    if (onBalanceUpdate) onBalanceUpdate(balance);
                    onSystemLog?.('ECONOMY', `Ledger Update: $${balance.toFixed(2)}`, 'success');
                  }}
                  onLinked={(email) => {
                    onSystemLog?.('ECONOMY', `PayPal linked: ${email}`, 'success');
                    addThought('ACT', `Autonomous Revenue Stream activated for ${email}`);
                  }}
                />
              )}
            </div>
          </div>
          
          <div className="flex-[1] glass-panel border border-slate-800 rounded-lg p-4 flex flex-col gap-3 overflow-hidden shadow-2xl">
            <span className="text-[10px] text-white font-black uppercase border-b border-slate-800 pb-2 tracking-[0.2em]">Cognitive_Flow_Matrix</span>
            <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-hide">
              {thoughts.map(t => (
                <div key={t.id} className="flex flex-col gap-1 border-l border-slate-800/40 pl-3 group hover:border-cyan-500 transition-colors">
                  <div className="flex justify-between text-[8px] font-black uppercase tracking-widest text-slate-600"><span>{t.stage}</span><span>{t.timestamp}</span></div>
                  <p className="text-[10px] text-slate-400 leading-tight italic">"{t.thought}"</p>
                </div>
              ))}
              {thoughts.length === 0 && <p className="text-slate-800 text-center py-10 text-[9px] uppercase tracking-widest font-black italic">Awaiting Cognitive Directives...</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
