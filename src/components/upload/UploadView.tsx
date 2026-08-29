import React, { useState } from 'react';
import { 
  UploadCloud, 
  FileCheck, 
  Sparkles, 
  Cpu, 
  Layers, 
  CheckCircle2, 
  AlertCircle, 
  Compass, 
  MapPin, 
  Radio, 
  ArrowRight,
  RefreshCw,
  Sliders
} from 'lucide-react';
import { Mission, SonarImage, User } from '../../types';

interface UploadViewProps {
  missions: Mission[];
  currentUser: User;
  onImageUploaded: (image: SonarImage) => void;
  onNavigate: (route: string, params?: any) => void;
  initialMissionId?: string;
}

const PRESET_SAMPLES = [
  {
    name: 'Visakhapatnam Shelf (Ghost Net & Plastic)',
    url: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=1200&auto=format&fit=crop&q=80',
    depth: 42.5,
    freq: 400,
    missionId: 'msn-001',
    fileName: 'VISAKH_SSS_WATERFALL_0842.png',
  },
  {
    name: 'Mumbai High (Pipeline Anomaly & Anchor Scour)',
    url: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=1200&auto=format&fit=crop&q=80',
    depth: 78.0,
    freq: 900,
    missionId: 'msn-002',
    fileName: 'MUMBAI_HIGH_SSS_CORRIDOR_119.png',
  },
  {
    name: 'Gulf of Mannar Coral Biosphere (Abandoned Trawl Net)',
    url: 'https://images.unsplash.com/photo-1544551763-77ef2d0cf96c?w=1200&auto=format&fit=crop&q=80',
    depth: 14.2,
    freq: 900,
    missionId: 'msn-003',
    fileName: 'MANNAR_CORAL_DEBRIS_SCAN_512.png',
  },
  {
    name: 'Cochin Port Channel (Submerged Timber Wreck)',
    url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&auto=format&fit=crop&q=80',
    depth: 21.4,
    freq: 100,
    missionId: 'msn-004',
    fileName: 'COCHIN_CHANNEL_TOW_045.png',
  }
];

export const UploadView: React.FC<UploadViewProps> = ({
  missions,
  currentUser,
  onImageUploaded,
  onNavigate,
  initialMissionId,
}) => {
  const [selectedMissionId, setSelectedMissionId] = useState(initialMissionId || missions[0]?.id || 'msn-001');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(PRESET_SAMPLES[0].url);
  const [fileName, setFileName] = useState<string>(PRESET_SAMPLES[0].fileName);
  const [depth, setDepth] = useState<number>(PRESET_SAMPLES[0].depth);
  const [frequencyKhz, setFrequencyKhz] = useState<number>(PRESET_SAMPLES[0].freq);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState<number>(0);
  const [progressPct, setProgressPct] = useState<number>(0);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [createdImage, setCreatedImage] = useState<SonarImage | null>(null);

  const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFileInput(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFileInput(e.target.files[0]);
    }
  };

  const processFileInput = (file: File) => {
    setSelectedFile(file);
    setFileName(file.name);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setUploadSuccess(false);
  };

  const handlePresetSelect = (preset: typeof PRESET_SAMPLES[0]) => {
    setSelectedMissionId(preset.missionId);
    setPreviewUrl(preset.url);
    setFileName(preset.fileName);
    setDepth(preset.depth);
    setFrequencyKhz(preset.freq);
    setSelectedFile(null);
    setUploadSuccess(false);
  };

  const startPipeline = async () => {
    setIsProcessing(true);
    setProcessingStep(1);
    setProgressPct(20);

    const steps = [
      { step: 1, pct: 20, delay: 400 }, // Preprocessing & Despeckle
      { step: 2, pct: 45, delay: 500 }, // CLAHE Contrast Enhancement
      { step: 3, pct: 70, delay: 600 }, // YOLOv11 Neural Inference
      { step: 4, pct: 90, delay: 500 }, // Gemini Multimodal Risk Scoring
      { step: 5, pct: 100, delay: 300 }, // Storage & Broadcast
    ];

    for (const s of steps) {
      await new Promise(r => setTimeout(r, s.delay));
      setProcessingStep(s.step);
      setProgressPct(s.pct);
    }

    const currentMission = missions.find(m => m.id === selectedMissionId) || missions[0];
    
    // Construct Detection Objects based on current selection
    const mockDetections = [
      {
        id: 'det-' + Date.now() + '-1',
        imageId: 'img-' + Date.now(),
        imageFileName: fileName,
        missionId: currentMission.id,
        missionName: currentMission.missionName,
        objectClass: (fileName.includes('MUMBAI') ? 'Pipe' : fileName.includes('COCHIN') ? 'Wreck' : 'Net') as any,
        confidenceScore: 95.4,
        riskLevel: (fileName.includes('COCHIN') ? 'HIGH' : 'CRITICAL') as any,
        bbox: { x: 30, y: 25, width: 28, height: 32 },
        objectAreaM2: 64.0,
        objectDepthM: depth,
        anomalyScore: 92.0,
        classificationNotes: `Automated YOLOv11 + Gemini Sonar Engine detection. Distinct acoustic shadow confirming high-risk seafloor hazard.`,
        latitude: currentMission.latitude + (Math.random() - 0.5) * 0.01,
        longitude: currentMission.longitude + (Math.random() - 0.5) * 0.01,
        createdAt: new Date().toISOString(),
        aiModel: 'YOLOv11-Marine-X + Gemini Vision',
      },
      {
        id: 'det-' + Date.now() + '-2',
        imageId: 'img-' + Date.now(),
        imageFileName: fileName,
        missionId: currentMission.id,
        missionName: currentMission.missionName,
        objectClass: 'Plastic' as any,
        confidenceScore: 88.6,
        riskLevel: 'HIGH' as any,
        bbox: { x: 65, y: 55, width: 16, height: 18 },
        objectAreaM2: 20.5,
        objectDepthM: depth + 0.4,
        anomalyScore: 78.0,
        classificationNotes: `Dense polymer bundle and synthetic marine litter formation.`,
        latitude: currentMission.latitude + (Math.random() - 0.5) * 0.01,
        longitude: currentMission.longitude + (Math.random() - 0.5) * 0.01,
        createdAt: new Date().toISOString(),
        aiModel: 'YOLOv11-Marine-X',
      }
    ];

    const newSonarImg: SonarImage = {
      id: 'img-' + Date.now(),
      missionId: currentMission.id,
      fileName,
      fileUrl: previewUrl,
      fileSize: 4200000,
      imageWidth: 1920,
      imageHeight: 1080,
      latitude: currentMission.latitude,
      longitude: currentMission.longitude,
      depth,
      frequencyKhz,
      captureTime: new Date().toISOString(),
      uploadStatus: 'COMPLETED',
      uploadedBy: currentUser.name,
      detections: mockDetections,
      createdAt: new Date().toISOString(),
    };

    onImageUploaded(newSonarImg);
    setCreatedImage(newSonarImg);
    setIsProcessing(false);
    setUploadSuccess(true);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-[#0A1628] border border-slate-800 p-6 rounded-xl">
        <div className="flex items-center gap-2">
          <UploadCloud className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
            Module 3 & 4 · Sonar Ingestion & AI Detection Engine
          </span>
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight mt-1">
          Side-Scan Sonar Imagery Ingestion
        </h1>
        <p className="text-xs text-slate-400 mt-0.5">
          Upload raw side-scan sonar waterfall swaths (.png, .jpg, .tiff) for automated acoustic despeckling, YOLOv11 detection, and Gemini ecological assessment.
        </p>
      </div>

      {/* Preset Library Quick Pick */}
      <div className="bg-[#0A1628] border border-slate-800 p-4 rounded-xl space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono uppercase text-slate-400 font-semibold flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> Standard Sonar Datasets (Quick Test)
          </span>
          <span className="text-[11px] text-slate-500 font-mono">1-click instant load</span>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {PRESET_SAMPLES.map((preset) => (
            <button
              key={preset.name}
              onClick={() => handlePresetSelect(preset)}
              className={`p-3 rounded-lg border text-left transition-all ${
                previewUrl === preset.url
                  ? 'bg-cyan-500/10 border-cyan-500/60 text-white shadow-sm'
                  : 'bg-[#07101E] border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <p className="text-xs font-semibold truncate text-slate-200">{preset.name}</p>
              <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400 mt-1">
                <span className="text-cyan-400">{preset.freq} kHz</span>
                <span>•</span>
                <span>{preset.depth}m depth</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Upload Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Drag & Drop Zone & Metadata Configuration */}
        <div className="lg:col-span-2 space-y-5">
          {/* Metadata Parameters */}
          <div className="bg-[#0A1628] border border-slate-800 p-5 rounded-xl space-y-4">
            <h3 className="font-bold text-sm uppercase tracking-wider text-slate-300 font-mono">1. Mission & Sonar Metadata</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block text-slate-400 mb-1">Target Mission *</label>
                <select
                  value={selectedMissionId}
                  onChange={(e) => setSelectedMissionId(e.target.value)}
                  className="w-full bg-[#07101E] border border-slate-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                >
                  {missions.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.missionName} ({m.locationName})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Seafloor Depth (m)</label>
                <input
                  type="number"
                  value={depth}
                  onChange={(e) => setDepth(parseFloat(e.target.value) || 0)}
                  className="w-full bg-[#07101E] border border-slate-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Sonar Frequency</label>
                <select
                  value={frequencyKhz}
                  onChange={(e) => setFrequencyKhz(parseInt(e.target.value))}
                  className="w-full bg-[#07101E] border border-slate-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                >
                  <option value={100}>100 kHz (Deep Fairway Sweeper)</option>
                  <option value={400}>400 kHz (Standard High-Res Debris)</option>
                  <option value={900}>900 kHz (Ultra High-Res Anomaly/Net)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Drag & Drop Box */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleFileDrop}
            className="bg-[#0A1628] border-2 border-dashed border-slate-800 hover:border-cyan-500/50 rounded-xl p-8 text-center transition-all cursor-pointer relative"
          >
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.tiff,.tif"
              onChange={handleFileChange}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              id="file-input-sonar"
            />
            <div className="w-14 h-14 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 flex items-center justify-center mx-auto mb-3">
              <UploadCloud className="w-7 h-7" />
            </div>
            <h4 className="font-bold text-base text-white">
              Drag & Drop Sonar Imagery Here
            </h4>
            <p className="text-xs text-slate-400 mt-1">
              or <span className="text-cyan-400 underline font-medium">browse local files</span>
            </p>
            <p className="text-[11px] text-slate-500 mt-2 font-mono">
              Supported Formats: JPG, PNG, TIFF · Maximum Size: 50 MB per swath
            </p>
          </div>
        </div>

        {/* Right Col: Live Preview & AI Pipeline Visualizer */}
        <div className="bg-[#0A1628] border border-slate-800 p-5 rounded-xl space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-sm uppercase tracking-wider text-slate-300 font-mono">2. Ingestion & Pipeline</h3>
              <span className="text-[10px] font-mono text-green-400 bg-green-500/10 px-2 py-0.5 rounded border border-green-500/20">
                YOLOv11 READY
              </span>
            </div>

            {/* Preview Box */}
            <div className="relative h-44 rounded-lg overflow-hidden bg-black border border-slate-800 mb-4">
              <img
                src={previewUrl}
                alt="Sonar Preview"
                className="w-full h-full object-cover opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
              <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-[11px] text-white">
                <span className="truncate max-w-[170px] font-mono">{fileName}</span>
                <span className="font-mono text-cyan-400">{depth}m · {frequencyKhz}kHz</span>
              </div>
            </div>

            {/* AI Pipeline Steps visualizer */}
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between text-slate-300">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className={`w-3.5 h-3.5 ${processingStep >= 1 ? 'text-green-400' : 'text-slate-600'}`} />
                  <span>1. Despeckle & Normalization</span>
                </span>
                {processingStep === 1 && <RefreshCw className="w-3 h-3 text-cyan-400 animate-spin" />}
              </div>

              <div className="flex items-center justify-between text-slate-300">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className={`w-3.5 h-3.5 ${processingStep >= 2 ? 'text-green-400' : 'text-slate-600'}`} />
                  <span>2. CLAHE Adaptive Contrast</span>
                </span>
                {processingStep === 2 && <RefreshCw className="w-3 h-3 text-cyan-400 animate-spin" />}
              </div>

              <div className="flex items-center justify-between text-slate-300">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className={`w-3.5 h-3.5 ${processingStep >= 3 ? 'text-green-400' : 'text-slate-600'}`} />
                  <span>3. YOLOv11 Multi-Class Debris</span>
                </span>
                {processingStep === 3 && <RefreshCw className="w-3 h-3 text-cyan-400 animate-spin" />}
              </div>

              <div className="flex items-center justify-between text-slate-300">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className={`w-3.5 h-3.5 ${processingStep >= 4 ? 'text-green-400' : 'text-slate-600'}`} />
                  <span>4. Gemini Vision Multimodal Scoring</span>
                </span>
                {processingStep === 4 && <RefreshCw className="w-3 h-3 text-cyan-400 animate-spin" />}
              </div>
            </div>

            {/* Progress Bar */}
            {isProcessing && (
              <div className="mt-4 space-y-1.5">
                <div className="flex justify-between text-[11px] font-mono text-slate-400">
                  <span>Executing Pipeline...</span>
                  <span className="text-cyan-400">{progressPct}%</span>
                </div>
                <div className="w-full bg-[#07101E] rounded-full h-2 overflow-hidden border border-slate-800">
                  <div
                    className="bg-cyan-500 h-2 rounded-full transition-all duration-300 shadow-[0_0_10px_rgba(6,182,212,0.5)]"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Action Trigger */}
          <div className="pt-4 border-t border-slate-800">
            {!uploadSuccess ? (
              <button
                onClick={startPipeline}
                disabled={isProcessing}
                className="w-full py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-[#050B14] font-bold text-xs transition-all shadow-[0_0_15px_rgba(6,182,212,0.25)] flex items-center justify-center gap-2"
                id="btn-run-sonar-ai"
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Processing Sonar Swath...</span>
                  </>
                ) : (
                  <>
                    <Cpu className="w-4 h-4" />
                    <span>Run AI Detection Engine</span>
                  </>
                )}
              </button>
            ) : (
              <div className="space-y-2">
                <div className="p-2.5 rounded-lg bg-green-500/10 border border-green-500/20 text-green-400 text-xs flex items-center gap-2 font-mono">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Detections completed in 1.42s!</span>
                </div>
                <button
                  onClick={() => onNavigate('results')}
                  className="w-full py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-[#050B14] font-bold text-xs transition-all shadow-[0_0_15px_rgba(6,182,212,0.25)] flex items-center justify-center gap-2"
                >
                  <span>Open Sonar Viewer & Results</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
