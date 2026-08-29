import React, { useState } from 'react';
import { 
  Users as UsersIcon, 
  ShieldCheck, 
  UserPlus, 
  Search, 
  Mail, 
  Building, 
  CheckCircle, 
  AlertCircle,
  Key,
  Trash2,
  Edit,
  Shield
} from 'lucide-react';
import { User, UserRole } from '../../types';

interface UsersViewProps {
  currentUser: User;
  users: User[];
  onUpdateRole: (userId: string, newRole: UserRole) => void;
  onAddUser: (user: User) => void;
}

export const UsersView: React.FC<UsersViewProps> = ({
  currentUser,
  users,
  onUpdateRole,
  onAddUser,
}) => {
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState<string>('ALL');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New user form state
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newOrg, setNewOrg] = useState('Indian Coast Guard (ICG)');
  const [newRole, setNewRole] = useState<UserRole>('ANALYST');

  const filteredUsers = users.filter(u => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) || 
                        u.email.toLowerCase().includes(search.toLowerCase()) ||
                        u.organization?.toLowerCase().includes(search.toLowerCase());
    const matchRole = filterRole === 'ALL' || u.role === filterRole;
    return matchSearch && matchRole;
  });

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newEmail) return;

    onAddUser({
      id: 'usr-' + Date.now(),
      name: newName,
      email: newEmail,
      role: newRole,
      organization: newOrg,
      avatarUrl: `https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150`,
      isVerified: true,
      createdAt: new Date().toISOString(),
    });

    setIsAddModalOpen(false);
    setNewName('');
    setNewEmail('');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0A1628] border border-slate-800 p-6 rounded-xl">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
              Module 11 · Role-Based Access Control & User Directory
            </span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight mt-1">
            Personnel & Permissions Management
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Manage authenticated analysts across MoES, National Institute of Oceanography (NIO), and Indian Coast Guard.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="px-4 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-[#050B14] rounded-md font-bold text-xs transition-all shadow-[0_0_15px_rgba(6,182,212,0.3)] flex items-center gap-2"
        >
          <UserPlus className="w-4 h-4" />
          <span>Provision New Officer</span>
        </button>
      </div>

      {/* Permissions Matrix Callout */}
      <div className="bg-[#0A1628] border border-slate-800 rounded-xl p-5 space-y-3">
        <h3 className="font-bold text-sm text-white flex items-center gap-2">
          <Key className="w-4 h-4 text-cyan-400" />
          <span>AquaGuard AI RBAC Clearance Matrix</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="bg-[#07101E] p-3 rounded-lg border border-slate-800">
            <span className="text-[10px] font-mono uppercase text-purple-400 font-bold block mb-1">
              SUPER_ADMIN
            </span>
            <p className="text-slate-300 text-[11px] leading-relaxed font-sans">
              Full administrative authority over missions, model configurations, Gemini prompt tuning, and system user provisioning.
            </p>
          </div>

          <div className="bg-[#07101E] p-3 rounded-lg border border-slate-800">
            <span className="text-[10px] font-mono uppercase text-cyan-400 font-bold block mb-1">
              ANALYST (COAST GUARD)
            </span>
            <p className="text-slate-300 text-[11px] leading-relaxed font-sans">
              Upload side-scan sonar waterfall swaths, inspect bounding box detections, launch live telemetry feeds, and compile official PDF dossiers.
            </p>
          </div>

          <div className="bg-[#07101E] p-3 rounded-lg border border-slate-800">
            <span className="text-[10px] font-mono uppercase text-green-400 font-bold block mb-1">
              RESEARCHER (NIO / MOES)
            </span>
            <p className="text-slate-300 text-[11px] leading-relaxed font-sans">
              Interactive marine GIS visualization, spatial heatmap analysis, historical longitudinal trends, and raw hydrographic CSV exports.
            </p>
          </div>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="bg-[#0A1628] border border-slate-800 p-3.5 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 w-full sm:w-auto">
          {['ALL', 'SUPER_ADMIN', 'ANALYST', 'RESEARCHER'].map((role) => (
            <button
              key={role}
              onClick={() => setFilterRole(role)}
              className={`px-3 py-1.5 rounded-md font-mono text-xs font-medium transition-colors ${
                filterRole === role
                  ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              {role.replace('_', ' ')}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search officers / emails..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#07101E] border border-slate-800 rounded-md pl-9 pr-3 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 font-mono"
          />
        </div>
      </div>

      {/* Officers Table */}
      <div className="bg-[#0A1628] border border-slate-800 rounded-xl overflow-hidden shadow-xl">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px] bg-[#07101E]">
              <th className="p-4">Personnel</th>
              <th className="p-4">Affiliated Agency</th>
              <th className="p-4">Role Clearance</th>
              <th className="p-4">Status</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filteredUsers.map((u) => (
              <tr key={u.id} className="hover:bg-slate-800/40 transition-colors">
                <td className="p-4 flex items-center gap-3">
                  <img
                    src={u.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                    alt={u.name}
                    className="w-8 h-8 rounded-full object-cover border border-cyan-500/40"
                  />
                  <div>
                    <h4 className="font-semibold text-white">{u.name}</h4>
                    <p className="text-[11px] text-slate-400 font-mono">{u.email}</p>
                  </div>
                </td>
                <td className="p-4 text-slate-300">
                  <div className="flex items-center gap-1.5">
                    <Building className="w-3.5 h-3.5 text-slate-400" />
                    <span>{u.organization || 'Ministry of Earth Sciences'}</span>
                  </div>
                </td>
                <td className="p-4">
                  <select
                    value={u.role}
                    onChange={(e) => onUpdateRole(u.id, e.target.value as UserRole)}
                    className="bg-[#07101E] border border-slate-800 rounded-md px-2.5 py-1 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
                  >
                    <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                    <option value="ANALYST">ANALYST</option>
                    <option value="RESEARCHER">RESEARCHER</option>
                  </select>
                </td>
                <td className="p-4">
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono bg-green-500/10 text-green-400 border border-green-500/20 px-2 py-0.5 rounded-full font-semibold">
                    <CheckCircle className="w-3 h-3" /> ACTIVE
                  </span>
                </td>
                <td className="p-4 text-right">
                  <button
                    onClick={() => onUpdateRole(u.id, u.role === 'SUPER_ADMIN' ? 'ANALYST' : 'SUPER_ADMIN')}
                    className="text-xs text-cyan-400 hover:text-cyan-300 font-mono font-medium"
                  >
                    Toggle Admin
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Provision Officer Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-[#0A1628] border border-slate-800 rounded-xl shadow-2xl overflow-hidden">
            <div className="px-6 py-4 bg-[#07101E] border-b border-slate-800 flex items-center justify-between">
              <h3 className="font-bold text-sm text-white">Provision Authenticated Officer</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleCreateUser} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Full Officer Name *</label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Commander R. K. Nair"
                  className="w-full bg-[#07101E] border border-slate-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Official Email Address *</label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="officer@icg.gov.in"
                  className="w-full bg-[#07101E] border border-slate-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Affiliated Organization</label>
                <input
                  type="text"
                  value={newOrg}
                  onChange={(e) => setNewOrg(e.target.value)}
                  placeholder="Indian Coast Guard / MoES"
                  className="w-full bg-[#07101E] border border-slate-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Clearance Role</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as UserRole)}
                  className="w-full bg-[#07101E] border border-slate-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-cyan-500 font-mono"
                >
                  <option value="ANALYST">Analyst (Coast Guard Sonar Uploads & Reports)</option>
                  <option value="RESEARCHER">Researcher (NIO GIS & Analytics)</option>
                  <option value="SUPER_ADMIN">Super Admin (Full Governance)</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-md bg-[#07101E] hover:bg-slate-800 text-slate-300 font-mono text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md bg-cyan-500 hover:bg-cyan-400 text-[#050B14] font-bold text-xs"
                >
                  Confirm Provisioning
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
