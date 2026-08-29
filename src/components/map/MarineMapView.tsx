import React, { useEffect, useRef, useState } from 'react';
import { 
  Map as MapIcon, 
  Layers, 
  Filter, 
  MapPin, 
  Radio, 
  Sliders, 
  Eye, 
  Compass, 
  Sparkles,
  ExternalLink,
  ChevronRight,
  ShieldAlert
} from 'lucide-react';
import L from 'leaflet';
import { Detection, Mission, RiskLevel, ObjectClass, SonarImage } from '../../types';

interface MarineMapViewProps {
  missions: Mission[];
  detections: Detection[];
  sonarImages: SonarImage[];
  onSelectImageForViewer: (image: SonarImage) => void;
  onNavigate: (route: string) => void;
}

export const MarineMapView: React.FC<MarineMapViewProps> = ({
  missions,
  detections,
  sonarImages,
  onSelectImageForViewer,
  onNavigate,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersGroupRef = useRef<L.LayerGroup | null>(null);

  // Map Filter State
  const [selectedMissionId, setSelectedMissionId] = useState<string>('ALL');
  const [selectedClass, setSelectedClass] = useState<string>('ALL');
  const [selectedRisk, setSelectedRisk] = useState<string>('ALL');
  const [maxDepth, setMaxDepth] = useState<number>(100);
  const [showHeatmapCircles, setShowHeatmapCircles] = useState<boolean>(true);
  const [showTracklines, setShowTracklines] = useState<boolean>(true);
  const [activeDetection, setActiveDetection] = useState<Detection | null>(null);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    // Center on Indian Oceanic Maritime Zone (Bay of Bengal / Arabian Sea)
    const map = L.map(mapContainerRef.current, {
      center: [15.5, 78.5],
      zoom: 5,
      zoomControl: true,
    });

    // Dark Basemap tile layer
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://carto.com/">CARTO</a> | MoES Marine Intelligence',
      maxZoom: 19,
      subdomains: 'abcd',
    }).addTo(map);

    const markersGroup = L.layerGroup().addTo(map);
    markersGroupRef.current = markersGroup;
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update Markers & Layers when filters or data change
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markersGroup = markersGroupRef.current;
    if (!map || !markersGroup) return;

    markersGroup.clearLayers();

    // Filter detections
    const filteredDetections = detections.filter(d => {
      const matchMission = selectedMissionId === 'ALL' || d.missionId === selectedMissionId;
      const matchClass = selectedClass === 'ALL' || d.objectClass === selectedClass;
      const matchRisk = selectedRisk === 'ALL' || d.riskLevel === selectedRisk;
      const matchDepth = (d.objectDepthM || 40) <= maxDepth;
      return matchMission && matchClass && matchRisk && matchDepth;
    });

    // Render Tracklines for active missions
    if (showTracklines) {
      missions.forEach(m => {
        // Mission anchor circle
        const circle = L.circle([m.latitude, m.longitude], {
          radius: 25000,
          color: '#00b4d8',
          weight: 1,
          fillColor: '#00b4d8',
          fillOpacity: 0.08,
          dashArray: '4, 8'
        });
        circle.bindTooltip(`Mission Sector: ${m.missionName}`, { className: 'font-mono-telemetry text-xs' });
        markersGroup.addLayer(circle);
      });
    }

    // Render Detection Markers
    filteredDetections.forEach(det => {
      const isCritical = det.riskLevel === 'CRITICAL';
      const isHigh = det.riskLevel === 'HIGH';
      const isMed = det.riskLevel === 'MEDIUM';

      const color = isCritical ? '#ef4444' : isHigh ? '#f97316' : isMed ? '#facc15' : '#22c55e';

      // Heatmap density glow circle
      if (showHeatmapCircles) {
        const heatCircle = L.circle([det.latitude, det.longitude], {
          radius: isCritical ? 18000 : 10000,
          color: color,
          weight: 0,
          fillColor: color,
          fillOpacity: isCritical ? 0.35 : 0.2,
        });
        markersGroup.addLayer(heatCircle);
      }

      // Custom pulsing HTML marker
      const customIcon = L.divIcon({
        className: 'custom-sonar-marker',
        html: `
          <div style="
            width: 22px;
            height: 22px;
            background: ${color};
            border: 2px solid #ffffff;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 0 10px ${color};
            cursor: pointer;
          ">
            <div style="width: 6px; height: 6px; background: white; border-radius: 50%;"></div>
          </div>
        `,
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      });

      const marker = L.marker([det.latitude, det.longitude], { icon: customIcon });

      marker.on('click', () => {
        setActiveDetection(det);
      });

      marker.bindPopup(`
        <div style="font-family: 'Inter', sans-serif; padding: 4px; min-width: 180px;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px;">
            <span style="font-size: 10px; font-weight: bold; padding: 2px 6px; border-radius: 4px; background: ${color}20; color: ${color}; border: 1px solid ${color}40;">
              ${det.riskLevel}
            </span>
            <span style="font-size: 10px; color: #94a3b8; font-family: monospace;">${det.confidenceScore}%</span>
          </div>
          <h4 style="font-size: 13px; font-weight: 600; color: #ffffff; margin: 0 0 4px 0;">${det.objectClass}</h4>
          <p style="font-size: 11px; color: #cbd5e1; margin: 0 0 6px 0;">Depth: <strong>${det.objectDepthM || 42}m</strong></p>
          <div style="font-size: 10px; color: #64748b; font-family: monospace;">
            ${det.latitude.toFixed(4)}°N, ${det.longitude.toFixed(4)}°E
          </div>
        </div>
      `);

      markersGroup.addLayer(marker);
    });
  }, [detections, selectedMissionId, selectedClass, selectedRisk, maxDepth, showHeatmapCircles, showTracklines]);

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#0A1628] border border-slate-800 p-6 rounded-xl">
        <div>
          <div className="flex items-center gap-2">
            <MapIcon className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
              Module 6 · Interactive Marine Geospatial Intelligence
            </span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight mt-1">
            Indian Ocean Debris & Anomaly Map
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Geospatial tracking of marine hazards, derelict fishing nets, and subsea pipelines with bathymetric depth layers.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="px-3 py-1.5 rounded-md bg-[#07101E] border border-slate-800 text-slate-300">
            {detections.length} Total Targets
          </span>
          <span className="px-3 py-1.5 rounded-md bg-red-500/10 border border-red-500/20 text-red-400 font-bold">
            {detections.filter(d => d.riskLevel === 'CRITICAL').length} Critical Hazards
          </span>
        </div>
      </div>

      {/* Filter Control Bar */}
      <div className="bg-[#0A1628] border border-slate-800 p-4 rounded-xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 text-xs">
        {/* Mission Filter */}
        <div>
          <label className="block text-slate-400 font-mono mb-1 text-[11px]">Mission Sector</label>
          <select
            value={selectedMissionId}
            onChange={(e) => setSelectedMissionId(e.target.value)}
            className="w-full bg-[#07101E] border border-slate-800 rounded-md px-2.5 py-1.5 text-white focus:outline-none focus:border-cyan-500 font-mono text-xs"
          >
            <option value="ALL">All Active Missions ({missions.length})</option>
            {missions.map(m => (
              <option key={m.id} value={m.id}>{m.missionName}</option>
            ))}
          </select>
        </div>

        {/* Object Class Filter */}
        <div>
          <label className="block text-slate-400 font-mono mb-1 text-[11px]">Debris Category</label>
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            className="w-full bg-[#07101E] border border-slate-800 rounded-md px-2.5 py-1.5 text-white focus:outline-none focus:border-cyan-500 font-mono text-xs"
          >
            <option value="ALL">All Categories (6 Classes)</option>
            <option value="Net">Ghost Fishing Net</option>
            <option value="Plastic">Plastic Waste</option>
            <option value="Pipe">Pipeline Hazard</option>
            <option value="Wreck">Shipwreck</option>
            <option value="Rock">Natural Rock</option>
            <option value="Unknown">Unknown Anomaly</option>
          </select>
        </div>

        {/* Risk Level Filter */}
        <div>
          <label className="block text-slate-400 font-mono mb-1 text-[11px]">Risk Level</label>
          <select
            value={selectedRisk}
            onChange={(e) => setSelectedRisk(e.target.value)}
            className="w-full bg-[#07101E] border border-slate-800 rounded-md px-2.5 py-1.5 text-white focus:outline-none focus:border-cyan-500 font-mono text-xs"
          >
            <option value="ALL">All Risk Levels</option>
            <option value="CRITICAL">Critical Hazards (Red)</option>
            <option value="HIGH">High Risk (Orange)</option>
            <option value="MEDIUM">Medium Risk (Yellow)</option>
            <option value="LOW">Low Risk (Green)</option>
          </select>
        </div>

        {/* Depth Slider Filter */}
        <div>
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-1">
            <span>Max Depth:</span>
            <span className="text-cyan-400 font-bold">{maxDepth}m</span>
          </div>
          <input
            type="range"
            min="10"
            max="120"
            value={maxDepth}
            onChange={(e) => setMaxDepth(parseInt(e.target.value))}
            className="w-full accent-cyan-500 mt-1"
          />
        </div>

        {/* Layer Toggles */}
        <div className="flex items-end gap-2">
          <button
            onClick={() => setShowHeatmapCircles(!showHeatmapCircles)}
            className={`flex-1 py-1.5 px-2 rounded-md border text-[11px] font-mono transition-all ${
              showHeatmapCircles
                ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40'
                : 'bg-[#07101E] text-slate-400 border-slate-800'
            }`}
          >
            Heatmap Layer
          </button>
          <button
            onClick={() => setShowTracklines(!showTracklines)}
            className={`flex-1 py-1.5 px-2 rounded-md border text-[11px] font-mono transition-all ${
              showTracklines
                ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40'
                : 'bg-[#07101E] text-slate-400 border-slate-800'
            }`}
          >
            Survey Swaths
          </button>
        </div>
      </div>

      {/* Map Canvas & Active Target Drawer */}
      <div className="relative w-full h-[520px] rounded-xl overflow-hidden border border-slate-800 shadow-2xl bg-[#0A1628]">
        <div ref={mapContainerRef} className="w-full h-full z-10" />

        {/* Floating Legend Pill */}
        <div className="absolute top-4 right-4 z-20 bg-[#0A1628]/95 backdrop-blur-md border border-slate-800 p-3 rounded-lg shadow-xl text-[11px] space-y-1.5 pointer-events-auto">
          <span className="font-mono uppercase font-bold text-slate-300 block text-xs border-b border-slate-800 pb-1">
            Hazard Risk Index
          </span>
          <div className="flex items-center gap-2 text-slate-300 font-sans">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-[0_0_6px_#ef4444]" />
            <span>Critical Entanglement / Breach</span>
          </div>
          <div className="flex items-center gap-2 text-slate-300 font-sans">
            <span className="w-2.5 h-2.5 rounded-full bg-orange-500" />
            <span>High Risk Debris / Obstruction</span>
          </div>
          <div className="flex items-center gap-2 text-slate-300 font-sans">
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
            <span>Medium / Unidentified Anomaly</span>
          </div>
          <div className="flex items-center gap-2 text-slate-300 font-sans">
            <span className="w-2.5 h-2.5 rounded-full bg-green-500" />
            <span>Low Risk / Bedrock Formation</span>
          </div>
        </div>

        {/* Selected Target Quick Drawer */}
        {activeDetection && (
          <div className="absolute bottom-4 left-4 z-20 max-w-sm w-full bg-[#0A1628]/95 backdrop-blur-md border border-cyan-500/40 p-4 rounded-lg shadow-2xl animate-in slide-in-from-bottom-2 duration-200">
            <div className="flex items-start justify-between">
              <div>
                <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border uppercase ${
                  activeDetection.riskLevel === 'CRITICAL' ? 'bg-red-500/10 text-red-400 border-red-500/20' : 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
                }`}>
                  {activeDetection.riskLevel} RISK · {activeDetection.confidenceScore}%
                </span>
                <h4 className="font-bold text-sm text-white mt-1.5">{activeDetection.objectClass}</h4>
              </div>
              <button onClick={() => setActiveDetection(null)} className="text-slate-400 hover:text-white text-xs">
                ✕
              </button>
            </div>

            <p className="text-[11px] text-slate-300 mt-2 line-clamp-2">
              {activeDetection.classificationNotes}
            </p>

            <div className="mt-3 pt-2 border-t border-slate-800 flex items-center justify-between text-[11px]">
              <span className="font-mono text-cyan-400">Depth: {activeDetection.objectDepthM || 42}m</span>
              <button
                onClick={() => {
                  const targetImg = sonarImages.find(i => i.id === activeDetection.imageId) || sonarImages[0];
                  onSelectImageForViewer(targetImg);
                  onNavigate('results');
                }}
                className="text-xs font-bold text-[#050B14] bg-cyan-500 hover:bg-cyan-400 px-2.5 py-1 rounded-md transition-colors flex items-center gap-1 shadow-[0_0_10px_rgba(6,182,212,0.25)]"
              >
                <span>Inspect in Viewer</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
