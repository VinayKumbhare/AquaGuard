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
  Sliders,
  Sparkles
} from 'lucide-react';
import { User, UserRole, SystemNotification, LiveTelemetry } from '../../types';

interface NavbarProps {
  currentUser: User;
  onRoleChange: (role: UserRole) => void;
  notifications: SystemNotification[];
  onMarkNotificationAsRead: (id: string) => void;
  onNavigate: (route: string, params?: any) => void;
  liveTelemetry?: LiveTelemetry;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  onOpenAuth: () => void;
  currentRoute?: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  onRoleChange,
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
  onOpenAuth,
  currentRoute,
}) => {
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <header className="h-16 border-b border-slate-800 bg-[#0A1628] flex items-center justify-between px-4 sm:px-6 shrink-0 z-40 sticky top-0">
      {/* Brand & Station Indicator */}
      <div className="flex items-center gap-3">
        <button 
          onClick={() => onNavigate('landing')}
          className="flex items-center gap-3 group text-left focus:outline-none"
          id="btn-nav-brand"
        >
          <div className="w-8 h-8 bg-cyan-500 rounded flex items-center justify-center shadow-[0_0_12px_rgba(6,182,212,0.35)] transition-transform group-hover:scale-105">
            <Waves className="w-5 h-5 text-[#050B14]" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold tracking-tight text-white uppercase font-sans">
              AquaGuard <span className="text-cyan-400">AI</span>
            </span>
          </div>
        </button>
        <span className="hidden sm:inline-flex ml-2 px-2 py-0.5 rounded text-[10px] font-bold bg-green-500/10 text-green-400 border border-green-500/20 uppercase tracking-wide">
          Live: Station 04 · MoES
        </span>
      </div>

      {/* Center: Live Telemetry Telemetry Pill */}
      <div className="hidden md:flex items-center gap-4 bg-[#07101E] border border-slate-800 px-4 py-1.5 rounded-lg text-xs">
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
          className="flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300 font-mono text-xs font-semibold px-2 py-0.5 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 rounded transition-all"
        >
          <Sparkles className="w-3 h-3 text-cyan-400 animate-pulse" />
          <span>AI Intelligence Studio</span>
        </button>
        <span className="text-slate-700">|</span>
        <div className="flex flex-col items-start leading-tight">
          <span className="text-[9px] text-slate-500 uppercase tracking-widest font-mono">Depth</span>
          <span className="text-xs font-mono text-slate-200">{liveTelemetry.depthM}m</span>
        </div>
        <span className="text-slate-700">|</span>
        <button 
          onClick={() => onNavigate('livestream')}
          className="text-cyan-400 hover:text-cyan-300 font-mono text-xs flex items-center gap-1.5 transition-colors"
          title="Open Real-Time Sonar Feed"
        >
          <Radio className="w-3 h-3 animate-pulse text-cyan-400" />
          <span>Feed</span>
        </button>
      </div>

      {/* Right Controls: Search, Notifications & User */}
      <div className="flex items-center gap-3 sm:gap-5">
        {/* Search Bar */}
        {onSearchChange && (
          <div className="relative hidden xl:block w-48">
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

        {/* User Profile & Role Selector */}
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
              <p className="text-[9px] text-cyan-400 font-mono uppercase tracking-wider leading-tight mt-0.5">{currentUser.role.replace('_', ' ')}</p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-64 bg-[#0A1628] border border-slate-800 rounded-xl shadow-2xl z-50 p-2 text-xs">
              <div className="px-3 py-2 border-b border-slate-800 mb-2">
                <p className="font-semibold text-white">{currentUser.name}</p>
                <p className="text-slate-400 text-[11px] truncate font-mono">{currentUser.email}</p>
                <p className="text-[10px] text-cyan-400 mt-0.5">{currentUser.organization}</p>
              </div>

              <div className="px-3 py-1 text-[10px] font-mono font-semibold text-slate-500 uppercase tracking-widest flex items-center gap-1">
                <Sliders className="w-3 h-3 text-cyan-400" /> Switch Role
              </div>
              <div className="space-y-1 mb-2">
                {(['SUPER_ADMIN', 'ANALYST', 'RESEARCHER'] as UserRole[]).map((r) => (
                  <button
                    key={r}
                    onClick={() => {
                      onRoleChange(r);
                      setShowUserMenu(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 rounded-lg flex items-center justify-between text-xs transition-colors ${
                      currentUser.role === r
                        ? 'bg-cyan-500/10 text-cyan-400 font-medium border border-cyan-500/20'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                    }`}
                  >
                    <span>{r.replace('_', ' ')}</span>
                    {currentUser.role === r && <CheckCircle className="w-3.5 h-3.5 text-cyan-400" />}
                  </button>
                ))}
              </div>

              <div className="border-t border-slate-800 pt-1">
                <button
                  onClick={() => {
                    onOpenAuth();
                    setShowUserMenu(false);
                  }}
                  className="w-full text-left px-3 py-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors flex items-center justify-between font-mono text-[11px]"
                >
                  <span>Portal Auth Switcher</span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
