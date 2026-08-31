import React from 'react';
import { 
  Compass, 
  UploadCloud, 
  ScanSearch, 
  ShieldAlert, 
  MapPin, 
  FileText, 
  ArrowUpRight, 
  TrendingUp, 
  Radio, 
  AlertTriangle,
  Sparkles,
  Waves,
  Clock,
  Layers,
  ChevronRight,
  Activity,
  Thermometer,
  Droplets,
  Gauge
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar 
} from 'recharts';
import { Mission, SonarImage, Detection, SystemNotification, User, LiveTelemetry } from '../../types';

interface DashboardViewProps {
  currentUser: User;
  missions: Mission[];
  sonarImages: SonarImage[];
  detections: Detection[];
  notifications: SystemNotification[];
  liveTelemetry: LiveTelemetry;
  onNavigate: (route: string, params?: any) => void;
  onSelectImageForViewer: (image: SonarImage) => void;
}

const TREND_DATA = [
  { month: 'Apr', plastic: 45, net: 28, wreck: 6, pipe: 12, anomaly: 18 },
  { month: 'May', plastic: 52, net: 34, wreck: 8, pipe: 15, anomaly: 22 },
  { month: 'Jun', plastic: 68, net: 42, wreck: 5, pipe: 14, anomaly: 29 },
  { month: 'Jul', plastic: 84, net: 56, wreck: 12, pipe: 20, anomaly: 35 },
  { month: 'Aug', plastic: 98, net: 65, wreck: 9, pipe: 22, anomaly: 41 },
];

const OBJECT_DISTRIBUTION = [
  { name: 'Ghost Net', value: 38, color: '#f87171' },
  { name: 'Plastic Waste', value: 32, color: '#06b6d4' },
  { name: 'Pipeline Hazard', value: 14, color: '#fbbf24' },
  { name: 'Shipwreck', value: 9, color: '#a78bfa' },
  { name: 'Unknown Anomaly', value: 7, color: '#f472b6' },
];

export const DashboardView: React.FC<DashboardViewProps> = ({
  currentUser,
  missions,
  sonarImages,
  detections,
  notifications,
  liveTelemetry,
  onNavigate,
  onSelectImageForViewer,
}) => {
  const totalMissions = 84 + missions.length - 5;
  const totalImages = 12400 + sonarImages.length - 4;
  const totalDetections = 980 + detections.length - 8;
  const criticalHazards = 21 + detections.filter(d => d.riskLevel === 'CRITICAL').length - 3;

  return (
    <div className="space-y-6 pb-12">
      {/* Top Welcome & Mission Status Bar */}
      <div className="relative overflow-hidden bg-[#0A1628] border border-slate-800 p-6 rounded-2xl bg-tactical-grid shadow-lg">
        {/* Ambient Top Glow Line */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-cyan-500/60 to-transparent" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="text-[11px] font-mono uppercase text-cyan-400 font-bold tracking-widest flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping"></span>
                ACOUSTIC RADAR ACTIVE · STATION 04
              </span>
              <span className="text-[10px] bg-green-500/10 text-green-400 border border-green-500/30 px-2.5 py-0.5 rounded-full font-mono uppercase font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400"></span>
                AUV SWARM ONLINE (3/3)
              </span>
              <span className="text-[10px] bg-slate-800/80 text-slate-300 border border-slate-700 px-2.5 py-0.5 rounded-full font-mono">
                LAT 13.0827°N · LON 80.2707°E
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-heading">
              Ocean Defense & Sonar Intelligence Hub
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 font-sans max-w-2xl leading-relaxed">
              Real-time deep ocean AI surveillance active across <strong className="text-cyan-300">Bay of Bengal</strong> & <strong className="text-cyan-300">Arabian Sea</strong> EEZ corridors. High-frequency side-scan sonar and YOLOv11 anomaly detection live.
            </p>
          </div>

          {/* Quick Actions Action Bar */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => onNavigate('upload')}
              className="px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-cyan-400 hover:from-cyan-400 hover:to-cyan-300 text-[#050B14] rounded-xl font-bold text-xs transition-all shadow-[0_0_20px_rgba(6,182,212,0.35)] flex items-center gap-2 active:scale-95"
              id="btn-dash-upload"
            >
              <UploadCloud className="w-4 h-4 stroke-[2.5]" />
              <span>Ingest Sonar</span>
            </button>

            <button
              onClick={() => onNavigate('missions')}
              className="px-3.5 py-2.5 bg-[#07101E] hover:bg-slate-800 text-slate-200 hover:text-white border border-slate-800 hover:border-cyan-500/40 rounded-xl font-medium text-xs transition-all flex items-center gap-2"
              id="btn-dash-create-mission"
            >
              <Compass className="w-4 h-4 text-cyan-400" />
              <span>Missions</span>
            </button>

            <button
              onClick={() => onNavigate('map')}
              className="px-3.5 py-2.5 bg-[#07101E] hover:bg-slate-800 text-slate-200 hover:text-white border border-slate-800 hover:border-cyan-500/40 rounded-xl font-medium text-xs transition-all flex items-center gap-2"
              id="btn-dash-map"
            >
              <MapPin className="w-4 h-4 text-cyan-400" />
              <span>GIS Map</span>
            </button>

            <button
              onClick={() => onNavigate('reports')}
              className="px-3.5 py-2.5 bg-[#07101E] hover:bg-slate-800 text-slate-200 hover:text-white border border-slate-800 hover:border-emerald-500/40 rounded-xl font-medium text-xs transition-all flex items-center gap-2"
              id="btn-dash-reports"
            >
              <FileText className="w-4 h-4 text-emerald-400" />
              <span>Export PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Core KPI Telemetry Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* KPI 1: Total Missions */}
        <div 
          onClick={() => onNavigate('missions')}
          className="hud-card bg-[#0A1628] border border-slate-800 hover:border-cyan-500/50 rounded-xl p-4 cursor-pointer transition-all group relative overflow-hidden shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono font-bold">Total Missions</span>
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center group-hover:scale-110 group-hover:bg-cyan-500/20 transition-all">
              <Compass className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-mono font-extrabold text-cyan-400">{totalMissions}</span>
            <span className="text-[10px] text-emerald-400 font-mono font-semibold px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">+4 active</span>
          </div>
          <div className="mt-2 w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
            <div className="bg-cyan-400 h-full rounded-full w-[78%]"></div>
          </div>
          <p className="text-[10px] text-slate-400 mt-2 font-mono">6 Coastal survey zones covered</p>
        </div>

        {/* KPI 2: Images Uploaded */}
        <div 
          onClick={() => onNavigate('upload')}
          className="hud-card bg-[#0A1628] border border-slate-800 hover:border-cyan-500/50 rounded-xl p-4 cursor-pointer transition-all group relative overflow-hidden shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono font-bold">Sonar Images</span>
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center group-hover:scale-110 group-hover:bg-cyan-500/20 transition-all">
              <UploadCloud className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-mono font-extrabold text-white">{totalImages.toLocaleString()}</span>
            <span className="text-[10px] text-emerald-400 font-mono font-semibold px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">+342 today</span>
          </div>
          <div className="mt-2 w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
            <div className="bg-gradient-to-r from-cyan-500 to-blue-500 h-full rounded-full w-[85%]"></div>
          </div>
          <p className="text-[10px] text-slate-400 mt-2 font-mono">400kHz HF Side-Scan & SAS</p>
        </div>

        {/* KPI 3: Detections */}
        <div 
          onClick={() => onNavigate('results')}
          className="hud-card bg-[#0A1628] border border-slate-800 hover:border-cyan-500/50 rounded-xl p-4 cursor-pointer transition-all group relative overflow-hidden shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono font-bold">AI Detections</span>
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center group-hover:scale-110 group-hover:bg-cyan-500/20 transition-all">
              <ScanSearch className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-mono font-extrabold text-cyan-400">{totalDetections.toLocaleString()}</span>
            <span className="text-[10px] text-cyan-400 font-mono font-semibold px-1.5 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/20">95.4% mAP</span>
          </div>
          <div className="mt-2 w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
            <div className="bg-cyan-500 h-full rounded-full w-[92%]"></div>
          </div>
          <p className="text-[10px] text-slate-400 mt-2 font-mono">YOLOv11-Marine + Gemini Vision</p>
        </div>

        {/* KPI 4: High & Critical Risks */}
        <div 
          onClick={() => onNavigate('results')}
          className="hud-card bg-[#0A1628] border border-slate-800 hover:border-red-500/50 rounded-xl p-4 cursor-pointer transition-all group relative overflow-hidden shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-red-400 uppercase tracking-widest font-mono font-bold">Critical Hazards</span>
            <div className="w-8 h-8 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 flex items-center justify-center group-hover:scale-110 group-hover:bg-red-500/20 transition-all">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-mono font-extrabold text-red-400">{criticalHazards}</span>
            <span className="text-[9px] bg-red-500/15 text-red-400 font-bold px-2 py-0.5 rounded-full border border-red-500/30 font-mono animate-pulse">
              ROV DISPATCH
            </span>
          </div>
          <div className="mt-2 w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
            <div className="bg-red-500 h-full rounded-full w-[45%]"></div>
          </div>
          <p className="text-[10px] text-slate-400 mt-2 font-mono">Ghost nets & unmapped pipelines</p>
        </div>
      </div>

      {/* Environmental Diagnostics Telemetry Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-[#0A1628] border border-slate-800 rounded-xl p-3.5 flex items-center justify-between">
          <div>
            <div className="text-[10px] text-slate-400 uppercase tracking-widest font-mono font-semibold">Water Temp</div>
            <div className="text-xl font-mono font-bold text-cyan-400 mt-0.5">{liveTelemetry.waterTempC}°C</div>
            <div className="text-[10px] text-emerald-400 font-mono mt-0.5">±0.2°C Gradient</div>
          </div>
          <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-400">
            <Thermometer className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-[#0A1628] border border-slate-800 rounded-xl p-3.5 flex items-center justify-between">
          <div>
            <div className="text-[10px] text-slate-400 uppercase tracking-widest font-mono font-semibold">Salinity Index</div>
            <div className="text-xl font-mono font-bold text-cyan-400 mt-0.5">{liveTelemetry.salinityPsu} PSU</div>
            <div className="text-[10px] text-slate-400 font-mono mt-0.5">Standard Oceanic</div>
          </div>
          <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-400">
            <Droplets className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-[#0A1628] border border-slate-800 rounded-xl p-3.5 flex items-center justify-between">
          <div>
            <div className="text-[10px] text-slate-400 uppercase tracking-widest font-mono font-semibold">Turbidity Clarity</div>
            <div className="text-xl font-mono font-bold text-cyan-400 mt-0.5">88.4%</div>
            <div className="text-[10px] text-amber-400 font-mono mt-0.5">1.8 NTU Acoustic</div>
          </div>
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400">
            <Gauge className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-[#0A1628] border border-slate-800 rounded-xl p-3.5 flex items-center justify-between">
          <div>
            <div className="text-[10px] text-slate-400 uppercase tracking-widest font-mono font-semibold">Hydro Pressure</div>
            <div className="text-xl font-mono font-bold text-cyan-400 mt-0.5">4.42 ATM</div>
            <div className="text-[10px] text-slate-400 font-mono mt-0.5">Depth Matched (34.2m)</div>
          </div>
          <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-400">
            <Activity className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Main Charts & Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Detection Trend Chart */}
        <div className="lg:col-span-2 bg-[#0A1628] border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm uppercase tracking-wider text-slate-300 font-mono">Monthly Marine Debris Trend</h3>
              <p className="text-xs text-slate-400 mt-0.5">Class-wise detection volumes across survey seasons</p>
            </div>
            <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
              2026 MoES AUDIT
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={TREND_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorNet" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f87171" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f87171" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="colorPlastic" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#07101E', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="plastic" name="Plastic Waste" stroke="#06b6d4" fillOpacity={1} fill="url(#colorPlastic)" />
                <Area type="monotone" dataKey="net" name="Ghost Net" stroke="#f87171" fillOpacity={1} fill="url(#colorNet)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center justify-center gap-6 pt-2 border-t border-slate-800 text-xs font-mono">
            <div className="flex items-center gap-2 text-slate-300">
              <span className="w-2.5 h-2.5 rounded bg-cyan-500" />
              <span>Plastic Waste</span>
            </div>
            <div className="flex items-center gap-2 text-slate-300">
              <span className="w-2.5 h-2.5 rounded bg-red-400" />
              <span>Ghost Fishing Nets</span>
            </div>
            <div className="flex items-center gap-2 text-slate-300">
              <span className="w-2.5 h-2.5 rounded bg-yellow-400" />
              <span>Pipeline Anomalies</span>
            </div>
          </div>
        </div>

        {/* Right Col: Object Distribution Donut Chart */}
        <div className="bg-[#0A1628] border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm uppercase tracking-wider text-slate-300 font-mono">Detectable Debris Classes</h3>
              <p className="text-xs text-slate-400 mt-0.5">Class composition breakdown</p>
            </div>
            <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
              YOLOv11
            </span>
          </div>

          <div className="h-48 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={OBJECT_DISTRIBUTION}
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {OBJECT_DISTRIBUTION.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#07101E', borderColor: '#334155', borderRadius: '8px', fontSize: '11px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5 text-xs font-mono">
            {OBJECT_DISTRIBUTION.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-slate-300">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-slate-300 text-xs font-sans">{item.name}</span>
                </div>
                <span className="font-mono text-cyan-400 font-semibold">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Lower Row: Recent Sonar Uploads & Real-Time Detection Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Recent Sonar Imagery Grid */}
        <div className="lg:col-span-2 bg-[#0A1628] border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm uppercase tracking-wider text-slate-300 font-mono">Recent Sonar Swaths</h3>
              <p className="text-xs text-slate-400 mt-0.5">Click any swath to inspect bounding boxes and AI reasoning</p>
            </div>
            <button
              onClick={() => onNavigate('results')}
              className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-mono uppercase tracking-wider font-semibold"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {sonarImages.slice(0, 4).map((img) => {
              const highRisks = img.detections?.filter(d => d.riskLevel === 'CRITICAL' || d.riskLevel === 'HIGH').length || 0;
              return (
                <div
                  key={img.id}
                  onClick={() => {
                    onSelectImageForViewer(img);
                    onNavigate('results');
                  }}
                  className="hud-card bg-[#07101E] border border-slate-800 hover:border-cyan-500/60 rounded-xl p-3.5 cursor-pointer transition-all group relative overflow-hidden"
                >
                  <div className="relative h-36 rounded-lg overflow-hidden bg-black mb-3 border border-slate-900">
                    <img
                      src={img.fileUrl}
                      alt={img.fileName}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-85 group-hover:opacity-100"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/40" />
                    
                    <div className="absolute top-2 left-2 flex items-center gap-1.5">
                      <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded bg-black/80 text-cyan-400 border border-cyan-500/40 shadow-sm backdrop-blur-xs">
                        {img.frequencyKhz || 400} kHz
                      </span>
                      <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-black/80 text-slate-300 border border-slate-800">
                        {img.depth}m DEPTH
                      </span>
                    </div>

                    <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-white truncate max-w-[170px] font-mono">
                        {img.fileName}
                      </span>
                      {highRisks > 0 ? (
                        <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-red-600/90 text-white font-mono shadow-xs animate-pulse">
                          {highRisks} HAZARDS
                        </span>
                      ) : (
                        <span className="text-[9px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-mono">
                          CLEAN
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span className="font-mono">{img.detections?.length || 0} objects classified</span>
                    <span className="text-cyan-400 group-hover:translate-x-1 transition-transform flex items-center gap-1 font-mono text-[11px] font-semibold">
                      Analyze <ArrowUpRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Col: Real-Time Detection Feed */}
        <div className="bg-[#0A1628] border border-slate-800 rounded-xl p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 font-mono flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400 animate-pulse" />
              <span>Real-Time Anomaly Stream</span>
            </h3>
            <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 border border-cyan-500/30 px-2 py-0.5 rounded-full font-bold">
              LIVE PIPELINE
            </span>
          </div>

          <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
            {detections.slice(0, 4).map((d) => (
              <div
                key={d.id}
                onClick={() => onNavigate('results')}
                className="p-3 bg-[#07101E] border border-slate-800 hover:border-cyan-500/40 rounded-xl flex items-center justify-between cursor-pointer transition-all hover:scale-[1.01]"
              >
                <div>
                  <div className="text-xs font-bold text-slate-200 flex items-center gap-2 font-sans">
                    <span>{d.classLabel}</span>
                    <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded font-bold ${
                      d.riskLevel === 'CRITICAL' ? 'bg-red-500/10 text-red-400 border border-red-500/30' : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                    }`}>
                      {d.riskLevel}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono mt-1">
                    Sector {d.sector || 'A-09'} · {d.dimensionsM || '1.8m × 0.4m'}
                  </div>
                </div>
                <div className={`font-mono text-xs font-bold px-2 py-1 rounded bg-slate-900 border border-slate-800 ${
                  d.riskLevel === 'CRITICAL' ? 'text-red-400' : d.riskLevel === 'HIGH' ? 'text-yellow-400' : 'text-cyan-400'
                }`}>
                  {Math.round(d.confidence * 100)}% Conf
                </div>
              </div>
            ))}

            {notifications.slice(0, 2).map((n) => (
              <div
                key={n.id}
                onClick={() => { if (n.link) onNavigate(n.link); }}
                className="p-2.5 bg-slate-900/60 border border-slate-800/80 rounded-xl flex items-center justify-between opacity-85 hover:opacity-100 transition-opacity cursor-pointer"
              >
                <div>
                  <div className="text-[11px] font-semibold text-slate-300">{n.title}</div>
                  <div className="text-[9px] text-slate-400 font-mono">{n.type} Event Logged</div>
                </div>
                <div className="text-cyan-400 font-mono text-[10px]">Verified</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
