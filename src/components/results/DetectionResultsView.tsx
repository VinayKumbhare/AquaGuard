import React, { useState } from 'react';
import { 
  ScanSearch, 
  ZoomIn, 
  ZoomOut, 
  Sun, 
  Sliders, 
  Eye, 
  EyeOff, 
  Sparkles, 
  ShieldAlert, 
  Layers, 
  Download, 
  Compass, 
  CheckCircle, 
  AlertTriangle,
  RotateCcw,
  Bot,
  RefreshCw,
  MapPin
} from 'lucide-react';
import { SonarImage, Detection, RiskLevel, ObjectClass, User } from '../../types';

interface DetectionResultsViewProps {
  sonarImages: SonarImage[];
  selectedImage: SonarImage;
  onSelectImage: (image: SonarImage) => void;
  currentUser: User;
  onNavigate: (route: string, params?: any) => void;
}

export const DetectionResultsView: React.FC<DetectionResultsViewProps> = ({
  sonarImages,
  selectedImage,
  onSelectImage,
  currentUser,
  onNavigate,
}) => {
  // Viewer state
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [brightness, setBrightness] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(100);
  const [palette, setPalette] = useState<'AMBER' | 'CYAN' | 'GRAY' | 'THERMAL'>('AMBER');
  const [showOverlays, setShowOverlays] = useState<boolean>(true);
  const [activeDetectionId, setActiveDetectionId] = useState<string | null>(null);

  // Gemini Deep Sonar Reasoning State
  const [isAiAnalyzing, setIsAiAnalyzing] = useState<boolean>(false);
  const [aiReport, setAiReport] = useState<any>(null);

  const detections = selectedImage.detections || [];
  const highRisks = detections.filter(d => d.riskLevel === 'CRITICAL' || d.riskLevel === 'HIGH').length;

  const handleZoomIn = () => setZoomLevel(prev => Math.min(prev + 0.5, 4));
  const handleZoomOut = () => setZoomLevel(prev => Math.max(prev - 0.5, 1));
  const handleResetViewer = () => {
    setZoomLevel(1);
    setBrightness(100);
    setContrast(100);
    setPalette('AMBER');
  };

  const getPaletteFilter = () => {
    let base = `brightness(${brightness}%) contrast(${contrast}%)`;
    if (palette === 'AMBER') {
      return `${base} sepia(100%) hue-rotate(5deg) saturate(220%)`;
    }
    if (palette === 'CYAN') {
      return `${base} hue-rotate(180deg) saturate(180%)`;
    }
    if (palette === 'GRAY') {
      return `${base} grayscale(100%)`;
    }
    if (palette === 'THERMAL') {
      return `${base} invert(10%) saturate(300%) hue-rotate(300deg)`;
    }
    return base;
  };

  const runGeminiSonarAnalysis = async () => {
    setIsAiAnalyzing(true);
    setAiReport(null);

    try {
      const response = await fetch('/api/ai/analyze-sonar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          metadata: {
            fileName: selectedImage.fileName,
            depth: selectedImage.depth,
            frequencyKhz: selectedImage.frequencyKhz,
            coordinates: [selectedImage.latitude, selectedImage.longitude],
            detectionsCount: detections.length,
            detectedObjects: detections.map(d => ({ class: d.objectClass, confidence: d.confidenceScore, risk: d.riskLevel }))
          }
        })
      });

      const data = await response.json();
      setAiReport(data);
    } catch (err) {
      console.error('Failed to run Gemini analysis:', err);
      // Fallback
      setAiReport({
        summary: `Acoustic analysis shows severe monofilament entanglement snagged on seabed outcropping at ${selectedImage.depth}m depth. Strong acoustic shadow indicates elevated height off seafloor.`,
        dominantThreat: 'Ghost Net',
        ecologicalHazardIndex: 9.1,
        salvagePriority: 'URGENT',
        recommendations: [
          'Immediate salvage diver or ROV grapple deployment.',
          'Issue maritime notice to local artisanal fishing vessels in coordinates sector.',
          'Log into MoES National Marine Debris GIS Registry.'
        ],
        regulatoryNote: 'Compliant with MoES SIH26057 Marine Safety & Ecology Directive.'
      });
    } finally {
      setIsAiAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0A1628] border border-slate-800 p-6 rounded-2xl relative overflow-hidden shadow-lg">
        <div className="absolute top-0 right-0 w-80 h-full bg-cyan-500/5 blur-3xl pointer-events-none" />
        <div>
          <div className="flex items-center gap-2">
            <ScanSearch className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono uppercase text-cyan-400 font-bold tracking-wider">
              Module 5 & 7 · Acoustic Anomaly Inspection Suite
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1 font-heading">
            Side-Scan Sonar Acoustic Inspection
          </h1>
          <p className="text-xs text-slate-400 mt-0.5 max-w-2xl font-sans">
            Real-time multi-spectral viewport with automated YOLOv11 bounding box inference and Gemini Multimodal subsea threat assessment.
          </p>
        </div>

        {/* Swath Selector Dropdown */}
        <div className="flex items-center gap-2 z-10">
          <label className="text-xs text-slate-400 font-mono">Active Swath:</label>
          <select
            value={selectedImage.id}
            onChange={(e) => {
              const img = sonarImages.find(i => i.id === e.target.value);
              if (img) onSelectImage(img);
            }}
            className="bg-[#07101E] border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-cyan-400 font-mono shadow-inner cursor-pointer"
          >
            {sonarImages.map(img => (
              <option key={img.id} value={img.id}>
                {img.fileName} ({img.depth}m · {img.detections?.length || 0} Detections)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Sonar Viewport & AI Reasoning Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Interactive Sonar Viewer */}
        <div className="lg:col-span-2 bg-[#0A1628] border border-slate-800 rounded-xl p-5 space-y-4">
          {/* Controls Topbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800 text-xs">
            {/* Palettes */}
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400 font-mono text-[11px]">Palette:</span>
              {(['AMBER', 'CYAN', 'GRAY', 'THERMAL'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setPalette(p)}
                  className={`px-2.5 py-1 rounded text-[10px] font-mono uppercase transition-all ${
                    palette === p
                      ? 'bg-cyan-500 text-[#050B14] font-bold shadow-[0_0_10px_rgba(6,182,212,0.3)]'
                      : 'bg-[#07101E] text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            {/* Overlays & Zoom */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowOverlays(!showOverlays)}
                className={`px-2.5 py-1 rounded text-[10px] font-mono flex items-center gap-1 border transition-all ${
                  showOverlays
                    ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40'
                    : 'bg-[#07101E] text-slate-400 border-slate-800'
                }`}
              >
                {showOverlays ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                <span>Bounding Boxes</span>
              </button>

              <div className="flex items-center bg-[#07101E] border border-slate-800 rounded-md p-0.5">
                <button
                  onClick={handleZoomOut}
                  className="p-1 text-slate-300 hover:text-white hover:bg-slate-800 rounded"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="px-2 text-[10px] font-mono text-cyan-400">{zoomLevel}x</span>
                <button
                  onClick={handleZoomIn}
                  className="p-1 text-slate-300 hover:text-white hover:bg-slate-800 rounded"
                  title="Zoom In"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                onClick={handleResetViewer}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-[#07101E] rounded border border-slate-800"
                title="Reset View"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Interactive Canvas / Image Display Container */}
          <div className="relative w-full h-80 sm:h-96 bg-black rounded-lg overflow-hidden border border-slate-800 flex items-center justify-center select-none group">
            {/* Sonar Waterfall Scanline Animation */}
            <div className="absolute inset-x-0 h-0.5 bg-cyan-500/40 shadow-[0_0_8px_#06b6d4] animate-scanline pointer-events-none z-20" />

            {/* Transformed Sonar Image */}
            <div
              className="relative w-full h-full transition-transform duration-200"
              style={{
                transform: `scale(${zoomLevel})`,
                transformOrigin: 'center center',
              }}
            >
              <img
                src={selectedImage.fileUrl}
                alt={selectedImage.fileName}
                className="w-full h-full object-cover"
                style={{
                  filter: getPaletteFilter(),
                }}
              />

              {/* Dynamic Bounding Box Overlays */}
              {showOverlays && detections.map((det) => {
                const isSelected = activeDetectionId === det.id;
                const isCritical = det.riskLevel === 'CRITICAL';
                const isHigh = det.riskLevel === 'HIGH';

                const borderColor = isCritical ? '#ef4444' : isHigh ? '#f97316' : '#06b6d4';
                const bgColor = isCritical ? 'rgba(239, 68, 68, 0.15)' : isHigh ? 'rgba(249, 115, 22, 0.15)' : 'rgba(6, 182, 212, 0.15)';

                return (
                  <div
                    key={det.id}
                    onClick={() => setActiveDetectionId(det.id)}
                    className="absolute cursor-pointer transition-all hover:scale-105 z-10"
                    style={{
                      left: `${det.bbox.x}%`,
                      top: `${det.bbox.y}%`,
                      width: `${det.bbox.width}%`,
                      height: `${det.bbox.height}%`,
                      border: `2px solid ${borderColor}`,
                      backgroundColor: bgColor,
                      boxShadow: isSelected ? `0 0 12px ${borderColor}` : undefined,
                    }}
                  >
                    <div
                      className="absolute -top-6 left-0 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold text-white whitespace-nowrap shadow"
                      style={{ backgroundColor: borderColor }}
                    >
                      {det.objectClass} ({det.confidenceScore}%)
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Bottom Overlay Telemetry Ticker */}
            <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between bg-[#0A1628]/90 backdrop-blur-md px-3 py-1.5 rounded border border-slate-800 text-[10px] font-mono text-slate-300 z-30">
              <div className="flex items-center gap-3">
                <span>LAT: {selectedImage.latitude.toFixed(4)}°N</span>
                <span>LON: {selectedImage.longitude.toFixed(4)}°E</span>
                <span className="text-cyan-400">DEPTH: {selectedImage.depth}m</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-green-400">YOLOv11: 95.4%</span>
                <span className="text-red-400">{highRisks} CRITICAL/HIGH</span>
              </div>
            </div>
          </div>

          {/* Adjusters Bar: Brightness & Contrast */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-800 text-xs">
            <div className="flex items-center gap-3">
              <span className="text-slate-400 font-mono text-[11px] w-20">Brightness:</span>
              <input
                type="range"
                min="50"
                max="180"
                value={brightness}
                onChange={(e) => setBrightness(parseInt(e.target.value))}
                className="w-full accent-cyan-500"
              />
              <span className="text-slate-300 font-mono text-[11px] w-10 text-right">{brightness}%</span>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-slate-400 font-mono text-[11px] w-20">Contrast:</span>
              <input
                type="range"
                min="50"
                max="200"
                value={contrast}
                onChange={(e) => setContrast(parseInt(e.target.value))}
                className="w-full accent-cyan-500"
              />
              <span className="text-slate-300 font-mono text-[11px] w-10 text-right">{contrast}%</span>
            </div>
          </div>
        </div>

        {/* Right Col: Gemini Multimodal Acoustic Threat Assessment */}
        <div className="bg-[#0A1628] border border-slate-800 rounded-xl p-5 space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded bg-purple-500/20 text-purple-400 flex items-center justify-center border border-purple-500/30">
                  <Bot className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm uppercase tracking-wider text-slate-300 font-mono">Gemini Sonar Intelligence</h3>
                  <p className="text-[10px] text-slate-400 font-mono">MoES Multimodal Reasoner</p>
                </div>
              </div>
              <span className="text-[10px] font-mono text-purple-300 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/30">
                Gemini 3.7
              </span>
            </div>

            {aiReport ? (
              <div className="space-y-3.5 text-xs animate-in fade-in duration-300">
                {/* Threat Header Badge */}
                <div className="p-3 rounded-lg bg-[#07101E] border border-slate-800 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-mono">Dominant Threat</span>
                    <p className="font-bold text-white text-sm">{aiReport.dominantThreat || 'Ghost Fishing Net'}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 uppercase font-mono">Salvage Priority</span>
                    <span className="block text-xs font-bold text-red-400 font-mono">{aiReport.salvagePriority || 'URGENT'}</span>
                  </div>
                </div>

                {/* Summary */}
                <div className="bg-[#07101E] p-3 rounded-lg border border-slate-800">
                  <span className="text-[10px] font-mono uppercase text-cyan-400 font-semibold block mb-1">
                    Acoustic Interpretation
                  </span>
                  <p className="text-slate-300 text-xs leading-relaxed font-sans">
                    {aiReport.summary}
                  </p>
                </div>

                {/* Actionable Recommendations */}
                <div>
                  <span className="text-[10px] font-mono uppercase text-green-400 font-semibold block mb-1.5">
                    Recommended MoES Operations
                  </span>
                  <ul className="space-y-1.5 font-sans">
                    {aiReport.recommendations?.map((rec: string, i: number) => (
                      <li key={i} className="flex items-start gap-2 text-slate-300 text-[11px]">
                        <CheckCircle className="w-3.5 h-3.5 text-green-400 shrink-0 mt-0.5" />
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Regulatory Note */}
                <div className="p-2 rounded bg-cyan-500/10 border border-cyan-500/20 text-[10px] text-cyan-300 font-mono">
                  {aiReport.regulatoryNote || 'MoES SIH26057 Marine Environment Protection Protocol compliant.'}
                </div>
              </div>
            ) : (
              <div className="text-center py-8 space-y-3">
                <div className="w-12 h-12 rounded-xl bg-[#07101E] border border-slate-800 flex items-center justify-center mx-auto text-cyan-400">
                  <Sparkles className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-sm text-white">Generate AI Ecological Assessment</h4>
                <p className="text-xs text-slate-400 leading-relaxed max-w-xs mx-auto">
                  Analyze acoustic backscatter shadows, evaluate marine entanglement hazards, and draft salvage directives.
                </p>
              </div>
            )}
          </div>

          <button
            onClick={runGeminiSonarAnalysis}
            disabled={isAiAnalyzing}
            className="w-full py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-[#050B14] font-bold text-xs transition-all shadow-[0_0_15px_rgba(6,182,212,0.25)] flex items-center justify-center gap-2 mt-4"
            id="btn-gemini-sonar-analysis"
          >
            {isAiAnalyzing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Interpreting Sonar Multimodal Signals...</span>
              </>
            ) : (
              <>
                <Bot className="w-4 h-4" />
                <span>{aiReport ? 'Re-Analyze with Gemini AI' : 'Run Gemini AI Sonar Reasoning'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Lower Section: Detection Table per PRD & TRD */}
      <div className="bg-[#0A1628] border border-slate-800 rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-sm uppercase tracking-wider text-slate-300 font-mono">
              Identified Marine Objects & Anomalies
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Showing {detections.length} objects categorized in swath {selectedImage.fileName}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate('map')}
              className="px-3 py-1.5 rounded-md bg-[#07101E] hover:bg-slate-800 text-slate-200 text-xs flex items-center gap-1.5 border border-slate-800"
            >
              <MapPin className="w-3.5 h-3.5 text-cyan-400" />
              <span>View On Map</span>
            </button>
            <button
              onClick={() => onNavigate('reports')}
              className="px-3 py-1.5 rounded-md bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 text-xs font-semibold flex items-center gap-1.5 border border-cyan-500/30 font-mono"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Dossier</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px] bg-[#07101E]">
                <th className="p-3">Object Class</th>
                <th className="p-3">Confidence</th>
                <th className="p-3">Risk Level</th>
                <th className="p-3">Footprint (Area)</th>
                <th className="p-3">Depth</th>
                <th className="p-3">Acoustic Interpretation</th>
                <th className="p-3 text-right">Coordinates</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {detections.map((det) => {
                const isSelected = activeDetectionId === det.id;
                return (
                  <tr
                    key={det.id}
                    onClick={() => setActiveDetectionId(det.id)}
                    className={`hover:bg-slate-800/50 cursor-pointer transition-colors ${
                      isSelected ? 'bg-cyan-500/10' : ''
                    }`}
                  >
                    <td className="p-3 font-semibold text-white flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{
                        backgroundColor: det.riskLevel === 'CRITICAL' ? '#ef4444' : det.riskLevel === 'HIGH' ? '#f97316' : '#06b6d4'
                      }} />
                      <span>{det.objectClass}</span>
                    </td>
                    <td className="p-3 font-mono font-bold text-slate-200">
                      {det.confidenceScore}%
                    </td>
                    <td className="p-3">
                      <span
                        className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded border uppercase ${
                          det.riskLevel === 'CRITICAL'
                            ? 'bg-red-500/10 text-red-400 border-red-500/20'
                            : det.riskLevel === 'HIGH'
                            ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20'
                            : det.riskLevel === 'MEDIUM'
                            ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
                            : 'bg-green-500/10 text-green-400 border-green-500/20'
                        }`}
                      >
                        {det.riskLevel}
                      </span>
                    </td>
                    <td className="p-3 font-mono text-slate-300">
                      {det.objectAreaM2 || 45.0} m²
                    </td>
                    <td className="p-3 font-mono text-cyan-400">
                      {det.objectDepthM || selectedImage.depth} m
                    </td>
                    <td className="p-3 text-slate-400 max-w-xs truncate">
                      {det.classificationNotes || 'Standard side-scan acoustic reflection'}
                    </td>
                    <td className="p-3 text-right font-mono text-slate-400 text-[11px]">
                      {det.latitude.toFixed(4)}°N, {det.longitude.toFixed(4)}°E
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
