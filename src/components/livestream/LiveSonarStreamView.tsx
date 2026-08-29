import React, { useState, useEffect } from 'react';
import { 
  Radio, 
  Activity, 
  Volume2, 
  VolumeX, 
  Play, 
  Pause, 
  ShieldAlert, 
  Compass, 
  Zap, 
  Waves, 
  Sparkles,
  ArrowRight,
  BatteryCharging,
  Thermometer,
  Gauge
} from 'lucide-react';
import { LiveTelemetry, SonarImage, User } from '../../types';

interface LiveSonarStreamViewProps {
  liveTelemetry: LiveTelemetry;
  sonarImages: SonarImage[];
  onSelectImageForViewer: (image: SonarImage) => void;
  onNavigate: (route: string) => void;
  currentUser: User;
}

export const LiveSonarStreamView: React.FC<LiveSonarStreamViewProps> = ({
  liveTelemetry,
  sonarImages,
  onSelectImageForViewer,
  onNavigate,
  currentUser,
}) => {
  const [isStreaming, setIsStreaming] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [pingCount, setPingCount] = useState<number>(4820);
  const [liveDepth, setLiveDepth] = useState<number>(liveTelemetry.depthM);
  const [liveLogs, setLiveLogs] = useState<Array<{ id: string; time: string; text: string; type: string }>>([
    { id: '1', time: '22:35:10', text: 'AUV-AquaScout-X4 side-scan acoustic beam calibrated (400 kHz dual-mode)', type: 'INFO' },
    { id: '2', time: '22:36:45', text: 'Waterfall swath sector #0842 synchronized with MoES Cloud Relay', type: 'INFO' },
    { id: '3', time: '22:37:12', text: 'YOLOv11 Inference Trigger: High-backscatter target detected at 42.5m depth', type: 'ALERT' },
    { id: '4', time: '22:38:00', text: 'CRITICAL: Ghost net entanglement classified (94.6% confidence score)', type: 'CRITICAL' },
  ]);

  // Telemetry simulation tick
  useEffect(() => {
    if (!isStreaming) return;

    const interval = setInterval(() => {
      setPingCount(prev => prev + 12);
      setLiveDepth(prev => +(prev + (Math.random() - 0.5) * 0.2).toFixed(2));

      // Periodic random telemetry log
      if (Math.random() > 0.7) {
        const events = [
          { text: 'Acoustic swath line #849 packet received (150m swath width)', type: 'INFO' },
          { text: 'Salinity sensor nominal: 34.8 PSU, Thermocline stable at 26.4°C', type: 'INFO' },
          { text: 'Micro-anomaly filter: Seafloor ripple pattern normalized', type: 'INFO' },
        ];
        const randomEvt = events[Math.floor(Math.random() * events.length)];
        setLiveLogs(prev => [
          {
            id: String(Date.now()),
            time: new Date().toLocaleTimeString(),
            text: randomEvt.text,
            type: randomEvt.type,
          },
          ...prev.slice(0, 15)
        ]);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [isStreaming]);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0A1628] border border-slate-800 p-6 rounded-xl">
        <div>
          <div className="flex items-center gap-2">
            <Radio className="w-4 h-4 text-cyan-400 animate-pulse" />
            <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
              Module 8 · Real-Time Acoustic Waterfall Stream
            </span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight mt-1">
            Live Sonar Surveillance Telemetry
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Streaming real-time acoustic pings from <strong className="text-white font-medium">RV Samudra Ratnakar</strong> / <strong className="text-white font-medium">AUV-AquaScout-X4</strong>.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-2 rounded-md border text-xs font-medium flex items-center gap-1.5 transition-all font-mono ${
              soundEnabled
                ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40'
                : 'bg-[#07101E] text-slate-400 border-slate-800'
            }`}
            title="Sonar Acoustic Ping Audio"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            <span className="hidden sm:inline">Acoustic Audio</span>
          </button>

          <button
            onClick={() => setIsStreaming(!isStreaming)}
            className={`px-4 py-2 rounded-md text-xs font-bold font-mono flex items-center gap-2 transition-all ${
              isStreaming
                ? 'bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20'
                : 'bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20'
            }`}
          >
            {isStreaming ? (
              <>
                <Pause className="w-4 h-4" />
                <span>Pause Feed</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                <span>Resume Feed</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Telemetry Gauge Cards Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-[#0A1628] border border-slate-800 p-3.5 rounded-xl">
          <span className="text-[10px] font-mono uppercase text-slate-400 block">AUV Speed</span>
          <div className="text-lg font-mono font-bold text-white mt-1">3.4 <span className="text-xs text-slate-400 font-normal">knots</span></div>
          <span className="text-[10px] text-green-400 font-mono">Tow Speed Optimum</span>
        </div>

        <div className="bg-[#0A1628] border border-slate-800 p-3.5 rounded-xl">
          <span className="text-[10px] font-mono uppercase text-slate-400 block">Live Depth</span>
          <div className="text-lg font-mono font-bold text-cyan-400 mt-1">{liveDepth} <span className="text-xs text-slate-400 font-normal">m</span></div>
          <span className="text-[10px] text-slate-400 font-mono">Altimeter Active</span>
        </div>

        <div className="bg-[#0A1628] border border-slate-800 p-3.5 rounded-xl">
          <span className="text-[10px] font-mono uppercase text-slate-400 block">Ping Rate</span>
          <div className="text-lg font-mono font-bold text-white mt-1">12 <span className="text-xs text-slate-400 font-normal">Hz</span></div>
          <span className="text-[10px] text-green-400 font-mono">{pingCount} pings</span>
        </div>

        <div className="bg-[#0A1628] border border-slate-800 p-3.5 rounded-xl">
          <span className="text-[10px] font-mono uppercase text-slate-400 block">Water Temp</span>
          <div className="text-lg font-mono font-bold text-white mt-1">26.4 <span className="text-xs text-slate-400 font-normal">°C</span></div>
          <span className="text-[10px] text-slate-400 font-mono">Sea Surface: 28.1°C</span>
        </div>

        <div className="bg-[#0A1628] border border-slate-800 p-3.5 rounded-xl">
          <span className="text-[10px] font-mono uppercase text-slate-400 block">Salinity</span>
          <div className="text-lg font-mono font-bold text-white mt-1">34.8 <span className="text-xs text-slate-400 font-normal">PSU</span></div>
          <span className="text-[10px] text-slate-400 font-mono">Oceanic Nominal</span>
        </div>

        <div className="bg-[#0A1628] border border-slate-800 p-3.5 rounded-xl">
          <span className="text-[10px] font-mono uppercase text-slate-400 block">AUV Battery</span>
          <div className="text-lg font-mono font-bold text-green-400 mt-1">88 <span className="text-xs text-slate-400 font-normal">%</span></div>
          <span className="text-[10px] text-green-400 font-mono">4.5 hrs endurance</span>
        </div>
      </div>

      {/* Main Sonar Stream Canvas + Real-Time Detection Broadcast Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Live Waterfall Scanning Viewport */}
        <div className="lg:col-span-2 bg-[#0A1628] border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-ping inline-block" />
              <span className="font-mono uppercase font-bold text-slate-200">LIVE WATERFALL SCANNER</span>
            </div>
            <div className="flex items-center gap-2 font-mono text-slate-400 text-[11px]">
              <span className="text-cyan-400">PORT SWATH (75m)</span>
              <span>|</span>
              <span className="text-cyan-300">STARBOARD SWATH (75m)</span>
            </div>
          </div>

          <div className="relative h-80 sm:h-96 w-full bg-black rounded-lg overflow-hidden border border-slate-800 flex items-center justify-center">
            {/* Live moving scanline */}
            {isStreaming && (
              <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_15px_#06b6d4] animate-scanline pointer-events-none z-20" />
            )}

            {/* Amber Sonar Waterfall Imagery */}
            <img
              src={sonarImages[0]?.fileUrl || 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=1200'}
              alt="Sonar Stream"
              className="w-full h-full object-cover opacity-80"
              style={{ filter: 'brightness(110%) contrast(140%) sepia(100%) hue-rotate(5deg) saturate(240%)' }}
            />

            {/* Central Water Column Division Line */}
            <div className="absolute inset-y-0 left-1/2 w-0.5 bg-cyan-400/40 shadow-[0_0_8px_#06b6d4]" />

            {/* Live Detected Target Highlight */}
            <div className="absolute top-1/3 left-1/4 border-2 border-red-500 bg-red-500/20 px-2 py-1 rounded text-[10px] font-mono text-white animate-pulse">
              [CRITICAL] Ghost Net #0842 (94.6%)
            </div>

            {/* Real-time Ticker in corner */}
            <div className="absolute bottom-3 left-3 bg-[#0A1628]/90 backdrop-blur-md px-3 py-1.5 rounded border border-slate-800 text-[10px] font-mono text-slate-300">
              <span>LAT: 17.6924°N · LON: 83.2251°E · LATENCY: 280ms</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-slate-800">
            <span className="font-mono text-[11px]">Dual Beam Transducer (EdgeTech 4200-MP)</span>
            <button
              onClick={() => {
                onSelectImageForViewer(sonarImages[0]);
                onNavigate('results');
              }}
              className="text-cyan-400 hover:text-cyan-300 font-mono font-semibold flex items-center gap-1"
            >
              <span>Freeze Frame & Inspect</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Right Col: Live Event Feed */}
        <div className="bg-[#0A1628] border border-slate-800 rounded-xl p-5 space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-mono uppercase font-bold text-xs tracking-wider text-slate-300">Live Transmission Feed</h3>
              <span className="text-[10px] font-mono text-green-400 bg-green-500/10 px-2 py-0.5 rounded border border-green-500/20">
                SOCKET.IO CONNECTED
              </span>
            </div>

            <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
              {liveLogs.map((log) => (
                <div
                  key={log.id}
                  className={`p-2.5 rounded-lg border text-xs transition-all ${
                    log.type === 'CRITICAL'
                      ? 'bg-red-500/10 border-red-500/20 text-red-300'
                      : log.type === 'ALERT'
                      ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-300'
                      : 'bg-[#07101E] border-slate-800 text-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-1">
                    <span>{log.time}</span>
                    <span className="font-semibold uppercase">{log.type}</span>
                  </div>
                  <p className="text-[11px] leading-snug font-sans">{log.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800 text-[11px] text-slate-500 font-mono flex items-center justify-between">
            <span>Buffer: 128 MB</span>
            <span className="text-green-400">Zero Packet Loss</span>
          </div>
        </div>
      </div>
    </div>
  );
};
