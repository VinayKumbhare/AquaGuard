import React, { useState } from 'react';
import { 
  Compass, 
  Plus, 
  Calendar, 
  MapPin, 
  Ship, 
  Radio, 
  Layers, 
  Search, 
  CheckCircle, 
  Clock, 
  FileText, 
  AlertTriangle,
  X,
  ArrowRight
} from 'lucide-react';
import { Mission, MissionStatus, User } from '../../types';

interface MissionsViewProps {
  missions: Mission[];
  onCreateMission: (mission: Omit<Mission, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onNavigate: (route: string, params?: any) => void;
  currentUser: User;
}

export const MissionsView: React.FC<MissionsViewProps> = ({
  missions,
  onCreateMission,
  onNavigate,
  currentUser,
}) => {
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // New Mission Form State
  const [name, setName] = useState('');
  const [locationName, setLocationName] = useState('');
  const [lat, setLat] = useState('17.6868');
  const [lng, setLng] = useState('83.2185');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]);
  const [vessel, setVessel] = useState('RV Samudra Ratnakar');
  const [sonarEquipment, setSonarEquipment] = useState('EdgeTech 4200-MP Dual Frequency');

  const filteredMissions = missions.filter(m => {
    const matchesStatus = filterStatus === 'ALL' || m.status === filterStatus;
    const matchesSearch = m.missionName.toLowerCase().includes(search.toLowerCase()) ||
                          m.locationName.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !locationName) return;

    onCreateMission({
      userId: currentUser.id,
      userName: currentUser.name,
      missionName: name,
      locationName,
      latitude: parseFloat(lat) || 17.6868,
      longitude: parseFloat(lng) || 83.2185,
      description,
      startDate,
      endDate,
      status: 'ACTIVE',
      vesselName: vessel,
      sonarEquipment,
      imageCount: 0,
      detectionCount: 0,
      highRiskCount: 0,
    });

    setIsCreateModalOpen(false);
    setName('');
    setLocationName('');
    setDescription('');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0A1628] border border-slate-800 p-6 rounded-2xl relative overflow-hidden shadow-lg">
        <div className="absolute top-0 right-0 w-80 h-full bg-cyan-500/5 blur-3xl pointer-events-none" />
        <div>
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono uppercase text-cyan-400 font-bold tracking-wider">
              Module 3 · MoES Acoustic Operations Grid
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1 font-heading">
            Marine Acoustic Monitoring Missions
          </h1>
          <p className="text-xs text-slate-400 mt-0.5 max-w-2xl font-sans">
            Coordinate multi-frequency side-scan sonar operations, AUV survey sweeps, and national ocean debris mapping.
          </p>
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-cyan-400 hover:from-cyan-400 hover:to-cyan-300 text-[#050B14] rounded-xl font-bold text-xs transition-all shadow-[0_0_20px_rgba(6,182,212,0.35)] flex items-center gap-2 self-start sm:self-auto active:scale-95 z-10"
          id="btn-create-mission-modal"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Register New Mission</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#0A1628] border border-slate-800 p-3.5 rounded-xl shadow-sm">
        <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0 text-xs">
          {['ALL', 'ACTIVE', 'COMPLETED', 'DRAFT'].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-3.5 py-1.5 rounded-lg font-mono text-xs font-semibold transition-all ${
                filterStatus === status
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-xs'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 border border-transparent'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
          <input
            type="text"
            placeholder="Search missions, vessels, sectors..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#07101E] border border-slate-800 rounded-lg pl-10 pr-3.5 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 font-mono shadow-inner"
          />
        </div>
      </div>

      {/* Missions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMissions.map((m) => (
          <div
            key={m.id}
            className="hud-card bg-[#0A1628] border border-slate-800 hover:border-cyan-500/50 rounded-2xl p-5 flex flex-col justify-between transition-all group relative overflow-hidden"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span
                  className={`text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full border uppercase flex items-center gap-1.5 ${
                    m.status === 'ACTIVE'
                      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                      : m.status === 'COMPLETED'
                      ? 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30'
                      : 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                  }`}
                >
                  {m.status === 'ACTIVE' && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  )}
                  <span>{m.status}</span>
                </span>
                <span className="text-[10px] text-slate-400 font-mono">ID: {m.id}</span>
              </div>

              <h3 className="font-bold text-base text-white group-hover:text-cyan-300 transition-colors leading-snug font-heading">
                {m.missionName}
              </h3>

              <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-2 font-mono">
                <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span className="truncate">{m.locationName}</span>
              </div>

              <p className="text-xs text-slate-400 mt-2.5 line-clamp-3 leading-relaxed font-sans">
                {m.description}
              </p>

              {/* Vessel & Equipment Details */}
              <div className="mt-4 pt-3 border-t border-slate-800 grid grid-cols-2 gap-2 text-[11px] text-slate-300">
                <div className="flex items-center gap-1.5 bg-[#07101E] p-2 rounded-lg border border-slate-800/80">
                  <Ship className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span className="truncate font-sans font-medium">{m.vesselName || 'RV Samudra Ratnakar'}</span>
                </div>
                <div className="flex items-center gap-1.5 bg-[#07101E] p-2 rounded-lg border border-slate-800/80">
                  <Radio className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span className="truncate font-mono">{m.sonarEquipment || 'EdgeTech 4200-MP'}</span>
                </div>
              </div>

              {/* Mission Metrics Pill */}
              <div className="mt-3 bg-[#07101E] p-3 rounded-xl border border-slate-800/80 flex items-center justify-between text-xs font-mono shadow-inner">
                <div>
                  <span className="text-slate-500 block text-[9px] font-bold uppercase tracking-wider">SWATHS</span>
                  <span className="text-white font-bold text-sm">{m.imageCount || 0}</span>
                </div>
                <div className="text-center">
                  <span className="text-slate-500 block text-[9px] font-bold uppercase tracking-wider">DETECTIONS</span>
                  <span className="text-cyan-400 font-bold text-sm">{m.detectionCount || 0}</span>
                </div>
                <div className="text-right">
                  <span className="text-slate-500 block text-[9px] font-bold uppercase tracking-wider">HAZARDS</span>
                  <span className="text-red-400 font-bold text-sm">{m.highRiskCount || 0}</span>
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
              <span className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-500" /> {m.startDate}
              </span>
              <button
                onClick={() => onNavigate('upload', { missionId: m.id })}
                className="text-cyan-400 hover:text-cyan-300 font-mono text-xs font-bold flex items-center gap-1 group-hover:translate-x-1 transition-all"
              >
                <span>Upload Sonar</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Create Mission Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-xl bg-[#0A1628] border border-slate-800 rounded-xl shadow-2xl overflow-hidden">
            <div className="px-6 py-4 bg-[#07101E] border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Compass className="w-5 h-5 text-cyan-400" />
                <h3 className="font-bold text-base text-white">Create New Monitoring Mission</h3>
              </div>
              <button onClick={() => setIsCreateModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Mission Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Lakshadweep Atoll Ghost Net & Subsea Debris Survey"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#07101E] border border-slate-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-1">
                  <label className="block text-slate-300 font-medium mb-1">Region / Location *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Kavaratti Channel"
                    value={locationName}
                    onChange={(e) => setLocationName(e.target.value)}
                    className="w-full bg-[#07101E] border border-slate-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Latitude</label>
                  <input
                    type="number"
                    step="any"
                    value={lat}
                    onChange={(e) => setLat(e.target.value)}
                    className="w-full bg-[#07101E] border border-slate-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Longitude</label>
                  <input
                    type="number"
                    step="any"
                    value={lng}
                    onChange={(e) => setLng(e.target.value)}
                    className="w-full bg-[#07101E] border border-slate-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Survey Vessel / AUV</label>
                  <input
                    type="text"
                    value={vessel}
                    onChange={(e) => setVessel(e.target.value)}
                    placeholder="e.g. Sagar Nidhi (MoES)"
                    className="w-full bg-[#07101E] border border-slate-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Side-Scan Sonar Model</label>
                  <input
                    type="text"
                    value={sonarEquipment}
                    onChange={(e) => setSonarEquipment(e.target.value)}
                    placeholder="e.g. Klein 3000 (445/900 kHz)"
                    className="w-full bg-[#07101E] border border-slate-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-[#07101E] border border-slate-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">End Date</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full bg-[#07101E] border border-slate-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Mission Objective & Scope</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Targeting hazardous ghost nets and plastic litter along coral reefs..."
                  className="w-full bg-[#07101E] border border-slate-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 rounded-md bg-[#07101E] hover:bg-slate-800 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-cyan-500 hover:bg-cyan-400 text-[#050B14] font-bold shadow-[0_0_15px_rgba(6,182,212,0.25)]"
                >
                  Register Mission
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
