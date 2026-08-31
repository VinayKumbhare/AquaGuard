import React, { useState } from 'react';
import { 
  Waves, 
  Bell, 
  User as UserIcon, 
  Activity, 
  Search, 
  ChevronDown, 
  ShieldAlert, 
  Radio, 
  CheckCircle,
  ExternalLink,
  Sparkles,
  LogOut,
  Lock,
  Crown,
  Target,
  FlaskConical,
  Shield,
  Sun,
  Moon
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { User, UserRole, SystemNotification, LiveTelemetry } from '../../types';

interface NavbarProps {
  currentUser: User;
  onLogout: () => void;
  notifications: SystemNotification[];
  onMarkNotificationAsRead: (id: string) => void;
  onNavigate: (route: string, params?: any) => void;
  liveTelemetry?: LiveTelemetry;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  currentRoute?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  onLogout,
  notifications,
  onMarkNotificationAsRead,
  onNavigate,
  liveTelemetry = {
    pingId: 'PING-8821',
    timestamp: new Date().toISOString(),
    depthM: 34.2,
    waterTempC: 18.4,
    salinityPsu: 35.1,
    turbidityNtu: 1.8,
    headingDeg: 142.5,
    speedKnots: 3.4,
    sonarPingHz: 400,
    gainDb: 24,
    batteryPct: 92,
    status: 'SCANNING'
  },
  searchQuery = '',
  onSearchChange,
  currentRoute,
}) => {
  const { theme, toggleTheme } = useTheme();
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const roleTheme = currentUser.role === 'SUPER_ADMIN'
    ? { color: 'text-cyan-400', border: 'border-cyan-500/30', bg: 'bg-cyan-500/10', icon: Crown, label: 'Level-3 Super Admin' }
    : currentUser.role === 'ANALYST'
    ? { color: 'text-green-400', border: 'border-green-500/30', bg: 'bg-green-500/10', icon: Target, label: 'Level-2 Tactical Analyst' }
    : { color: 'text-purple-400', border: 'border-purple-500/30', bg: 'bg-purple-500/10', icon: FlaskConical, label: 'Level-2 Marine Researcher' };

  const RoleIcon = roleTheme.icon;

  return (
    <header className="h-16 border-b border-slate-800 bg-[#0A1628]/95 backdrop-blur-md flex items-center justify-between px-4 sm:px-6 shrink-0 z-40 sticky top-0 select-none shadow-sm">
      {/* Brand & Station Indicator */}
      <div className="flex items-center gap-3">
        <button 
          onClick={() => onNavigate('landing')}
          className="flex items-center gap-3 group text-left focus:outline-none"
          id="btn-nav-brand"
          title="AquaGuard AI Mission Portal"
        >
          <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-cyan-600 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.4)] transition-transform group-hover:scale-105">
            <Waves className="w-5 h-5 text-[#050B14] stroke-[2.5]" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-extrabold tracking-tight text-white uppercase font-heading">
              AquaGuard <span className="text-cyan-400">AI</span>
            </span>
          </div>
        </button>
        <div className="hidden sm:inline-flex items-center gap-1.5 ml-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-green-500/10 text-green-400 border border-green-500/30 uppercase tracking-wider font-mono">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></span>
          <span>Station 04 · MoES</span>
        </div>
      </div>

      {/* Center: Live Telemetry Telemetry Pill */}
      <div className="hidden md:flex items-center gap-3.5 bg-[#07101E]/90 border border-slate-800 px-3.5 py-1.5 rounded-xl text-xs shadow-inner">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
          </span>
          <span className="font-mono text-cyan-400 text-xs font-bold uppercase tracking-wider">AUV ACTIVE</span>
        </div>
        <span className="text-slate-700">|</span>
        <button
          onClick={() => onNavigate('ai-studio')}
          className="flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300 font-mono text-xs font-semibold px-2.5 py-0.5 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 rounded-lg transition-all shadow-sm"
        >
          <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
          <span>AI Intelligence Studio</span>
        </button>
        <span className="text-slate-700">|</span>
        <div className="flex items-center gap-2 font-mono">
          <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">Depth</span>
          <span className="text-xs font-bold text-slate-200">{liveTelemetry.depthM}m</span>
        </div>
        <span className="text-slate-700">|</span>
        <button 
          onClick={() => onNavigate('livestream')}
          className="text-cyan-400 hover:text-cyan-300 font-mono text-xs flex items-center gap-1.5 transition-colors px-2 py-0.5 rounded-lg hover:bg-cyan-500/10"
          title="Open Real-Time Sonar Feed"
        >
          <Radio className="w-3.5 h-3.5 animate-pulse text-cyan-400" />
          <span>Live Feed</span>
        </button>
      </div>

      {/* Right Controls: Search, Notifications & User */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Active Clearance Badge (Read-Only) */}
        <div className={`hidden lg:flex items-center gap-1.5 px-3 py-1 rounded-full border ${roleTheme.border} ${roleTheme.bg} ${roleTheme.color} text-xs font-mono font-medium shadow-sm`}>
          <RoleIcon className="w-3.5 h-3.5" />
          <span>{currentUser.role.replace('_', ' ')}</span>
        </div>

        {/* Search Bar */}
        {onSearchChange && (
          <div className="relative hidden xl:block w-44">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search sonar..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full bg-[#07101E] text-xs text-white pl-8 pr-3 py-1.5 rounded-lg border border-slate-800 focus:outline-none focus:border-cyan-500 transition-all placeholder:text-slate-600 font-mono"
              id="input-global-search"
            />
          </div>
        )}

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotifMenu(!showNotifMenu)}
            className="relative p-2 rounded-lg bg-[#07101E] hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-slate-200 transition-all"
            id="btn-notifications-toggle"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-cyan-500 text-[#050B14] font-bold text-[10px] rounded-full flex items-center justify-center shadow-sm font-mono">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifMenu && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-[#0A1628] border border-slate-800 rounded-xl shadow-2xl z-50 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between bg-[#07101E]">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-cyan-400" />
                  <span className="font-semibold text-xs text-white uppercase tracking-wider font-mono">Real-Time Alert Feed</span>
                </div>
                <span className="text-[10px] font-mono text-cyan-400">{unreadCount} unread</span>
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/80">
                {notifications.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-400">No active alerts</div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => {
                        onMarkNotificationAsRead(n.id);
                        if (n.link) onNavigate(n.link);
                        setShowNotifMenu(false);
                      }}
                      className={`p-3 hover:bg-slate-800/50 cursor-pointer transition-colors ${
                        !n.isRead ? 'bg-cyan-500/5 border-l-2 border-cyan-500' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded font-mono ${
                            n.type === 'CRITICAL'
                              ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                              : n.type === 'ALERT'
                              ? 'bg-amber-500/10 text-yellow-400 border border-amber-500/20'
                              : 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                          }`}
                        >
                          {n.type}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <h4 className="text-xs font-semibold text-slate-200 mt-1">{n.title}</h4>
                      <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-2">{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Menu (Fixed Session Role & Logout) */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2.5 p-1.5 pr-2.5 rounded-lg bg-[#07101E] hover:bg-slate-800 border border-slate-800 text-slate-200 transition-all"
            id="btn-user-profile-menu"
          >
            <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-[10px] font-bold text-cyan-400 font-mono">
              {currentUser.name.split(' ').map(n => n[0]).slice(0, 2).join('')}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-semibold leading-none text-white">{currentUser.name.split(' ')[0]}</p>
              <p className={`text-[9px] font-mono uppercase tracking-wider leading-tight mt-0.5 ${roleTheme.color}`}>
                {currentUser.role.replace('_', ' ')}
              </p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-72 bg-[#0A1628] border border-slate-800 rounded-xl shadow-2xl z-50 p-2.5 text-xs">
              {/* User Officer Info Card */}
              <div className="p-3 bg-[#07101E] rounded-lg border border-slate-800 mb-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-cyan-400 font-mono shrink-0">
                    {currentUser.name.slice(0, 2)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-white text-xs truncate">{currentUser.name}</p>
                    <p className="text-slate-400 text-[10px] truncate font-mono">{currentUser.email}</p>
                  </div>
                </div>

                <div className="mt-2.5 pt-2 border-t border-slate-800/80 text-[10px]">
                  <p className="text-slate-400 truncate">{currentUser.organization}</p>
                  <div className="mt-1.5 flex items-center justify-between font-mono">
                    <span className="text-slate-500">Active Clearance:</span>
                    <span className={`px-2 py-0.5 rounded font-bold ${roleTheme.bg} ${roleTheme.color} border ${roleTheme.border}`}>
                      {currentUser.role.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Locked Clearance Information */}
              <div className="px-2 py-1.5 text-[10px] text-slate-400 flex items-center gap-1.5 font-mono mb-2 bg-slate-900/50 rounded border border-slate-800/50">
                <Lock className="w-3 h-3 text-cyan-400 shrink-0" />
                <span>Role locked at login for security compliance</span>
              </div>

              {/* Appearance Mode Section in User Menu */}
              <div className="px-1 py-2 border-t border-slate-800/80 mb-2">
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mb-1.5 px-1">
                  <span>Appearance</span>
                  <span className="text-cyan-400 uppercase font-bold">{theme} Mode</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5 bg-[#07101E] p-1 rounded-lg border border-slate-800">
                  <button
                    onClick={() => theme !== 'dark' && toggleTheme()}
                    className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded text-xs font-mono transition-all ${
                      theme === 'dark'
                        ? 'bg-slate-800 text-cyan-400 border border-cyan-500/30 shadow-sm font-semibold'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Moon className="w-3.5 h-3.5" />
                    <span>Dark</span>
                  </button>
                  <button
                    onClick={() => theme !== 'light' && toggleTheme()}
                    className={`flex items-center justify-center gap-1.5 py-1.5 px-2 rounded text-xs font-mono transition-all ${
                      theme === 'light'
                        ? 'bg-slate-800 text-amber-400 border border-amber-500/30 shadow-sm font-semibold'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Sun className="w-3.5 h-3.5" />
                    <span>Light</span>
                  </button>
                </div>
              </div>

              {/* Logout Action */}
              <div className="border-t border-slate-800 pt-1.5">
                <button
                  onClick={() => {
                    setShowUserMenu(false);
                    onLogout();
                  }}
                  className="w-full px-3 py-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors flex items-center justify-between font-medium text-xs group"
                  id="btn-menu-logout"
                >
                  <div className="flex items-center gap-2">
                    <LogOut className="w-4 h-4 text-red-400 group-hover:translate-x-0.5 transition-transform" />
                    <span>Log Out</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500 group-hover:text-red-400">Exit Station</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Appearance Mode Toggle Quick Button */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg bg-[#07101E] hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-400 transition-all flex items-center gap-1.5 focus:outline-none"
          id="btn-header-theme-toggle"
          title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Appearance`}
          aria-label="Toggle Theme Appearance"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-cyan-600" />
          )}
          <span className="text-xs font-mono hidden md:inline capitalize">
            {theme === 'dark' ? 'Light' : 'Dark'}
          </span>
        </button>

        {/* 1-Click Logout Quick Button */}
        <button
          onClick={onLogout}
          className="p-2 rounded-lg bg-[#07101E] hover:bg-red-500/10 border border-slate-800 hover:border-red-500/30 text-slate-400 hover:text-red-400 transition-all flex items-center gap-1.5"
          id="btn-header-quick-logout"
          title="Log Out of Station"
        >
          <LogOut className="w-4 h-4" />
          <span className="text-xs font-mono hidden md:inline">Logout</span>
        </button>
      </div>
    </header>
  );
};
