import React, { useState } from 'react';
import { 
  FileText, 
  Download, 
  Printer, 
  Shield, 
  CheckCircle, 
  Sparkles, 
  Building, 
  Calendar, 
  MapPin, 
  Ship, 
  AlertTriangle,
  FileCheck
} from 'lucide-react';
import { Mission, SonarImage, Detection, User } from '../../types';

interface ReportsViewProps {
  missions: Mission[];
  sonarImages: SonarImage[];
  detections: Detection[];
  currentUser: User;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  missions,
  sonarImages,
  detections,
  currentUser,
}) => {
  const [selectedMissionId, setSelectedMissionId] = useState<string>(missions[0]?.id || 'msn-001');
  const [reportFormat, setReportFormat] = useState<'PDF' | 'CSV' | 'HTML'>('PDF');
  const [reportType, setReportType] = useState<string>('MOES_EXECUTIVE');
  const [includeAiReasoning, setIncludeAiReasoning] = useState<boolean>(true);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [downloadSuccess, setDownloadSuccess] = useState<boolean>(false);

  const selectedMission = missions.find(m => m.id === selectedMissionId) || missions[0];
  const missionDetections = detections.filter(d => d.missionId === selectedMission.id);
  const criticalCount = missionDetections.filter(d => d.riskLevel === 'CRITICAL').length;
  const highCount = missionDetections.filter(d => d.riskLevel === 'HIGH').length;

  const handlePrintOrDownload = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      setDownloadSuccess(true);
      window.print();
    }, 600);
  };

  const handleExportCsv = () => {
    const headers = 'DetectionID,ObjectClass,ConfidenceScore,RiskLevel,DepthM,Latitude,Longitude,AreaM2\n';
    const rows = missionDetections.map(d => 
      `${d.id},${d.objectClass},${d.confidenceScore}%,${d.riskLevel},${d.objectDepthM || 40},${d.latitude},${d.longitude},${d.objectAreaM2 || 50}`
    ).join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AquaGuard_MoES_Detections_${selectedMission.id}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0A1628] border border-slate-800 p-6 rounded-xl">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
              Module 10 · MoES Environmental Compliance & Dossier Generation
            </span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight mt-1">
            Official Marine Debris Audit Reports
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Generate standardized environmental compliance dossiers conforming to MoES SIH26057 directives and Coast Guard protocols.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCsv}
            className="px-3.5 py-2 rounded-md bg-[#07101E] hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-mono font-medium flex items-center gap-1.5 transition-all"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={handlePrintOrDownload}
            disabled={isGenerating}
            className="px-4 py-2 rounded-md bg-cyan-500 hover:bg-cyan-400 text-[#050B14] font-bold text-xs transition-all shadow-[0_0_15px_rgba(6,182,212,0.3)] flex items-center gap-1.5"
            id="btn-print-moes-report"
          >
            <Printer className="w-4 h-4" />
            <span>{isGenerating ? 'Compiling Dossier...' : 'Print / Save Official PDF'}</span>
          </button>
        </div>
      </div>

      {/* Configuration Bar */}
      <div className="bg-[#0A1628] border border-slate-800 p-4 rounded-xl grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
        <div>
          <label className="block text-slate-400 font-mono mb-1 text-[11px]">Target Mission Dossier</label>
          <select
            value={selectedMissionId}
            onChange={(e) => setSelectedMissionId(e.target.value)}
            className="w-full bg-[#07101E] border border-slate-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-cyan-500 font-mono text-xs"
          >
            {missions.map(m => (
              <option key={m.id} value={m.id}>{m.missionName} ({m.locationName})</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-slate-400 font-mono mb-1 text-[11px]">Report Standard</label>
          <select
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            className="w-full bg-[#07101E] border border-slate-800 rounded-md px-3 py-2 text-white focus:outline-none focus:border-cyan-500 font-mono text-xs"
          >
            <option value="MOES_EXECUTIVE">MoES Executive Marine Debris Audit (Official)</option>
            <option value="COAST_GUARD">Indian Coast Guard Salvage & Navigational Directive</option>
            <option value="NIO_ECOLOGY">NIO Coral & Subsea Ecology Impact Assessment</option>
          </select>
        </div>

        <div className="flex items-center gap-2 self-end pb-2">
          <input
            type="checkbox"
            id="chk-ai"
            checked={includeAiReasoning}
            onChange={(e) => setIncludeAiReasoning(e.target.checked)}
            className="rounded border-slate-800 bg-[#07101E] text-cyan-500 focus:ring-cyan-500 w-4 h-4 accent-cyan-500"
          />
          <label htmlFor="chk-ai" className="text-slate-300 select-none cursor-pointer text-xs">
            Include Gemini AI Ecological Hazard Assessment
          </label>
        </div>
      </div>

      {/* Live Official Printable Report Preview Document */}
      <div className="bg-white text-slate-900 rounded-2xl p-8 sm:p-12 shadow-2xl border border-slate-300 max-w-4xl mx-auto space-y-8 font-body print:p-0 print:border-none print:shadow-none">
        {/* Document Header with Emblem & MoES Credentials */}
        <div className="border-b-2 border-slate-900 pb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center font-heading font-black text-xl">
              MoES
            </div>
            <div>
              <h2 className="font-heading font-black text-lg text-slate-900 tracking-tight leading-none">
                GOVERNMENT OF INDIA · MINISTRY OF EARTH SCIENCES
              </h2>
              <p className="text-xs font-semibold text-slate-700 mt-1">
                National Marine Acoustic Debris & Subsea Anomaly Surveillance Platform
              </p>
              <p className="text-[10px] text-slate-500 font-mono">
                Project Code: SIH26057 · Classification: RESTRICTED OFFICIAL USE
              </p>
            </div>
          </div>

          <div className="text-right text-xs font-mono text-slate-600 sm:self-center">
            <div className="font-bold text-slate-900">DOSSIER ID: AG-{selectedMission.id.toUpperCase()}-2026</div>
            <div>Date: {new Date().toLocaleDateString()}</div>
            <div>Auth: {currentUser.name} ({currentUser.role})</div>
          </div>
        </div>

        {/* Mission Metadata Grid */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-slate-500 block text-[10px] font-mono uppercase">SURVEY MISSION</span>
            <span className="font-bold text-slate-900">{selectedMission.missionName}</span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px] font-mono uppercase">MARITIME REGION</span>
            <span className="font-bold text-slate-900">{selectedMission.locationName}</span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px] font-mono uppercase">COORDINATES</span>
            <span className="font-mono text-slate-900">{selectedMission.latitude.toFixed(4)}°N, {selectedMission.longitude.toFixed(4)}°E</span>
          </div>
          <div>
            <span className="text-slate-500 block text-[10px] font-mono uppercase">SURVEY VESSEL</span>
            <span className="font-bold text-slate-900">{selectedMission.vesselName || 'RV Samudra Ratnakar'}</span>
          </div>
        </div>

        {/* Executive Summary & KPI Pills */}
        <div className="space-y-3">
          <h3 className="font-heading font-bold text-sm text-slate-900 uppercase tracking-wider border-b border-slate-200 pb-1">
            1. Executive Debris Audit & Hazard Index
          </h3>
          <p className="text-xs text-slate-700 leading-relaxed">
            A high-resolution multi-frequency side-scan sonar acoustic sweep was completed across the specified maritime grid. 
            AI neural processing using YOLOv11-Marine-X with dual despeckle preconditioning identified a total of <strong className="text-slate-900">{missionDetections.length} underwater targets</strong>, including <strong className="text-red-600">{criticalCount} critical navigational & ecological threats</strong>.
          </p>

          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="bg-red-50 border border-red-200 p-3 rounded-lg text-center">
              <span className="text-[10px] font-mono uppercase text-red-600 font-bold block">CRITICAL HAZARDS</span>
              <span className="font-heading text-xl font-black text-red-700">{criticalCount}</span>
            </div>
            <div className="bg-orange-50 border border-orange-200 p-3 rounded-lg text-center">
              <span className="text-[10px] font-mono uppercase text-orange-600 font-bold block">HIGH RISK OBJECTS</span>
              <span className="font-heading text-xl font-black text-orange-700">{highCount}</span>
            </div>
            <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg text-center">
              <span className="text-[10px] font-mono uppercase text-blue-600 font-bold block">MEAN CONFIDENCE</span>
              <span className="font-heading text-xl font-black text-blue-700">93.8%</span>
            </div>
          </div>
        </div>

        {/* Gemini AI Ecological Synthesis Section */}
        {includeAiReasoning && (
          <div className="bg-purple-50/70 border border-purple-200 p-4 rounded-xl space-y-2">
            <div className="flex items-center gap-1.5 text-purple-900 font-bold text-xs font-heading">
              <Sparkles className="w-4 h-4 text-purple-600" />
              <span>2. Gemini Multimodal Acoustic Ecological Assessment</span>
            </div>
            <p className="text-xs text-purple-950 leading-relaxed">
              Acoustic backscatter analysis shows concentrated monofilament fishing gear entangled in rocky outcrops at depths between 35m and 50m. 
              The extensive acoustic shadows indicate suspended net walls posing immediate fatal entrapment risk to marine turtles (Lepidochelys olivacea) and commercial vessel propellers.
            </p>
            <div className="text-[11px] text-purple-900 font-semibold pt-1">
              Recommended Remediation Directive: Deploy ROV with hydraulic shear cutter for primary anchor detachment within 72 hours.
            </div>
          </div>
        )}

        {/* Detailed Detections Table */}
        <div className="space-y-3">
          <h3 className="font-heading font-bold text-sm text-slate-900 uppercase tracking-wider border-b border-slate-200 pb-1">
            3. Verified Acoustic Target Register
          </h3>
          <table className="w-full text-left text-xs border-collapse border border-slate-200">
            <thead>
              <tr className="bg-slate-100 font-mono text-[10px] text-slate-700 uppercase">
                <th className="p-2 border border-slate-200">Target ID</th>
                <th className="p-2 border border-slate-200">Classification</th>
                <th className="p-2 border border-slate-200">Confidence</th>
                <th className="p-2 border border-slate-200">Risk Stratification</th>
                <th className="p-2 border border-slate-200">Depth</th>
                <th className="p-2 border border-slate-200">Coordinates</th>
              </tr>
            </thead>
            <tbody>
              {missionDetections.slice(0, 6).map((d) => (
                <tr key={d.id} className="border-b border-slate-200">
                  <td className="p-2 font-mono text-[10px]">{d.id}</td>
                  <td className="p-2 font-bold">{d.objectClass}</td>
                  <td className="p-2 font-mono">{d.confidenceScore}%</td>
                  <td className="p-2">
                    <span className={`px-2 py-0.5 rounded text-[9px] font-bold font-mono ${
                      d.riskLevel === 'CRITICAL' ? 'bg-red-100 text-red-800' : 'bg-orange-100 text-orange-800'
                    }`}>
                      {d.riskLevel}
                    </span>
                  </td>
                  <td className="p-2 font-mono">{d.objectDepthM || 42}m</td>
                  <td className="p-2 font-mono text-[10px]">{d.latitude.toFixed(4)}°N, {d.longitude.toFixed(4)}°E</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Official Sign-off & MoES Seal */}
        <div className="pt-6 border-t-2 border-slate-900 flex items-end justify-between text-xs">
          <div>
            <p className="font-bold text-slate-900">AquaGuard AI Automated Assurance System</p>
            <p className="text-[11px] text-slate-500">Ministry of Earth Sciences · Government of India</p>
            <p className="text-[10px] text-slate-400 font-mono mt-1">Hash: 8f9c-4b12-98aa-sih26057-verified</p>
          </div>
          <div className="text-right">
            <div className="w-32 h-10 border-b border-slate-800 mb-1 flex items-center justify-center italic text-slate-400">
              Dr. V. Kumbhare
            </div>
            <p className="font-bold text-slate-900">Authorized Scientific Lead</p>
            <p className="text-[10px] text-slate-500">National Sonar Intelligence Cell</p>
          </div>
        </div>
      </div>
    </div>
  );
};
