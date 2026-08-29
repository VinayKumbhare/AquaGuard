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
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#0A1628] border border-slate-800 p-6 rounded-xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
              LIVE MONITORING · STATION 04 · MoES SIH26057
            </span>
            <span className="text-[10px] bg-green-500/10 text-green-400 border border-green-500/20 px-2 py-0.5 rounded font-mono uppercase font-bold">
              AUV ONLINE
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mt-1">
            Welcome Back, {currentUser.name}
          </h1>
          <p className="text-xs text-slate-400 mt-1 font-sans">
            Real-time acoustic sonar surveillance active across <strong className="text-slate-200">Bay of Bengal</strong> & <strong className="text-slate-200">Arabian Sea</strong> operational sectors.
          </p>
        </div>

        {/* Quick Actions Action Bar */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => onNavigate('upload')}
            className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-[#050B14] rounded-lg font-bold text-xs transition-all shadow-[0_0_15px_rgba(6,182,212,0.25)] flex items-center gap-1.5"
            id="btn-dash-upload"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Upload Sonar</span>
          </button>

          <button
            onClick={() => onNavigate('missions')}
            className="px-4 py-2 bg-[#07101E] hover:bg-slate-800 text-slate-200 hover:text-white border border-slate-800 rounded-lg font-medium text-xs transition-all flex items-center gap-1.5"
            id="btn-dash-create-mission"
          >
            <Compass className="w-4 h-4 text-cyan-400" />
            <span>New Mission</span>
          </button>

          <button
            onClick={() => onNavigate('map')}
            className="px-4 py-2 bg-[#07101E] hover:bg-slate-800 text-slate-200 hover:text-white border border-slate-800 rounded-lg font-medium text-xs transition-all flex items-center gap-1.5"
            id="btn-dash-map"
          >
            <MapPin className="w-4 h-4 text-cyan-400" />
            <span>Marine GIS</span>
          </button>

          <button
            onClick={() => onNavigate('reports')}
            className="px-4 py-2 bg-[#07101E] hover:bg-slate-800 text-slate-200 hover:text-white border border-slate-800 rounded-lg font-medium text-xs transition-all flex items-center gap-1.5"
            id="btn-dash-reports"
          >
            <FileText className="w-4 h-4 text-emerald-400" />
            <span>Reports</span>
          </button>
        </div>
      </div>

      {/* 4 Core KPI Telemetry Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* KPI 1: Total Missions */}
        <div 
          onClick={() => onNavigate('missions')}
          className="bg-[#0A1628] border border-slate-800 hover:border-cyan-500/40 rounded-lg p-4 cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono font-bold">Total Missions</span>
            <div className="w-7 h-7 rounded bg-cyan-500/10 text-cyan-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Compass className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-mono font-bold text-cyan-400">{totalMissions}</span>
            <span className="text-[10px] text-green-400 font-mono font-medium">+4 this month</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-1">Across 6 coastal ocean sectors</p>
        </div>

        {/* KPI 2: Images Uploaded */}
        <div 
          onClick={() => onNavigate('upload')}
          className="bg-[#0A1628] border border-slate-800 hover:border-cyan-500/40 rounded-lg p-4 cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono font-bold">Images Uploaded</span>
            <div className="w-7 h-7 rounded bg-cyan-500/10 text-cyan-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <UploadCloud className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-mono font-bold text-white">{totalImages.toLocaleString()}</span>
            <span className="text-[10px] text-green-400 font-mono font-medium">+342 today</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-1">Side-Scan & SAS Acoustic Feeds</p>
        </div>

        {/* KPI 3: Detections */}
        <div 
          onClick={() => onNavigate('results')}
          className="bg-[#0A1628] border border-slate-800 hover:border-cyan-500/40 rounded-lg p-4 cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-500 uppercase tracking-widest font-mono font-bold">Total Detections</span>
            <div className="w-7 h-7 rounded bg-cyan-500/10 text-cyan-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <ScanSearch className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-mono font-bold text-cyan-400">{totalDetections.toLocaleString()}</span>
            <span className="text-[10px] text-slate-400 font-mono">95.4% Conf.</span>
          </div>
          <p className="text-[10px] text-slate-500 mt-1">YOLOv11-Marine-X + Gemini Vision</p>
        </div>

        {/* KPI 4: High & Critical Risks */}
        <div 
          onClick={() => onNavigate('results')}
          className="bg-[#0A1628] border border-slate-800 hover:border-red-500/40 rounded-lg p-4 cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-red-400 uppercase tracking-widest font-mono font-bold">Critical Hazards</span>
            <div className="w-7 h-7 rounded bg-red-500/10 text-red-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-mono font-bold text-red-400">{criticalHazards}</span>
            <span className="text-[9px] bg-red-500/10 text-red-400 font-semibold px-2 py-0.5 rounded border border-red-500/20 font-mono">
              ACTIVE HAZARD
            </span>
          </div>
          <p className="text-[10px] text-slate-500 mt-1">Ghost nets & pipelines flagged</p>
        </div>
      </div>

      {/* Environmental Diagnostics Telemetry Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-[#0A1628] border border-slate-800 rounded-lg p-3">
          <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-1">Temperature</div>
          <div className="text-2xl font-mono text-cyan-400">{liveTelemetry.waterTempC}°C</div>
          <div className="text-[10px] text-green-400 font-mono mt-0.5">+0.2 Since 12:00</div>
        </div>
        <div className="bg-[#0A1628] border border-slate-800 rounded-lg p-3">
          <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-1">Salinity</div>
          <div className="text-2xl font-mono text-cyan-400">{liveTelemetry.salinityPsu} PSU</div>
          <div className="text-[10px] text-slate-400 font-mono mt-0.5">Stable Oceanic Range</div>
        </div>
        <div className="bg-[#0A1628] border border-slate-800 rounded-lg p-3">
          <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-1">Turbidity Clarity</div>
          <div className="text-2xl font-mono text-cyan-400">88.4%</div>
          <div className="text-[10px] text-amber-400 font-mono mt-0.5">1.8 NTU Acoustic Depth</div>
        </div>
        <div className="bg-[#0A1628] border border-slate-800 rounded-lg p-3">
          <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-1">Hydrostatic Pressure</div>
          <div className="text-2xl font-mono text-cyan-400">4.42 ATM</div>
          <div className="text-[10px] text-slate-400 font-mono mt-0.5">Depth Matched (34.2m)</div>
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
                  className="bg-[#07101E] border border-slate-800 hover:border-cyan-500/50 rounded-lg p-3 cursor-pointer transition-all group"
                >
                  <div className="relative h-32 rounded overflow-hidden bg-black mb-3">
                    <img
                      src={img.fileUrl}
                      alt={img.fileName}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-85"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />
                    
                    <div className="absolute top-2 left-2 flex items-center gap-1.5">
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-black/70 text-cyan-400 border border-cyan-500/30">
                        {img.frequencyKhz || 400} kHz
                      </span>
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-black/70 text-slate-300">
                        {img.depth}m
                      </span>
                    </div>

                    <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between">
                      <span className="text-[11px] font-medium text-white truncate max-w-[160px]">
                        {img.fileName}
                      </span>
                      {highRisks > 0 ? (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-red-600 text-white font-mono">
                          {highRisks} HAZARDS
                        </span>
                      ) : (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-green-500/10 text-green-400 border border-green-500/20 font-mono">
                          CLEAN
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>{img.detections?.length || 0} objects detected</span>
                    <span className="text-cyan-400 group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5 font-mono text-[11px]">
                      Inspect <ArrowUpRight className="w-3 h-3" />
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
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 font-mono flex items-center gap-2">
              <span>Real-Time Detection Feed</span>
            </h3>
            <span className="text-[10px] font-mono text-cyan-400 animate-pulse">Processing...</span>
          </div>

          <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
            {detections.slice(0, 4).map((d) => (
              <div
                key={d.id}
                onClick={() => onNavigate('results')}
                className="p-3 bg-slate-900 border border-slate-800 rounded-lg flex items-center justify-between hover:border-slate-700 cursor-pointer transition-colors"
              >
                <div>
                  <div className="text-xs font-bold text-slate-200">{d.classLabel}</div>
                  <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                    Sector {d.sector || 'A-09'} | {d.dimensionsM || '1.8m × 0.4m'}
                  </div>
                </div>
                <div className={`font-mono text-xs font-bold ${
                  d.riskLevel === 'CRITICAL' ? 'text-red-400' : d.riskLevel === 'HIGH' ? 'text-yellow-400' : 'text-cyan-400'
                }`}>
                  {Math.round(d.confidence * 100)}%
                </div>
              </div>
            ))}

            {notifications.slice(0, 2).map((n) => (
              <div
                key={n.id}
                onClick={() => { if (n.link) onNavigate(n.link); }}
                className="p-2.5 bg-slate-900/60 border border-slate-800/80 rounded-lg flex items-center justify-between opacity-80"
              >
                <div>
                  <div className="text-[11px] font-medium text-slate-300">{n.title}</div>
                  <div className="text-[9px] text-slate-500 font-mono">{n.type} Trigger</div>
                </div>
                <div className="text-slate-400 font-mono text-[10px]">Logged</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
