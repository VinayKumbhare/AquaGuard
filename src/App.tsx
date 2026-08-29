import React, { useState } from 'react';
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

  // Role Switcher Handler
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
        <Navbar
          currentUser={currentUser}
          onRoleChange={handleRoleChange}
          onOpenAuth={() => setIsAuthModalOpen(true)}
          notifications={notifications}
          onMarkAsRead={handleMarkNotificationAsRead}
          onNavigate={handleNavigate}
          currentRoute={currentRoute}
        />
        <main className="flex-1">
          <LandingPage
            onExplorePlatform={() => handleNavigate('dashboard')}
            onDirectUpload={() => handleNavigate('upload')}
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
        onRoleChange={handleRoleChange}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        notifications={notifications}
        onMarkAsRead={handleMarkNotificationAsRead}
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
          activeMissionCount={missions.filter(m => m.status === 'ACTIVE').length}
          hazardAlertCount={detections.filter(d => d.riskLevel === 'CRITICAL').length}
        />

        {/* Dynamic Center Stage Content Viewport */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 max-w-7xl mx-auto w-full">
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
