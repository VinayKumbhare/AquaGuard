import React, { useState, useEffect } from 'react';
import { 
  Radio, 
  Battery, 
  Cpu, 
  Compass, 
  ShieldAlert, 
  Layers, 
  RefreshCw, 
  Power, 
  Wifi, 
  Anchor, 
  Navigation, 
  CheckCircle2, 
  AlertTriangle,
  Play,
  RotateCcw
} from 'lucide-react';

interface SwarmVessel {
  id: string;
  name: string;
  type: 'AUV' | 'USV' | 'ROV';
  status: 'SCANNING' | 'TRANSMITTING' | 'SALVAGING' | 'STANDBY';
  batteryPct: number;
  depthM: number;
  altitudeM: number;
  speedKnots: number;
  headingDeg: number;
  signalQualityDb: number;
  packetLossPct: number;
  sector: string;
  lastPingMs: number;
  payload: string;
}

const INITIAL_FLEET: SwarmVessel[] = [
  {
    id: 'vessel-alpha',
    name: 'AUV-01 (Maya-Deep)',
    type: 'AUV',
    status: 'SCANNING',
    batteryPct: 84,
    depthM: 42.5,
    altitudeM: 12.0,
    speedKnots: 3.2,
    headingDeg: 145,
    signalQualityDb: -42,
    packetLossPct: 0.2,
    sector: 'Sector Charlie (Mannar)',
    lastPingMs: 120,
    payload: 'Dual-Freq 400/900 kHz Sonar',
  },
  {
    id: 'vessel-bravo',
    name: 'AUV-02 (Samudra-Optic)',
    type: 'AUV',
    status: 'TRANSMITTING',
    batteryPct: 76,
    depthM: 36.0,
    altitudeM: 10.5,
    speedKnots: 2.8,
    headingDeg: 142,
    signalQualityDb: -48,
    packetLossPct: 0.8,
    sector: 'Sector Delta (Kochi)',
    lastPingMs: 250,
    payload: 'Synthetic Aperture Sonar + 4K Cam',
  },
  {
    id: 'vessel-scout',
    name: 'USV-01 (Varuna-Surface)',
    type: 'USV',
    status: 'SCANNING',
    batteryPct: 92,
    depthM: 0.0,
    altitudeM: 52.0,
    speedKnots: 6.5,
    headingDeg: 150,
    signalQualityDb: -18,
    packetLossPct: 0.0,
    sector: 'Surface Relay Station',
    lastPingMs: 40,
    payload: 'Acoustic Modem Relay & Iridium Sat',
  },
  {
    id: 'vessel-triton',
    name: 'ROV-Triton (Salvage Unit)',
    type: 'ROV',
    status: 'SALVAGING',
    batteryPct: 68,
    depthM: 38.2,
    altitudeM: 3.5,
    speedKnots: 1.1,
    headingDeg: 210,
    signalQualityDb: -35,
    packetLossPct: 0.1,
    sector: 'Target Net-04 Zone',
    lastPingMs: 90,
    payload: 'Hydraulic Grapple + Inflatable Lift',
  },
];

export const FleetSwarmManagement: React.FC = () => {
  const [fleet, setFleet] = useState<SwarmVessel[]>(INITIAL_FLEET);
  const [formation, setFormation] = useState<'lawnmower' | 'grid' | 'encirclement'>('lawnmower');
  const [radarAngle, setRadarAngle] = useState<number>(0);
  const [activeNotification, setActiveNotification] = useState<string | null>(null);

  // Live telemetry pulse animation
  useEffect(() => {
    const interval = setInterval(() => {
      setRadarAngle((prev) => (prev + 3) % 360);
      setFleet((prev) =>
        prev.map((v) => ({
          ...v,
          lastPingMs: Math.round(50 + Math.random() * 200),
          headingDeg: (v.headingDeg + Math.round((Math.random() - 0.5) * 2) + 360) % 360,
        }))
      );
    }, 100);

    return () => clearInterval(interval);
  }, []);

  const triggerFleetCommand = (command: string) => {
    setActiveNotification(`Executing swarm directive: [${command}] across all 4 units.`);
    setTimeout(() => setActiveNotification(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#0A1628] p-5 rounded-xl border border-cyan-500/20 shadow-lg">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs uppercase tracking-wider mb-1">
            <Radio className="w-4 h-4 text-cyan-400 animate-pulse" />
            <span>Autonomous Underwater Vehicle Swarm Telemetry</span>
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">
            Multi-AUV Fleet Swarm Command & Acoustic Gateway Station
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Simultaneous multi-vessel tactical formation control, acoustic modem packet monitoring, and collision-avoidance telemetry.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => triggerFleetCommand('SYNC_ACOUSTIC_TELEMETRY')}
            className="px-3 py-1.5 rounded-lg text-xs font-mono bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 transition-all flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Sync Swarm</span>
          </button>

          <button
            onClick={() => triggerFleetCommand('EMERGENCY_SURFACE_EJECT')}
            className="px-3 py-1.5 rounded-lg text-xs font-mono bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/40 transition-all flex items-center gap-1.5"
          >
            <Power className="w-3.5 h-3.5" />
            <span>Emergency Surface</span>
          </button>
        </div>
      </div>

      {/* Notification Banner */}
      {activeNotification && (
        <div className="bg-cyan-500/10 border border-cyan-500/30 p-3 rounded-lg text-xs font-mono text-cyan-300 flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>{activeNotification}</span>
        </div>
      )}

      {/* Fleet Telemetry Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {fleet.map((vessel) => (
          <div
            key={vessel.id}
            className="bg-[#0A1628] p-4 rounded-xl border border-slate-800 hover:border-cyan-500/40 transition-all space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></div>
                <span className="font-bold text-white text-xs">{vessel.name}</span>
              </div>
              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                {vessel.type}
              </span>
            </div>

            <div className="text-[10px] font-mono text-slate-400">
              {vessel.payload}
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-1">
              <div className="p-2 rounded bg-slate-900/80 border border-slate-800">
                <span className="text-[9px] text-slate-500 block uppercase">Depth</span>
                <span className="text-white font-bold">{vessel.depthM.toFixed(1)} m</span>
              </div>
              <div className="p-2 rounded bg-slate-900/80 border border-slate-800">
                <span className="text-[9px] text-slate-500 block uppercase">Altitude</span>
                <span className="text-cyan-400 font-bold">{vessel.altitudeM.toFixed(1)} m</span>
              </div>
              <div className="p-2 rounded bg-slate-900/80 border border-slate-800">
                <span className="text-[9px] text-slate-500 block uppercase">Speed</span>
                <span className="text-white font-bold">{vessel.speedKnots} kts</span>
              </div>
              <div className="p-2 rounded bg-slate-900/80 border border-slate-800">
                <span className="text-[9px] text-slate-500 block uppercase">Battery</span>
                <span className={`font-bold ${vessel.batteryPct > 50 ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {vessel.batteryPct}%
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px] font-mono text-slate-400">
              <span className="flex items-center gap-1">
                <Wifi className="w-3 h-3 text-cyan-400" />
                <span>{vessel.signalQualityDb} dBm</span>
              </span>
              <span>Ping: {vessel.lastPingMs}ms</span>
            </div>
          </div>
        ))}
      </div>

      {/* Radar & Formation Control Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Swarm Tactical Radar Canvas (6 Cols) */}
        <div className="lg:col-span-6 bg-[#07101E] p-4 rounded-xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-slate-300">
            <span>Acoustic Swarm Radar Display (1000m Range)</span>
            <span className="text-[10px] font-mono text-cyan-400">4 Active Nodes</span>
          </div>

          <div className="w-full h-80 bg-[#040914] rounded-lg border border-slate-900 relative overflow-hidden flex items-center justify-center">
            <svg viewBox="0 0 300 300" className="w-full h-full">
              {/* Radar Rings */}
              <circle cx="150" cy="150" r="130" fill="none" stroke="#1e293b" strokeWidth="1" />
              <circle cx="150" cy="150" r="90" fill="none" stroke="#1e293b" strokeWidth="1" />
              <circle cx="150" cy="150" r="50" fill="none" stroke="#1e293b" strokeWidth="1" />
              <circle cx="150" cy="150" r="15" fill="none" stroke="#06b6d4" strokeWidth="1" />

              {/* Crosshairs */}
              <line x1="150" y1="10" x2="150" y2="290" stroke="#1e293b" strokeWidth="1" />
              <line x1="10" y1="150" x2="290" y2="150" stroke="#1e293b" strokeWidth="1" />

              {/* Radar Sweep Line */}
              <line
                x1="150"
                y1="150"
                x2={150 + 130 * Math.cos((radarAngle * Math.PI) / 180)}
                y2={150 + 130 * Math.sin((radarAngle * Math.PI) / 180)}
                stroke="#06b6d4"
                strokeWidth="2"
                opacity="0.8"
              />

              {/* USV Surface Scout (Center) */}
              <circle cx="150" cy="150" r="6" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.5" />
              <text x="158" y="145" fill="#38bdf8" fontSize="8" fontFamily="monospace">USV-01</text>

              {/* AUV Alpha */}
              <circle cx="210" cy="110" r="5" fill="#facc15" stroke="#ca8a04" strokeWidth="1" />
              <text x="218" y="112" fill="#facc15" fontSize="8" fontFamily="monospace">AUV-01 (42m)</text>

              {/* AUV Bravo */}
              <circle cx="100" cy="190" r="5" fill="#facc15" stroke="#ca8a04" strokeWidth="1" />
              <text x="50" y="200" fill="#facc15" fontSize="8" fontFamily="monospace">AUV-02 (36m)</text>

              {/* ROV Triton */}
              <circle cx="190" cy="220" r="5" fill="#ef4444" stroke="#fca5a5" strokeWidth="1" />
              <text x="198" y="222" fill="#f87171" fontSize="8" fontFamily="monospace">ROV-Triton</text>
            </svg>
          </div>
        </div>

        {/* Right Formation Controls & Directives (6 Cols) */}
        <div className="lg:col-span-6 bg-[#0A1628] p-5 rounded-xl border border-slate-800 space-y-4">
          <div className="text-xs font-bold text-white uppercase tracking-wider">
            Swarm Formation Geometry
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              { id: 'lawnmower', label: 'Parallel Lawnmower', desc: 'Maximized Swath Area' },
              { id: 'grid', label: 'Coordinated Grid', desc: 'High Density Anomaly Verification' },
              { id: 'encirclement', label: 'Perimeter Encircle', desc: 'Boundary Containment' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFormation(f.id as any)}
                className={`p-3 rounded-lg border text-left transition-all ${
                  formation === f.id
                    ? 'bg-cyan-500/10 border-cyan-500 text-cyan-300'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="font-bold text-xs">{f.label}</div>
                <div className="text-[10px] text-slate-500 mt-1">{f.desc}</div>
              </button>
            ))}
          </div>

          <div className="space-y-2 pt-2">
            <div className="text-xs font-bold text-slate-300">Acoustic Modem Network Bandwidth</div>
            <div className="p-3 bg-slate-900/90 rounded-lg border border-slate-800 space-y-2 text-xs font-mono">
              <div className="flex justify-between text-slate-400">
                <span>Total Swarm Throughput:</span>
                <span className="text-cyan-400 font-bold">12.4 kbps (Micro-Modem FSK)</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Acoustic Ranging Accuracy:</span>
                <span className="text-emerald-400 font-bold">± 0.25 meters</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Collision Buffer Zone:</span>
                <span className="text-white font-bold">50.0 m Sphere</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
