import React, { useState } from 'react';
import { 
  Settings as SettingsIcon, 
  Cpu, 
  Sliders, 
  Radio, 
  ShieldCheck, 
  Save, 
  CheckCircle, 
  RotateCcw, 
  Database, 
  Sparkles,
  Bot,
  Sun,
  Moon,
  Palette,
  Check
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { User } from '../../types';

interface SettingsViewProps {
  currentUser: User;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ currentUser }) => {
  const { theme, setTheme } = useTheme();
  const [modelType, setModelType] = useState('YOLOv11-Marine-X + Gemini Vision');
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.70);
  const [iouThreshold, setIouThreshold] = useState(0.45);
  const [claheClipLimit, setClaheClipLimit] = useState(2.0);
  const [defaultFrequency, setDefaultFrequency] = useState(400);
  const [enableAuditLogs, setEnableAuditLogs] = useState(true);
  const [enableLiveWebsockets, setEnableLiveWebsockets] = useState(true);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 pb-12 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0A1628] border border-slate-800 p-6 rounded-xl">
        <div>
          <div className="flex items-center gap-2">
            <SettingsIcon className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
              Module 12 · System Calibration & Neural Architecture Config
            </span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight mt-1">
            System & AI Engine Parameters
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Calibrate YOLOv11 neural inference thresholds, workspace appearance modes, CLAHE acoustic despeckling, and Gemini vision reasoning hyperparameters.
          </p>
        </div>

        {savedSuccess && (
          <div className="px-3 py-1.5 rounded-md bg-green-500/10 text-green-400 border border-green-500/20 text-xs font-mono flex items-center gap-1.5 animate-in fade-in">
            <CheckCircle className="w-3.5 h-3.5" />
            <span>Parameters Synced</span>
          </div>
        )}
      </div>

      {/* Section 0: Appearance & Interface Theme */}
      <div className="bg-[#0A1628] border border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-cyan-400" />
            <div>
              <h3 className="font-bold text-sm text-white">Workspace Appearance & Theme</h3>
              <p className="text-xs text-slate-400">Toggle between deep ocean tactical night mode and high-visibility hydrographic lab light mode</p>
            </div>
          </div>
          <span className="text-xs font-mono px-2.5 py-1 rounded bg-slate-800/80 border border-slate-700 text-cyan-400 uppercase font-semibold">
            Active: {theme}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Dark Mode Card */}
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`p-4 rounded-xl border text-left transition-all relative overflow-hidden group ${
              theme === 'dark'
                ? 'bg-[#07101E] border-cyan-500/80 shadow-[0_0_20px_rgba(6,182,212,0.15)] ring-1 ring-cyan-500/50'
                : 'bg-[#07101E]/60 border-slate-800 hover:border-slate-700 opacity-70 hover:opacity-100'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-cyan-400">
                  <Moon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-white">Deep Ocean Abyss (Dark)</h4>
                  <p className="text-[11px] text-slate-400">Optimized for night-bridge & low-light control rooms</p>
                </div>
              </div>
              {theme === 'dark' && (
                <div className="w-5 h-5 rounded-full bg-cyan-500 text-slate-950 flex items-center justify-center">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
              )}
            </div>

            {/* Dark Theme Mini Preview */}
            <div className="mt-3 p-2 rounded-lg bg-[#050B14] border border-slate-800/80 flex items-center justify-between text-[10px] font-mono">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
                <span className="text-cyan-400">SONAR 400kHz</span>
              </div>
              <span className="text-slate-500">#050B14 Canvas</span>
            </div>
          </button>

          {/* Light Mode Card */}
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`p-4 rounded-xl border text-left transition-all relative overflow-hidden group ${
              theme === 'light'
                ? 'bg-slate-100 border-amber-500/80 shadow-[0_0_20px_rgba(245,158,11,0.15)] ring-1 ring-amber-500/50'
                : 'bg-[#07101E]/60 border-slate-800 hover:border-slate-700 opacity-70 hover:opacity-100'
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500">
                  <Sun className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">Hydrographic Lab (Light)</h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">High-contrast daytime bathymetry & report reviews</p>
                </div>
              </div>
              {theme === 'light' && (
                <div className="w-5 h-5 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
              )}
            </div>

            {/* Light Theme Mini Preview */}
            <div className="mt-3 p-2 rounded-lg bg-white border border-slate-300 flex items-center justify-between text-[10px] font-mono text-slate-800">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                <span className="text-cyan-700 font-bold">SONAR 400kHz</span>
              </div>
              <span className="text-slate-500">#F1F5F9 Canvas</span>
            </div>
          </button>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Section 1: Neural Inference & AI Model */}
        <div className="bg-[#0A1628] border border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
            <Cpu className="w-5 h-5 text-cyan-400" />
            <div>
              <h3 className="font-bold text-sm text-white">AI Detection & Multimodal Core</h3>
              <p className="text-xs text-slate-400">Configure side-scan sonar object detection parameters</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
            <div>
              <label className="block text-slate-300 font-medium mb-1.5">Primary Vision Architecture</label>
              <select
                value={modelType}
                onChange={(e) => setModelType(e.target.value)}
                className="w-full bg-[#07101E] border border-slate-800 rounded-md px-3 py-2.5 text-white focus:outline-none focus:border-cyan-500 font-mono text-xs"
              >
                <option value="YOLOv11-Marine-X + Gemini Vision">YOLOv11-Marine-X + Gemini Multimodal Vision (Recommended)</option>
                <option value="Gemini 2.5 Flash Acoustic">Gemini 2.5 Flash Acoustic Fast-Inference</option>
                <option value="YOLOv11-Edge Offline">YOLOv11-Edge (AUV Edge Computing Offline Mode)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-medium mb-1.5">Default Sonar Frequency Band</label>
              <select
                value={defaultFrequency}
                onChange={(e) => setDefaultFrequency(parseInt(e.target.value))}
                className="w-full bg-[#07101E] border border-slate-800 rounded-md px-3 py-2.5 text-white focus:outline-none focus:border-cyan-500 font-mono text-xs"
              >
                <option value={100}>100 kHz (Deep Fairway Long-Range Search)</option>
                <option value={400}>400 kHz (Standard Coastal Habitat Survey)</option>
                <option value={900}>900 kHz (Ultra High-Res Monofilament Net Inspection)</option>
              </select>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1.5">
                <span>Confidence Threshold (Score Cutoff):</span>
                <span className="font-mono text-cyan-400 font-bold">{confidenceThreshold * 100}%</span>
              </div>
              <input
                type="range"
                min="0.3"
                max="0.95"
                step="0.05"
                value={confidenceThreshold}
                onChange={(e) => setConfidenceThreshold(parseFloat(e.target.value))}
                className="w-full accent-cyan-500"
              />
              <p className="text-[10px] text-slate-500 mt-1">
                Detections with confidence below this threshold will be filtered out to eliminate false positives.
              </p>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 mb-1.5">
                <span>IoU (Intersection-over-Union) NMS:</span>
                <span className="font-mono text-cyan-400 font-bold">{iouThreshold}</span>
              </div>
              <input
                type="range"
                min="0.2"
                max="0.8"
                step="0.05"
                value={iouThreshold}
                onChange={(e) => setIouThreshold(parseFloat(e.target.value))}
                className="w-full accent-cyan-500"
              />
              <p className="text-[10px] text-slate-500 mt-1">
                Non-Maximum Suppression threshold to merge overlapping bounding boxes.
              </p>
            </div>
          </div>
        </div>

        {/* Section 2: Sonar Image Preprocessing & Despeckling */}
        <div className="bg-[#0A1628] border border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
            <Sliders className="w-5 h-5 text-cyan-400" />
            <div>
              <h3 className="font-bold text-sm text-white">Acoustic Signal Preprocessing</h3>
              <p className="text-xs text-slate-400">Adaptive histogram equalization & water-column correction</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
            <div>
              <div className="flex justify-between text-slate-300 mb-1.5">
                <span>CLAHE Clip Limit:</span>
                <span className="font-mono text-cyan-400 font-bold">{claheClipLimit.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min="1.0"
                max="5.0"
                step="0.5"
                value={claheClipLimit}
                onChange={(e) => setClaheClipLimit(parseFloat(e.target.value))}
                className="w-full accent-cyan-500"
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-semibold text-white block">Audit Logging & MoES Compliance</span>
                  <span className="text-[11px] text-slate-400">Keep cryptographic records of all AI inspections</span>
                </div>
                <input
                  type="checkbox"
                  checked={enableAuditLogs}
                  onChange={(e) => setEnableAuditLogs(e.target.checked)}
                  className="w-4 h-4 accent-cyan-500"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <span className="font-semibold text-white block">Real-time WebSocket Broadcast</span>
                  <span className="text-[11px] text-slate-400">Transmit critical hazard alerts via Socket.IO</span>
                </div>
                <input
                  type="checkbox"
                  checked={enableLiveWebsockets}
                  onChange={(e) => setEnableLiveWebsockets(e.target.checked)}
                  className="w-4 h-4 accent-cyan-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Action Button Bar */}
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => {
              setConfidenceThreshold(0.70);
              setIouThreshold(0.45);
              setClaheClipLimit(2.0);
              setDefaultFrequency(400);
            }}
            className="px-4 py-2.5 rounded-md bg-[#07101E] hover:bg-slate-800 text-slate-300 text-xs font-mono font-medium transition-colors flex items-center gap-1.5 border border-slate-800"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to Defaults</span>
          </button>
          
          <button
            type="submit"
            className="px-6 py-2.5 rounded-md bg-cyan-500 hover:bg-cyan-400 text-[#050B14] font-bold text-xs transition-all shadow-[0_0_15px_rgba(6,182,212,0.3)] flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>Save Configuration</span>
          </button>
        </div>
      </form>
    </div>
  );
};
