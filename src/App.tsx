import React, { useState } from 'react';
import { Shield, LogOut } from 'lucide-react';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { LandingPage } from './components/landing/LandingPage';
import { DashboardView } from './components/dashboard/DashboardView';
import { MissionsView } from './components/missions/MissionsView';
import { UploadView } from './components/upload/UploadView';
import { DetectionResultsView } from './components/results/DetectionResultsView';
import { MarineMapView } from './components/map/MarineMapView';
import { LiveSonarStreamView } from './components/livestream/LiveSonarStreamView';
import { AnalyticsView } from './components/analytics/AnalyticsView';
import { ReportsView } from './components/reports/ReportsView';
import { UsersView } from './components/users/UsersView';
import { SettingsView } from './components/settings/SettingsView';
import { AIStudioView } from './components/ai/AIStudioView';
import { Bathymetry3DView } from './components/bathymetry/Bathymetry3DView';
import { AcousticVolumetricCalculator } from './components/calculator/AcousticVolumetricCalculator';
import { SalvageRouteOptimizer } from './components/salvage/SalvageRouteOptimizer';
import { FleetSwarmManagement } from './components/fleet/FleetSwarmManagement';
import { OceanDriftPredictor } from './components/drift/OceanDriftPredictor';
import { AuthModal } from './components/auth/AuthModal';

import { 
  MOCK_USERS, 
  MOCK_MISSIONS, 
  MOCK_SONAR_IMAGES, 
  MOCK_DETECTIONS, 
  MOCK_NOTIFICATIONS, 
  MOCK_TELEMETRY 
} from './data/mockData';
import { User, UserRole, Mission, SonarImage, Detection, SystemNotification } from './types';

export default function App() {
  // Authentication & Profile State
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [currentUser, setCurrentUser] = useState<User>(MOCK_USERS[0]);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);

  // Navigation State
  const [currentRoute, setCurrentRoute] = useState<string>('landing');
  const [routeParams, setRouteParams] = useState<any>({});

  // Core Data State
  const [missions, setMissions] = useState<Mission[]>(MOCK_MISSIONS);
  const [sonarImages, setSonarImages] = useState<SonarImage[]>(MOCK_SONAR_IMAGES);
  const [detections, setDetections] = useState<Detection[]>(MOCK_DETECTIONS);
  const [notifications, setNotifications] = useState<SystemNotification[]>(MOCK_NOTIFICATIONS);
  const [selectedImage, setSelectedImage] = useState<SonarImage>(MOCK_SONAR_IMAGES[0]);

  // Role Selection on Login
  const handleRoleChange = (role: UserRole) => {
    setCurrentUser(prev => ({
      ...prev,
      role,
      name: role === 'SUPER_ADMIN' 
        ? 'Dr. Vinay Kumbhare' 
        : role === 'ANALYST' 
        ? 'Commander R. K. Nair' 
        : 'Dr. Aditi Sen',
      organization: role === 'SUPER_ADMIN'
        ? 'Ministry of Earth Sciences (MoES)'
        : role === 'ANALYST'
        ? 'Indian Coast Guard (ICG)'
        : 'National Institute of Oceanography (NIO)'
    }));
  };

  // Secure Logout: resets workspace to landing and opens login portal
  const handleLogout = () => {
    handleNavigate('landing');
    setIsAuthModalOpen(true);
  };

  // Notification Mark as Read
  const handleMarkNotificationAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  // Navigation Dispatcher
  const handleNavigate = (route: string, params?: any) => {
    setCurrentRoute(route);
    if (params) setRouteParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Sonar Ingestion Callback
  const handleImageUploaded = (newImage: SonarImage) => {
    setSonarImages(prev => [newImage, ...prev]);
    setSelectedImage(newImage);
    if (newImage.detections) {
      setDetections(prev => [...newImage.detections!, ...prev]);
    }
    // Add real-time notification
    const newNotif: SystemNotification = {
      id: 'notif-' + Date.now(),
      userId: currentUser.id,
      title: 'New Acoustic Swath Ingested',
      message: `Completed YOLOv11 inference on ${newImage.fileName} (${newImage.detections?.length || 0} targets detected).`,
      type: 'ALERT',
      isRead: false,
      link: 'results',
      createdAt: new Date().toISOString()
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  // Mission Creation Callback
  const handleCreateMission = (newMissionData: Omit<Mission, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newMission: Mission = {
      ...newMissionData,
      id: 'msn-' + String(Date.now()).slice(-4),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setMissions(prev => [newMission, ...prev]);
  };

  // User Management Callbacks
  const handleUpdateRole = (userId: string, newRole: UserRole) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
    if (currentUser.id === userId) {
      setCurrentUser(prev => ({ ...prev, role: newRole }));
    }
  };

  const handleAddUser = (newUser: User) => {
    setUsers(prev => [newUser, ...prev]);
  };

  // When on Landing Page, render full screen marketing & system overview
  if (currentRoute === 'landing') {
    return (
      <div className="min-h-screen bg-[#050B14] text-slate-200 flex flex-col font-sans">
        <main className="flex-1">
          <LandingPage
            onEnterApp={(route) => handleNavigate(route || 'dashboard')}
            onSelectRole={handleRoleChange}
            onOpenAuth={() => setIsAuthModalOpen(true)}
          />
        </main>

        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          onLoginSuccess={(user) => {
            setCurrentUser(user);
            handleNavigate('dashboard');
          }}
          currentUser={currentUser}
        />
      </div>
    );
  }

  // Application Workspace Layout (with Sidebar & Top Navigation)
  return (
    <div className="min-h-screen bg-[#050B14] text-slate-200 flex flex-col font-sans antialiased selection:bg-cyan-500/30 selection:text-cyan-300">
      {/* Top Navbar */}
      <Navbar
        currentUser={currentUser}
        onLogout={handleLogout}
        notifications={notifications}
        onMarkNotificationAsRead={handleMarkNotificationAsRead}
        onNavigate={handleNavigate}
        currentRoute={currentRoute}
      />

      {/* Main Workspace Frame */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Interactive Sidebar */}
        <Sidebar
          currentRoute={currentRoute}
          onNavigate={handleNavigate}
          currentUser={currentUser}
          userRole={currentUser.role}
          activeMissionCount={missions.filter(m => m.status === 'ACTIVE').length}
          hazardAlertCount={detections.filter(d => d.riskLevel === 'CRITICAL').length}
          onLogout={handleLogout}
        />

        {/* Dynamic Center Stage Content Viewport */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 max-w-7xl mx-auto w-full">
          {/* Clearance Access Guard for Restricted Admin/Role Pages */}
          {(currentRoute === 'fleet' || currentRoute === 'users' || currentRoute === 'settings') && currentUser.role !== 'SUPER_ADMIN' ? (
            <div className="bg-[#0A1628] border border-amber-500/30 rounded-2xl p-8 text-center max-w-xl mx-auto my-12 shadow-2xl">
              <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400 mb-4">
                <Shield className="w-8 h-8" />
              </div>
              <h2 className="text-xl font-bold text-white font-sans">Super Admin Clearance Required</h2>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                The <strong className="text-slate-200 uppercase font-mono">{currentRoute}</strong> module requires Level-3 Super Administrator authorization (Ministry of Earth Sciences Directorate).
              </p>
              <div className="mt-4 p-3 rounded-lg bg-[#07101E] border border-slate-800 text-[11px] font-mono text-slate-400">
                Current Role: <span className="text-cyan-400 font-bold">{currentUser.role.replace('_', ' ')}</span> ({currentUser.organization})
              </div>
              <div className="mt-6 flex items-center justify-center gap-3">
                <button
                  onClick={() => handleNavigate('dashboard')}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors"
                >
                  Return to Dashboard
                </button>
                <button
                  onClick={handleLogout}
                  className="px-5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-all shadow-[0_0_15px_rgba(245,158,11,0.3)] flex items-center gap-1.5"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out & Switch Role</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {currentRoute === 'dashboard' && (
                <DashboardView
                  currentUser={currentUser}
                  missions={missions}
                  sonarImages={sonarImages}
                  detections={detections}
                  notifications={notifications}
                  liveTelemetry={MOCK_TELEMETRY}
                  onNavigate={handleNavigate}
                  onSelectImageForViewer={(img) => {
                    setSelectedImage(img);
                    handleNavigate('results');
                  }}
                />
              )}

              {currentRoute === 'ai-studio' && (
                <AIStudioView
                  currentUser={currentUser}
                  missions={missions}
                  sonarImages={sonarImages}
                  detections={detections}
                  onNavigate={handleNavigate}
                />
              )}

              {currentRoute === 'bathymetry' && (
                <Bathymetry3DView
                  sonarImages={sonarImages}
                  detections={detections}
                  missions={missions}
                />
              )}

              {currentRoute === 'calculator' && (
                <AcousticVolumetricCalculator />
              )}

              {currentRoute === 'salvage' && (
                <SalvageRouteOptimizer />
              )}

              {currentRoute === 'fleet' && (
                <FleetSwarmManagement />
              )}

              {currentRoute === 'drift' && (
                <OceanDriftPredictor />
              )}

              {currentRoute === 'missions' && (
                <MissionsView
                  missions={missions}
                  onCreateMission={handleCreateMission}
                  onNavigate={handleNavigate}
                  currentUser={currentUser}
                />
              )}

              {currentRoute === 'upload' && (
                <UploadView
                  missions={missions}
                  currentUser={currentUser}
                  onImageUploaded={handleImageUploaded}
                  onNavigate={handleNavigate}
                  initialMissionId={routeParams.missionId}
                />
              )}

              {currentRoute === 'results' && (
                <DetectionResultsView
                  sonarImages={sonarImages}
                  selectedImage={selectedImage}
                  onSelectImage={setSelectedImage}
                  currentUser={currentUser}
                  onNavigate={handleNavigate}
                />
              )}

              {currentRoute === 'map' && (
                <MarineMapView
                  missions={missions}
                  detections={detections}
                  sonarImages={sonarImages}
                  onSelectImageForViewer={(img) => {
                    setSelectedImage(img);
                    handleNavigate('results');
                  }}
                  onNavigate={handleNavigate}
                />
              )}

              {currentRoute === 'livestream' && (
                <LiveSonarStreamView
                  liveTelemetry={MOCK_TELEMETRY}
                  sonarImages={sonarImages}
                  onSelectImageForViewer={(img) => {
                    setSelectedImage(img);
                    handleNavigate('results');
                  }}
                  onNavigate={handleNavigate}
                  currentUser={currentUser}
                />
              )}

              {currentRoute === 'analytics' && (
                <AnalyticsView
                  missions={missions}
                  detections={detections}
                  currentUser={currentUser}
                  onNavigate={handleNavigate}
                />
              )}

              {currentRoute === 'reports' && (
                <ReportsView
                  missions={missions}
                  sonarImages={sonarImages}
                  detections={detections}
                  currentUser={currentUser}
                />
              )}

              {currentRoute === 'users' && (
                <UsersView
                  currentUser={currentUser}
                  users={users}
                  onUpdateRole={handleUpdateRole}
                  onAddUser={handleAddUser}
                />
              )}

              {currentRoute === 'settings' && (
                <SettingsView
                  currentUser={currentUser}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Authentication Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
        }}
        currentUser={currentUser}
      />
    </div>
  );
}
