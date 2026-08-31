import React from 'react';
import { 
  Waves, 
  ShieldCheck, 
  Scan, 
  MapPin, 
  BarChart2, 
  FileCheck2, 
  ArrowRight, 
  Compass, 
  Cpu, 
  Radio, 
  Sparkles,
  Search,
  CheckCircle2,
  Database,
  ChevronRight,
  Sun,
  Moon
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { UserRole } from '../../types';

interface LandingPageProps {
  onEnterApp: (route?: string) => void;
  onSelectRole: (role: UserRole) => void;
  onOpenAuth: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onEnterApp,
  onSelectRole,
  onOpenAuth,
}) => {
  const { theme, toggleTheme } = useTheme();
  return (
    <div className="min-h-screen bg-[#050B14] text-white selection:bg-cyan-500 selection:text-[#050B14] relative overflow-hidden">
      {/* Background Ocean Grid & Ambient Radar Visuals */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#07101E_1px,transparent_1px),linear-gradient(to_bottom,#07101E_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-40 pointer-events-none" />

      {/* Floating Ambient Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-20 right-10 w-96 h-96 bg-[#0A1628]/60 rounded-full blur-3xl pointer-events-none" />

      {/* Header / Brand Topbar */}
      <header className="relative z-10 max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500 p-2 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.3)]">
            <Waves className="w-6 h-6 text-[#050B14]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-xl tracking-tight text-white">AquaGuard <span className="text-cyan-400">AI</span></span>
              <span className="text-[10px] font-mono uppercase px-2 py-0.5 bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 rounded">
                SIH26057
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Ministry of Earth Sciences (MoES)</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-lg bg-[#07101E] hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-400 transition-all flex items-center gap-1.5 focus:outline-none"
            id="btn-landing-theme-toggle"
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            aria-label="Toggle Theme Appearance"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-cyan-400" />
            )}
            <span className="text-xs font-mono capitalize hidden sm:inline">
              {theme === 'dark' ? 'Light' : 'Dark'}
            </span>
          </button>

          <button
            onClick={onOpenAuth}
            className="text-xs font-mono text-slate-300 hover:text-white px-3.5 py-2 rounded-md hover:bg-slate-800 border border-transparent hover:border-slate-700 transition-all"
          >
            Sign In / Portal
          </button>
          <button
            onClick={() => onEnterApp('dashboard')}
            className="text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-[#050B14] px-4 py-2 rounded-md shadow-[0_0_15px_rgba(6,182,212,0.3)] transition-all flex items-center gap-1.5"
            id="btn-landing-enter"
          >
            Launch System <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-12 pb-24 text-center">
        {/* Government Badge Pill */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0A1628]/90 border border-slate-800 text-xs text-slate-300 mb-8 shadow-sm backdrop-blur-xs">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-slate-200 font-semibold font-sans">Smart India Hackathon 2026</span>
          <span className="text-slate-600">|</span>
          <span className="text-cyan-400 font-bold font-mono">MoES Problem SIH26057</span>
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight max-w-5xl mx-auto leading-[1.1] sm:leading-[1.1] font-heading">
          Protecting Oceans with <br className="hidden sm:block" />
          <span className="bg-gradient-to-r from-cyan-300 via-cyan-100 to-white bg-clip-text text-transparent">
            Real-Time AI Acoustic Intelligence
          </span>
        </h1>

        <p className="mt-6 text-base sm:text-lg text-slate-400 max-w-3xl mx-auto font-normal leading-relaxed">
          Autonomous sub-surface classification of marine debris, ghost fishing gear, pipeline fractures, and seafloor anomalies from high-frequency Side-Scan Sonar imagery in under <strong className="text-cyan-400 font-mono">5 seconds</strong>.
        </p>

        {/* CTA Actions */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={() => onEnterApp('upload')}
            className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-400 hover:from-cyan-400 hover:to-cyan-300 text-[#050B14] font-extrabold text-sm shadow-[0_0_25px_rgba(6,182,212,0.4)] transition-all flex items-center gap-2 group active:scale-95"
            id="btn-landing-upload"
          >
            <Scan className="w-4 h-4 text-[#050B14] stroke-[2.5]" />
            <span>Upload Sonar & Detect</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>

          <button
            onClick={() => onEnterApp('dashboard')}
            className="px-6 py-3.5 rounded-xl bg-[#0A1628] hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/50 text-slate-200 hover:text-white font-bold text-sm transition-all flex items-center gap-2 shadow-sm"
            id="btn-landing-demo"
          >
            <Compass className="w-4 h-4 text-cyan-400" />
            <span>Explore Active Missions</span>
          </button>

          <button
            onClick={() => onEnterApp('map')}
            className="px-6 py-3.5 rounded-xl bg-[#07101E] hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-white font-medium text-sm transition-all flex items-center gap-2"
          >
            <MapPin className="w-4 h-4 text-cyan-400" />
            <span>Interactive Marine GIS</span>
          </button>
        </div>

        {/* Animated Sonar Radar Visual Box */}
        <div className="mt-16 max-w-4xl mx-auto rounded-xl bg-[#0A1628] border border-slate-800 p-4 shadow-2xl relative overflow-hidden">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500/80 inline-block" />
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80 inline-block" />
              <span className="w-2.5 h-2.5 rounded-full bg-green-500/80 inline-block" />
              <span className="ml-2 font-mono text-slate-300">SIDE-SCAN SONAR WATERFALL ENGINE v11</span>
            </div>
            <div className="flex items-center gap-3 font-mono text-[11px]">
              <span className="text-cyan-400">FREQ: 400 kHz</span>
              <span>SWATH: 150m</span>
              <span className="text-green-400">FPS: 30.0</span>
            </div>
          </div>

          <div className="relative h-64 sm:h-80 w-full bg-[#050B14] rounded-lg overflow-hidden mt-3 flex items-center justify-center">
            {/* Sonar Grid overlay */}
            <div className="absolute inset-0 bg-[radial-gradient(#06b6d4_1px,transparent_1px)] [background-size:24px_24px] opacity-20" />

            {/* Sonar Radar sweep circle */}
            <div className="relative w-56 h-56 rounded-full border border-cyan-500/40 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border border-cyan-500/20 scale-75" />
              <div className="absolute inset-0 rounded-full border border-cyan-500/20 scale-50" />
              <div className="w-full h-0.5 bg-cyan-500/20 absolute" />
              <div className="h-full w-0.5 bg-cyan-500/20 absolute" />
              <div className="absolute inset-0 rounded-full origin-center animate-radar-sweep bg-[conic-gradient(from_0deg,transparent_0_300deg,#06b6d4_360deg)] opacity-30" />
              
              {/* Radar Target Blips */}
              <div className="absolute top-12 right-14 w-3 h-3 bg-red-500 rounded-full animate-ping" />
              <div className="absolute top-12 right-14 w-2.5 h-2.5 bg-red-500 rounded-full" />
              <div className="absolute bottom-16 left-12 w-2.5 h-2.5 bg-yellow-400 rounded-full animate-pulse" />
              <div className="absolute bottom-20 right-20 w-2 h-2 bg-cyan-400 rounded-full" />
            </div>

            {/* Bounding Box Simulation Overlays */}
            <div className="absolute top-8 right-12 border-2 border-red-500 bg-red-500/10 px-2 py-1 rounded text-[10px] font-mono text-red-300">
              [CRITICAL] Ghost Net · 94.6%
            </div>
            <div className="absolute bottom-8 left-16 border-2 border-yellow-400 bg-yellow-400/10 px-2 py-1 rounded text-[10px] font-mono text-yellow-300">
              [HIGH] Pipeline Anomaly · 96.8%
            </div>
          </div>
        </div>

        {/* Key Platform Statistics */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          <div className="bg-[#0A1628] border border-slate-800 rounded-xl p-6 text-center">
            <div className="text-4xl sm:text-5xl font-black text-white tracking-tight font-mono">50,000+</div>
            <p className="text-xs uppercase font-mono text-cyan-400 mt-2 font-bold tracking-wider">Images Processed</p>
            <p className="text-xs text-slate-400 mt-1">High-speed batch processing from MoES acoustic towfishes & AUVs</p>
          </div>

          <div className="bg-[#0A1628] border border-slate-800 rounded-xl p-6 text-center">
            <div className="text-4xl sm:text-5xl font-black text-cyan-400 tracking-tight font-mono">95%</div>
            <p className="text-xs uppercase font-mono text-cyan-400 mt-2 font-bold tracking-wider">Detection Accuracy</p>
            <p className="text-xs text-slate-400 mt-1">Trained on marine acoustic debris, shipwrecks, and pipeline breaches</p>
          </div>

          <div className="bg-[#0A1628] border border-slate-800 rounded-xl p-6 text-center">
            <div className="text-4xl sm:text-5xl font-black text-white tracking-tight font-mono">1,200+</div>
            <p className="text-xs uppercase font-mono text-cyan-400 mt-2 font-bold tracking-wider">Marine Surveys</p>
            <p className="text-xs text-slate-400 mt-1">Active acoustic mapping in Bay of Bengal, Arabian Sea & Coral Reefs</p>
          </div>
        </div>

        {/* Core Platform Capabilities Grid */}
        <div className="mt-24 text-left max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black text-white tracking-tight">Full-Spectrum Underwater Intelligence</h2>
            <p className="text-sm text-slate-400 mt-2 max-w-xl mx-auto">
              Automated end-to-end pipeline reducing manual inspection time by over 80% with MoES regulatory reporting.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-[#0A1628] border border-slate-800 hover:border-cyan-500/40 rounded-xl p-6 transition-all group">
              <div className="w-12 h-12 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center mb-4 text-cyan-400 group-hover:scale-105 transition-transform">
                <Cpu className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-white">YOLOv11 & Gemini AI Vision</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Dual AI architecture classifying 6 marine object categories: Plastics, Ghost Nets, Shipwrecks, Pipelines, Rocks, and Seafloor Anomalies.
              </p>
            </div>

            <div className="bg-[#0A1628] border border-slate-800 hover:border-cyan-500/40 rounded-xl p-6 transition-all group">
              <div className="w-12 h-12 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center mb-4 text-cyan-400 group-hover:scale-105 transition-transform">
                <Radio className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-white">Real-Time Acoustic Telemetry</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Live stream monitoring of active AUV towfishes, automated risk scoring, and instant broadcast notifications for critical maritime hazards.
              </p>
            </div>

            <div className="bg-[#0A1628] border border-slate-800 hover:border-cyan-500/40 rounded-xl p-6 transition-all group">
              <div className="w-12 h-12 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center mb-4 text-cyan-400 group-hover:scale-105 transition-transform">
                <MapPin className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-white">Interactive Marine GIS Map</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Geospatial heatmap layer, bathymetric track lines, depth stratification, and clustering along vulnerable Indian coastal zones.
              </p>
            </div>

            <div className="bg-[#0A1628] border border-slate-800 hover:border-cyan-500/40 rounded-xl p-6 transition-all group">
              <div className="w-12 h-12 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center mb-4 text-cyan-400 group-hover:scale-105 transition-transform">
                <BarChart2 className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-white">Historical Trend Analytics</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Track marine debris accumulation rates, spatial spread over time, and compare seasonal environmental pollution shifts.
              </p>
            </div>

            <div className="bg-[#0A1628] border border-slate-800 hover:border-cyan-500/40 rounded-xl p-6 transition-all group">
              <div className="w-12 h-12 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center mb-4 text-cyan-400 group-hover:scale-105 transition-transform">
                <FileCheck2 className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-white">Government Compliance Reports</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                One-click export of formal MoES PDF inspection dossiers, Excel matrices, and raw CSV coordinates for ocean conservation teams.
              </p>
            </div>

            <div className="bg-[#0A1628] border border-slate-800 hover:border-cyan-500/40 rounded-xl p-6 transition-all group">
              <div className="w-12 h-12 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center mb-4 text-cyan-400 group-hover:scale-105 transition-transform">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-white">Role-Based Access Control</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Custom access levels for Super Admins (MoES), Analysts (Coast Guard), and Researchers (NIO / Oceanographic Institutes).
              </p>
            </div>
          </div>
        </div>

        {/* Role Login Selection Box */}
        <div className="mt-20 max-w-3xl mx-auto bg-[#0A1628] border border-slate-800 rounded-xl p-8 text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-mono mb-3">
            <span>Authentication Clearance Selection</span>
          </div>
          <h3 className="text-xl font-bold text-white tracking-tight">Select Operational Role for Login</h3>
          <p className="text-xs text-slate-400 mt-1">Your operational role is locked upon login for security compliance. To switch roles, you must log out.</p>
          
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button
              onClick={() => {
                onSelectRole('SUPER_ADMIN');
                onEnterApp('dashboard');
              }}
              className="p-4 rounded-lg bg-[#07101E] hover:bg-slate-800 border border-slate-800 hover:border-cyan-500 text-left transition-all group focus:outline-none"
            >
              <span className="text-[10px] font-mono text-cyan-400 uppercase font-bold">Level-3 Clearance</span>
              <p className="font-bold text-white text-sm mt-1">Dr. Vinay (MoES)</p>
              <p className="text-[11px] text-slate-400 mt-1">Super Admin: Fleet swarm, user RBAC governance, AI thresholds & all sectors.</p>
            </button>

            <button
              onClick={() => {
                onSelectRole('ANALYST');
                onEnterApp('dashboard');
              }}
              className="p-4 rounded-lg bg-[#07101E] hover:bg-slate-800 border border-slate-800 hover:border-green-500 text-left transition-all group focus:outline-none"
            >
              <span className="text-[10px] font-mono text-green-400 uppercase font-bold">Level-2 Tactical</span>
              <p className="font-bold text-white text-sm mt-1">Lt. Cdr. Priya (ICG)</p>
              <p className="text-[11px] text-slate-400 mt-1">Analyst: Sonar YOLO ingestion, ROV salvage routing, live feeds & reports.</p>
            </button>

            <button
              onClick={() => {
                onSelectRole('RESEARCHER');
                onEnterApp('dashboard');
              }}
              className="p-4 rounded-lg bg-[#07101E] hover:bg-slate-800 border border-slate-800 hover:border-purple-500 text-left transition-all group focus:outline-none"
            >
              <span className="text-[10px] font-mono text-purple-400 uppercase font-bold">Level-2 Science</span>
              <p className="font-bold text-white text-sm mt-1">Prof. Rajesh (NIO)</p>
              <p className="text-[11px] text-slate-400 mt-1">Researcher: 3D Bathymetry DEM, INCOIS drift modeling & volumetric physics.</p>
            </button>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-800 py-8 text-center text-xs text-slate-400 font-mono">
        <p>© 2026 AquaGuard AI — Ministry of Earth Sciences (MoES) · Problem Code SIH26057</p>
        <p className="text-[11px] text-slate-500 mt-1">“Protecting Oceans with Real-Time AI-Powered Underwater Intelligence.”</p>
      </footer>
    </div>
  );
};
