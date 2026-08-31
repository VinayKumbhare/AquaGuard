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
  AlertTriangle,
  Box,
  Calculator,
  Navigation,
  Wind,
  Shield,
  Users,
  Target,
  FlaskConical,
  Crown,
  LogOut,
  Sun,
  Moon
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { User, UserRole } from '../../types';

interface SidebarProps {
  currentRoute: string;
  onNavigate: (route: string, params?: any) => void;
  currentUser?: User;
  userRole?: UserRole;
  activeMissionCount?: number;
  hazardAlertCount?: number;
  onLogout?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentRoute,
  onNavigate,
  currentUser,
  userRole = currentUser?.role || 'SUPER_ADMIN',
  activeMissionCount = 3,
  hazardAlertCount = 2,
  onLogout,
}) => {
  const { theme, toggleTheme } = useTheme();
  const allNavItems = [
    // Core
    {
      id: 'dashboard',
      label: 'Live Monitoring',
      icon: LayoutDashboard,
      roles: ['SUPER_ADMIN', 'ANALYST', 'RESEARCHER'],
      category: 'PRIMARY',
    },
    {
      id: 'ai-studio',
      label: 'AI Intelligence Studio',
      icon: Sparkles,
      badge: 'Gemini + Veo',
      roles: ['SUPER_ADMIN', 'ANALYST', 'RESEARCHER'],
      category: 'PRIMARY',
    },
    {
      id: 'missions',
      label: 'Active Missions',
      icon: Compass,
      badge: `${activeMissionCount} Active`,
      roles: ['SUPER_ADMIN', 'ANALYST', 'RESEARCHER'],
      category: 'PRIMARY',
    },

    // Tactical & Operations (Analyst + Super Admin)
    {
      id: 'upload',
      label: 'Sonar Ingestion (YOLOv11)',
      icon: UploadCloud,
      badge: 'Inference',
      roles: ['SUPER_ADMIN', 'ANALYST'],
      category: 'TACTICAL',
    },
    {
      id: 'salvage',
      label: 'ROV Salvage Optimizer',
      icon: Navigation,
      badge: 'GPX / KML',
      roles: ['SUPER_ADMIN', 'ANALYST'],
      category: 'TACTICAL',
    },
    {
      id: 'livestream',
      label: 'Live Sonar Stream',
      icon: Radio,
      pulse: true,
      roles: ['SUPER_ADMIN', 'ANALYST'],
      category: 'TACTICAL',
    },
    {
      id: 'results',
      label: 'Detection Results',
      icon: ScanSearch,
      roles: ['SUPER_ADMIN', 'ANALYST', 'RESEARCHER'],
      category: 'TACTICAL',
    },

    // Science & Hydrodynamics (Researcher + Super Admin)
    {
      id: 'bathymetry',
      label: '3D Bathymetry DEM',
      icon: Box,
      badge: '3D WebGL',
      roles: ['SUPER_ADMIN', 'RESEARCHER'],
      category: 'SCIENCE',
    },
    {
      id: 'calculator',
      label: 'Acoustic Volumetrics',
      icon: Calculator,
      badge: 'Physics',
      roles: ['SUPER_ADMIN', 'RESEARCHER'],
      category: 'SCIENCE',
    },
    {
      id: 'drift',
      label: 'Ocean Drift Predictor',
      icon: Wind,
      badge: 'INCOIS',
      roles: ['SUPER_ADMIN', 'RESEARCHER'],
      category: 'SCIENCE',
    },
    {
      id: 'analytics',
      label: 'Environmental Analytics',
      icon: BarChart3,
      roles: ['SUPER_ADMIN', 'RESEARCHER'],
      category: 'SCIENCE',
    },
    {
      id: 'map',
      label: 'Marine Map GIS',
      icon: Map,
      roles: ['SUPER_ADMIN', 'ANALYST', 'RESEARCHER'],
      category: 'PRIMARY',
    },
    {
      id: 'reports',
      label: 'MoES Reports',
      icon: FileText,
      roles: ['SUPER_ADMIN', 'ANALYST', 'RESEARCHER'],
      category: 'PRIMARY',
    },

    // Super Admin Exclusive
    {
      id: 'fleet',
      label: 'AUV Swarm Fleet',
      icon: Radio,
      badge: '4 Units',
      roles: ['SUPER_ADMIN'],
      category: 'ADMIN',
    },
    {
      id: 'users',
      label: 'User & Access Governance',
      icon: Users,
      badge: 'RBAC',
      roles: ['SUPER_ADMIN'],
      category: 'ADMIN',
    },
    {
      id: 'settings',
      label: 'System Calibration',
      icon: Cpu,
      badge: 'MoES Config',
      roles: ['SUPER_ADMIN'],
      category: 'ADMIN',
    },
  ];

  const visibleItems = allNavItems.filter(item => item.roles.includes(userRole));

  const roleColor = userRole === 'SUPER_ADMIN' 
    ? 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10'
    : userRole === 'ANALYST'
    ? 'text-green-400 border-green-500/30 bg-green-500/10'
    : 'text-purple-400 border-purple-500/30 bg-purple-500/10';

  const roleIcon = userRole === 'SUPER_ADMIN' 
    ? Crown 
    : userRole === 'ANALYST' 
    ? Target 
    : FlaskConical;

  const RoleIconComponent = roleIcon;

  return (
    <aside className="w-64 bg-[#07101E] border-r border-slate-800 flex flex-col shrink-0 justify-between transition-all select-none">
      <div className="p-3 space-y-3 overflow-y-auto">
        {/* Role Clearance Banner (Read-only, decided at login) */}
        <div className={`p-2.5 rounded-xl border ${roleColor} flex items-center justify-between`}>
          <div className="flex items-center gap-2">
            <RoleIconComponent className="w-4 h-4 shrink-0" />
            <div>
              <div className="text-[10px] uppercase font-mono font-bold leading-none">
                {userRole.replace('_', ' ')}
              </div>
              <div className="text-[9px] text-slate-400 font-sans mt-0.5">
                {userRole === 'SUPER_ADMIN' ? 'Level-3 Unrestricted' : userRole === 'ANALYST' ? 'Level-2 Tactical Ops' : 'Level-2 Marine Science'}
              </div>
            </div>
          </div>

          <div className="text-[9px] font-mono px-2 py-0.5 rounded bg-slate-900/60 text-slate-400 border border-slate-800">
            Active
          </div>
        </div>

        {/* Navigation List */}
        <div>
          <div className="px-3 py-1 text-[10px] font-mono uppercase tracking-widest text-slate-500 font-semibold flex items-center justify-between">
            <span>Enabled Station Tools</span>
            <span className="text-[9px] text-slate-400">{visibleItems.length} active</span>
          </div>

          <nav className="space-y-1 mt-1">
            {visibleItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentRoute === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all text-left group relative ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-500/15 to-transparent text-cyan-300 border-l-2 border-cyan-400 font-bold shadow-xs'
                      : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100 hover:translate-x-0.5'
                  }`}
                  id={`nav-link-${item.id}`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 transition-colors ${isActive ? 'text-cyan-400' : 'text-slate-400 group-hover:text-cyan-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 ml-1.5">
                    {item.badge && (
                      <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded-full border transition-colors ${
                        isActive
                          ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                          : 'bg-slate-900/90 text-slate-400 border-slate-800 group-hover:border-slate-700'
                      }`}>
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
      </div>

      {/* Bottom Alert & Logout Section */}
      <div className="p-3 border-t border-slate-800 bg-[#060D18] space-y-2">
        <div className="bg-slate-900/70 rounded-lg p-3 border border-slate-800/80">
          <div className="text-[10px] text-slate-500 uppercase tracking-widest font-mono mb-1 flex items-center justify-between">
            <span>Operational Alert</span>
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

        {/* Appearance Mode Quick Toggle */}
        <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900/60 border border-slate-800/80 text-xs font-mono">
          <div className="flex items-center gap-1.5 text-slate-400">
            {theme === 'dark' ? (
              <Moon className="w-3.5 h-3.5 text-cyan-400" />
            ) : (
              <Sun className="w-3.5 h-3.5 text-amber-500" />
            )}
            <span className="text-[11px] capitalize">{theme} Mode</span>
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-cyan-400 hover:text-cyan-300 border border-slate-700 transition-colors"
            id="btn-sidebar-theme-toggle"
          >
            Switch to {theme === 'dark' ? 'Light' : 'Dark'}
          </button>
        </div>

        {onLogout && (
          <button
            onClick={onLogout}
            className="w-full py-2 px-3 rounded-lg bg-slate-900/80 hover:bg-red-500/15 border border-slate-800 hover:border-red-500/30 text-slate-400 hover:text-red-400 transition-all flex items-center justify-center gap-2 text-xs font-mono group"
            id="btn-sidebar-logout"
          >
            <LogOut className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            <span>Log Out Station</span>
          </button>
        )}
      </div>
    </aside>
  );
};

