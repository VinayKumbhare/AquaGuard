import React from 'react';
import { 
  LayoutDashboard, 
  Compass, 
  UploadCloud, 
  ScanSearch, 
  Map, 
  Radio, 
  BarChart3, 
  FileText, 
  Cpu, 
  Sparkles,
  LifeBuoy,
  AlertTriangle
} from 'lucide-react';
import { User, UserRole } from '../../types';

interface SidebarProps {
  currentRoute: string;
  onNavigate: (route: string, params?: any) => void;
  currentUser?: User;
  userRole?: UserRole;
  activeMissionCount?: number;
  hazardAlertCount?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentRoute,
  onNavigate,
  currentUser,
  userRole = currentUser?.role || 'SUPER_ADMIN',
  activeMissionCount = 3,
  hazardAlertCount = 2,
}) => {
  const navItems = [
    {
      id: 'dashboard',
      label: 'Live Monitoring',
      icon: LayoutDashboard,
      roles: ['SUPER_ADMIN', 'ANALYST', 'RESEARCHER'],
    },
    {
      id: 'ai-studio',
      label: 'AI Intelligence Suite',
      icon: Sparkles,
      badge: 'Gemini + Veo',
      roles: ['SUPER_ADMIN', 'ANALYST', 'RESEARCHER'],
    },
    {
      id: 'missions',
      label: 'Missions',
      icon: Compass,
      badge: `${activeMissionCount} Active`,
      roles: ['SUPER_ADMIN', 'ANALYST', 'RESEARCHER'],
    },
    {
      id: 'upload',
      label: 'Sonar Ingestion',
      icon: UploadCloud,
      badge: 'YOLOv11',
      roles: ['SUPER_ADMIN', 'ANALYST'],
    },
    {
      id: 'results',
      label: 'Detection Results',
      icon: ScanSearch,
      roles: ['SUPER_ADMIN', 'ANALYST', 'RESEARCHER'],
    },
    {
      id: 'map',
      label: 'Marine Map GIS',
      icon: Map,
      roles: ['SUPER_ADMIN', 'ANALYST', 'RESEARCHER'],
    },
    {
      id: 'livestream',
      label: 'Live Sonar Stream',
      icon: Radio,
      pulse: true,
      roles: ['SUPER_ADMIN', 'ANALYST', 'RESEARCHER'],
    },
    {
      id: 'analytics',
      label: 'Environmental Analytics',
      icon: BarChart3,
      roles: ['SUPER_ADMIN', 'ANALYST', 'RESEARCHER'],
    },
    {
      id: 'reports',
      label: 'MoES Reports',
      icon: FileText,
      roles: ['SUPER_ADMIN', 'ANALYST', 'RESEARCHER'],
    },
    {
      id: 'settings',
      label: 'System Calibration',
      icon: Cpu,
      roles: ['SUPER_ADMIN', 'ANALYST'],
    },
  ];

  const visibleItems = navItems.filter(item => item.roles.includes(userRole));

  return (
    <aside className="w-64 bg-[#07101E] border-r border-slate-800 flex flex-col shrink-0 justify-between transition-all">
      <div className="p-3 space-y-1">
        <div className="px-3 py-2 text-[10px] font-mono uppercase tracking-widest text-slate-500 font-semibold">
          Station Controls
        </div>

        <nav className="space-y-1">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentRoute === item.id;

            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-xs font-medium transition-colors text-left ${
                  isActive
                    ? 'bg-cyan-500/10 text-cyan-400 border-l-2 border-cyan-500'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
                id={`nav-link-${item.id}`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
                  <span className="truncate">{item.label}</span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0 ml-2">
                  {item.badge && (
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-slate-900 text-cyan-400 border border-cyan-500/20">
                      {item.badge}
                    </span>
                  )}

                  {item.pulse && (
                    <span className="flex h-2 w-2 relative">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Alert / Telemetry Box */}
      <div className="p-3 border-t border-slate-800">
        <div className="bg-slate-900/60 rounded-lg p-3 border border-slate-800/80">
          <div className="text-[10px] text-slate-500 uppercase tracking-widest font-mono mb-1 flex items-center justify-between">
            <span>Anomaly Alert</span>
            <span className="text-red-400 font-bold font-mono">SECTOR 7-B</span>
          </div>
          <div className="text-xs text-red-400 font-medium mb-1 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3 text-red-400 shrink-0" />
            <span>High Density Debris Zone</span>
          </div>
          <div className="text-[10px] text-slate-400 leading-relaxed font-sans">
            Acoustic shadow footprint detected. Response protocol suggested.
          </div>
          <button
            onClick={() => onNavigate('results')}
            className="mt-2.5 w-full py-1 text-center bg-slate-800 hover:bg-slate-700 text-cyan-400 hover:text-cyan-300 font-mono text-[10px] rounded border border-slate-700 transition-colors uppercase tracking-wider font-semibold"
          >
            Inspect Sector Swath
          </button>
        </div>
      </div>
    </aside>
  );
};
