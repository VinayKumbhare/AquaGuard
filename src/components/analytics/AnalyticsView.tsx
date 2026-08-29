import React, { useState } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Layers, 
  PieChart as PieIcon, 
  Filter, 
  Calendar, 
  MapPin, 
  Sparkles, 
  Download,
  AlertTriangle,
  Bot
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  CartesianGrid 
} from 'recharts';
import { Detection, Mission, User } from '../../types';

interface AnalyticsViewProps {
  missions: Mission[];
  detections: Detection[];
  currentUser: User;
  onNavigate: (route: string) => void;
}

const MONTHLY_TREND = [
  { month: 'Jan 2026', plastic: 32, net: 18, wreck: 2, pipe: 6, anomaly: 10 },
  { month: 'Feb 2026', plastic: 41, net: 22, wreck: 4, pipe: 8, anomaly: 14 },
  { month: 'Mar 2026', plastic: 48, net: 29, wreck: 3, pipe: 11, anomaly: 16 },
  { month: 'Apr 2026', plastic: 56, net: 38, wreck: 5, pipe: 14, anomaly: 21 },
  { month: 'May 2026', plastic: 65, net: 45, wreck: 7, pipe: 18, anomaly: 28 },
  { month: 'Jun 2026', plastic: 82, net: 54, wreck: 6, pipe: 19, anomaly: 33 },
  { month: 'Jul 2026', plastic: 94, net: 68, wreck: 10, pipe: 24, anomaly: 40 },
  { month: 'Aug 2026', plastic: 112, net: 84, wreck: 12, pipe: 28, anomaly: 48 },
];

const DEPTH_STRATIFICATION = [
  { range: '0–20m (Shallow/Harbor)', count: 184, critical: 24 },
  { range: '20–50m (Continental Shelf)', count: 412, critical: 86 },
  { range: '50–100m (Offshore Energy)', count: 268, critical: 58 },
  { range: '>100m (Deep Trench)', count: 116, critical: 18 },
];

const REGION_DATA = [
  { region: 'Bay of Bengal (Visakhapatnam)', total: 342, critical: 46 },
  { region: 'Arabian Sea (Mumbai High)', total: 289, critical: 52 },
  { region: 'Gulf of Mannar Biosphere', total: 215, critical: 38 },
  { region: 'Cochin Navigational Channel', total: 134, critical: 16 },
];

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  missions,
  detections,
  currentUser,
  onNavigate,
}) => {
  const [selectedRegion, setSelectedRegion] = useState<string>('ALL');
  const [selectedRisk, setSelectedRisk] = useState<string>('ALL');

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0A1628] border border-slate-800 p-6 rounded-xl">
        <div>
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
              Module 9 · Historical Intelligence & Debris Growth Trends
            </span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight mt-1">
            Marine Environmental Analytics
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Statistical aggregation of side-scan sonar detections, depth stratification, and seasonal trends across Indian waters.
          </p>
        </div>

        <button
          onClick={() => onNavigate('reports')}
          className="px-4 py-2 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/20 rounded-md text-xs font-mono font-bold flex items-center gap-2 transition-all"
        >
          <Download className="w-4 h-4" />
          <span>Export Analytics Report</span>
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-[#0A1628] border border-slate-800 p-4 rounded-xl flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="block text-slate-400 font-mono text-[11px] mb-1">Survey Region</label>
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="bg-[#07101E] border border-slate-800 rounded-md px-3 py-1.5 text-white focus:outline-none focus:border-cyan-500 font-mono text-xs"
            >
              <option value="ALL">All Indian Ocean Sectors</option>
              <option value="BOB">Bay of Bengal</option>
              <option value="AS">Arabian Sea</option>
              <option value="GOM">Gulf of Mannar</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-400 font-mono text-[11px] mb-1">Risk Filter</label>
            <select
              value={selectedRisk}
              onChange={(e) => setSelectedRisk(e.target.value)}
              className="bg-[#07101E] border border-slate-800 rounded-md px-3 py-1.5 text-white focus:outline-none focus:border-cyan-500 font-mono text-xs"
            >
              <option value="ALL">All Risk Stratifications</option>
              <option value="CRITICAL">Critical Entanglement</option>
              <option value="HIGH">High Priority</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2 text-slate-400 font-mono text-[11px]">
          <span>Dataset: 2026 MoES Survey Cycle</span>
          <span>•</span>
          <span className="text-green-400">980 Detections Analyzed</span>
        </div>
      </div>

      {/* Main Charts Row 1: Monthly Detection Trend */}
      <div className="bg-[#0A1628] border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base text-white">Monthly Marine Debris Growth by Class</h3>
            <p className="text-xs text-slate-400">Longitudinal tracking of marine debris accumulation</p>
          </div>
          <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded">
            MoES Multi-Frequency Telemetry
          </span>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={MONTHLY_TREND} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
              <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
              <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
              <YAxis stroke="#64748b" fontSize={11} />
              <Tooltip
                contentStyle={{ backgroundColor: '#07101E', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
              />
              <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
              <Line type="monotone" dataKey="plastic" name="Plastic Waste" stroke="#06b6d4" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="net" name="Ghost Net" stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="pipe" name="Pipeline Hazard" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="anomaly" name="Unidentified Anomaly" stroke="#a855f7" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 2: Depth Stratification & Regional Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Depth Stratification Bar Chart */}
        <div className="bg-[#0A1628] border border-slate-800 rounded-xl p-5 space-y-4">
          <div>
            <h3 className="font-bold text-base text-white">Depth Stratification Analysis</h3>
            <p className="text-xs text-slate-400">Debris concentration across bathymetric depth tiers</p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={DEPTH_STRATIFICATION} margin={{ top: 10, right: 10, left: -15, bottom: 0 }}>
                <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
                <XAxis dataKey="range" stroke="#64748b" fontSize={10} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#07101E', borderColor: '#334155', borderRadius: '8px', fontSize: '11px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="count" name="Total Targets" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                <Bar dataKey="critical" name="Critical Hazards" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Regional Sector Pollution Analysis */}
        <div className="bg-[#0A1628] border border-slate-800 rounded-xl p-5 space-y-4">
          <div>
            <h3 className="font-bold text-base text-white">Regional Hazard Distribution</h3>
            <p className="text-xs text-slate-400">Total vs critical anomalies by survey sector</p>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={REGION_DATA} margin={{ top: 10, right: 10, left: 30, bottom: 0 }}>
                <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
                <XAxis type="number" stroke="#64748b" fontSize={11} />
                <YAxis dataKey="region" type="category" stroke="#64748b" fontSize={10} width={100} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#07101E', borderColor: '#334155', borderRadius: '8px', fontSize: '11px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="total" name="Total Debris" fill="#38bdf8" radius={[0, 4, 4, 0]} />
                <Bar dataKey="critical" name="Critical Hazards" fill="#ef4444" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* AI Trend Insights Callout */}
      <div className="bg-[#0A1628] border border-cyan-500/20 rounded-xl p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Bot className="w-5 h-5 text-cyan-400" />
          <h3 className="font-bold text-sm text-white">AI Oceanographic Insights</h3>
          <span className="text-[10px] font-mono bg-cyan-500/10 text-cyan-300 px-2 py-0.5 rounded border border-cyan-500/20">
            Automated Synthesis
          </span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed font-sans">
          Acoustic survey datasets show a <strong className="text-white font-medium">42% surge in ghost fishing gear</strong> along the 20–50m continental shelf following the southwest monsoon cycle. High-density plastic accumulations in the Gulf of Mannar coral boundary suggest urgent remediation is required before deep coral smothering occurs.
        </p>
      </div>
    </div>
  );
};
