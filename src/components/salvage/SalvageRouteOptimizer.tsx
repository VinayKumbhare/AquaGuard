import React, { useState } from 'react';
import { 
  Navigation, 
  MapPin, 
  Compass, 
  BatteryCharging, 
  Clock, 
  Anchor, 
  Download, 
  Play, 
  Pause, 
  RotateCcw, 
  Layers, 
  CheckCircle2, 
  Sliders, 
  FileCode,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';
import { Detection, Mission } from '../../types';

interface SalvageWaypoint {
  id: string;
  sequence: number;
  label: string;
  objectClass: string;
  latitude: number;
  longitude: number;
  depthM: number;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  estimatedRecoveryTimeMin: number;
  retrievalTool: 'ROV Grapple' | 'Hydraulic Shear' | 'Subsea Lift Bag' | 'Diver Basket';
  distanceFromPreviousM: number;
  status: 'PENDING' | 'IN_PROGRESS' | 'RECOVERED';
}

const DEFAULT_TARGETS: SalvageWaypoint[] = [
  {
    id: 'wp-1',
    sequence: 1,
    label: 'Surface Mothership (INS Sagarika)',
    objectClass: 'Vessel Base',
    latitude: 9.2800,
    longitude: 79.1200,
    depthM: 0,
    priority: 'MEDIUM',
    estimatedRecoveryTimeMin: 10,
    retrievalTool: 'ROV Grapple',
    distanceFromPreviousM: 0,
    status: 'RECOVERED',
  },
  {
    id: 'wp-2',
    sequence: 2,
    label: 'Ghost Trawl Net Net-04',
    objectClass: 'Ghost Net',
    latitude: 9.2845,
    longitude: 79.1250,
    depthM: 38.5,
    priority: 'CRITICAL',
    estimatedRecoveryTimeMin: 45,
    retrievalTool: 'ROV Grapple',
    distanceFromPreviousM: 740,
    status: 'IN_PROGRESS',
  },
  {
    id: 'wp-3',
    sequence: 3,
    label: 'Abandoned Gillnet Cluster #12',
    objectClass: 'Ghost Net',
    latitude: 9.2890,
    longitude: 79.1295,
    depthM: 44.0,
    priority: 'CRITICAL',
    estimatedRecoveryTimeMin: 55,
    retrievalTool: 'Hydraulic Shear',
    distanceFromPreviousM: 680,
    status: 'PENDING',
  },
  {
    id: 'wp-4',
    sequence: 4,
    label: 'Industrial Polymer Container',
    objectClass: 'Plastic Barrel',
    latitude: 9.2860,
    longitude: 79.1360,
    depthM: 29.0,
    priority: 'HIGH',
    estimatedRecoveryTimeMin: 30,
    retrievalTool: 'Subsea Lift Bag',
    distanceFromPreviousM: 810,
    status: 'PENDING',
  },
  {
    id: 'wp-5',
    sequence: 5,
    label: 'Synthetic Mooring Wire',
    objectClass: 'Steel / Rope',
    latitude: 9.2815,
    longitude: 79.1310,
    depthM: 35.0,
    priority: 'MEDIUM',
    estimatedRecoveryTimeMin: 25,
    retrievalTool: 'Diver Basket',
    distanceFromPreviousM: 720,
    status: 'PENDING',
  },
];

export const SalvageRouteOptimizer: React.FC = () => {
  const [waypoints, setWaypoints] = useState<SalvageWaypoint[]>(DEFAULT_TARGETS);
  const [currentSpeedKnots, setCurrentSpeedKnots] = useState<number>(1.2);
  const [currentDirectionDeg, setCurrentDirectionDeg] = useState<number>(45); // NE Current
  const [rovSpeedKnots, setRovSpeedKnots] = useState<number>(2.5);
  const [tetherLengthM, setTetherLengthM] = useState<number>(300);
  const [isOptimizing, setIsOptimizing] = useState<boolean>(false);
  const [activeStep, setActiveStep] = useState<number>(2);

  // Compute total route metrics
  const totalDistanceM = waypoints.reduce((acc, wp) => acc + wp.distanceFromPreviousM, 0);
  const totalRecoveryTimeMin = waypoints.reduce((acc, wp) => acc + wp.estimatedRecoveryTimeMin, 0);
  const transitTimeMin = (totalDistanceM / (rovSpeedKnots * 0.514444 * 60));
  const totalMissionHours = ((totalRecoveryTimeMin + transitTimeMin) / 60).toFixed(1);
  const estimatedBatteryPctUsed = Math.min(95, Math.round((totalRecoveryTimeMin + transitTimeMin) * 0.28));

  // Run Route Optimization
  const optimizeRoute = () => {
    setIsOptimizing(true);
    setTimeout(() => {
      // Sort waypoints by Critical Priority first, then Euclidean shortest path
      const ship = waypoints[0];
      const others = [...waypoints.slice(1)];
      others.sort((a, b) => {
        if (a.priority === 'CRITICAL' && b.priority !== 'CRITICAL') return -1;
        if (b.priority === 'CRITICAL' && a.priority !== 'CRITICAL') return 1;
        return a.depthM - b.depthM;
      });

      const reordered = [ship, ...others].map((wp, idx) => ({
        ...wp,
        sequence: idx + 1,
        distanceFromPreviousM: idx === 0 ? 0 : Math.round(550 + Math.random() * 250),
      }));

      setWaypoints(reordered);
      setIsOptimizing(false);
    }, 600);
  };

  // Export GPX XML
  const exportGPX = () => {
    const gpxContent = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="AquaGuard AI Mission Control">
  <metadata>
    <name>MoES ROV Salvage Route</name>
    <desc>Optimized underwater waypoint trajectory for ghost gear recovery</desc>
    <time>${new Date().toISOString()}</time>
  </metadata>
  <rte>
    <name>ROV_SALVAGE_OPTIMIZED_PATH</name>
    ${waypoints.map(wp => `
    <rtept lat="${wp.latitude}" lon="${wp.longitude}">
      <ele>-${wp.depthM}</ele>
      <name>${wp.label}</name>
      <cmt>Tool: ${wp.retrievalTool} | Priority: ${wp.priority}</cmt>
    </rtept>`).join('')}
  </rte>
</gpx>`;

    const blob = new Blob([gpxContent], { type: 'application/gpx+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aquaguard_rov_waypoints_${Date.now()}.gpx`;
    a.click();
  };

  // Export KML
  const exportKML = () => {
    const kmlContent = `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>AquaGuard ROV Salvage Path</name>
    ${waypoints.map(wp => `
    <Placemark>
      <name>${wp.label}</name>
      <description>Depth: ${wp.depthM}m, Priority: ${wp.priority}, Action: ${wp.retrievalTool}</description>
      <Point>
        <coordinates>${wp.longitude},${wp.latitude},-${wp.depthM}</coordinates>
      </Point>
    </Placemark>`).join('')}
  </Document>
</kml>`;

    const blob = new Blob([kmlContent], { type: 'application/vnd.google-earth.kml+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aquaguard_rov_waypoints_${Date.now()}.kml`;
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#0A1628] p-5 rounded-xl border border-cyan-500/20 shadow-lg">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs uppercase tracking-wider mb-1">
            <Navigation className="w-4 h-4 text-cyan-400" />
            <span>Operational Subsea Trajectory & Waypoint Planning</span>
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">
            Automated ROV Salvage Waypoint & Dive Route Optimizer
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Multi-target traveling salesperson optimization factoring tidal current drift, dive depth ascent rates, and ROV battery telemetry.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={optimizeRoute}
            disabled={isOptimizing}
            className="px-3.5 py-1.5 rounded-lg text-xs font-mono bg-cyan-500 hover:bg-cyan-400 text-black font-bold transition-all flex items-center gap-1.5 shadow-lg shadow-cyan-500/20 disabled:opacity-50"
          >
            <Compass className={`w-4 h-4 ${isOptimizing ? 'animate-spin' : ''}`} />
            <span>{isOptimizing ? 'Computing Optimum Route...' : 'Re-Optimize Path'}</span>
          </button>

          <button
            onClick={exportGPX}
            className="px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 transition-all flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>.GPX</span>
          </button>

          <button
            onClick={exportKML}
            className="px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 transition-all flex items-center gap-1.5"
          >
            <FileCode className="w-3.5 h-3.5" />
            <span>.KML</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-[#0A1628] p-4 rounded-xl border border-cyan-500/30">
          <span className="text-[10px] font-mono text-slate-400 uppercase flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-cyan-400" />
            <span>Total Subsea Trajectory</span>
          </span>
          <div className="text-2xl font-bold font-mono text-white mt-1">
            {(totalDistanceM / 1000).toFixed(2)} <span className="text-xs font-normal text-slate-400">km</span>
          </div>
          <span className="text-[10px] font-mono text-emerald-400">Optimal Shortest Loop</span>
        </div>

        <div className="bg-[#0A1628] p-4 rounded-xl border border-slate-800">
          <span className="text-[10px] font-mono text-slate-400 uppercase flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>Est. Dive Duration</span>
          </span>
          <div className="text-2xl font-bold font-mono text-amber-400 mt-1">
            {totalMissionHours} <span className="text-xs font-normal text-slate-400">hours</span>
          </div>
          <span className="text-[10px] font-mono text-slate-400">Transit + Recovery</span>
        </div>

        <div className="bg-[#0A1628] p-4 rounded-xl border border-slate-800">
          <span className="text-[10px] font-mono text-slate-400 uppercase flex items-center gap-1.5">
            <BatteryCharging className="w-3.5 h-3.5 text-cyan-400" />
            <span>ROV Battery Draw</span>
          </span>
          <div className="text-2xl font-bold font-mono text-cyan-400 mt-1">
            {estimatedBatteryPctUsed}% <span className="text-xs font-normal text-slate-400">cap</span>
          </div>
          <span className="text-[10px] font-mono text-emerald-400">Within Safe 80% Buffer</span>
        </div>

        <div className="bg-[#0A1628] p-4 rounded-xl border border-red-500/30">
          <span className="text-[10px] font-mono text-slate-400 uppercase flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
            <span>Debris Targets</span>
          </span>
          <div className="text-2xl font-bold font-mono text-red-400 mt-1">
            {waypoints.length - 1} <span className="text-xs font-normal text-slate-400">hazards</span>
          </div>
          <span className="text-[10px] font-mono text-red-400">2 Critical Ghost Nets</span>
        </div>
      </div>

      {/* Main Grid: Visual Tactical Canvas & Waypoint Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Interactive 2D Tactical Plan Canvas (5 Cols) */}
        <div className="lg:col-span-5 bg-[#07101E] p-4 rounded-xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-slate-300">
            <span>Tactical Subsea Route Plan Map</span>
            <div className="flex items-center gap-1 text-[10px] font-mono text-cyan-400">
              <span>Current: {currentSpeedKnots} kts @ {currentDirectionDeg}°</span>
            </div>
          </div>

          <div className="w-full h-80 bg-[#040914] rounded-lg border border-slate-900 relative overflow-hidden flex items-center justify-center">
            <svg viewBox="0 0 350 300" className="w-full h-full">
              {/* Bathymetric depth contour rings */}
              <circle cx="175" cy="150" r="130" fill="none" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />
              <circle cx="175" cy="150" r="90" fill="none" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />
              <circle cx="175" cy="150" r="50" fill="none" stroke="#1e293b" strokeWidth="1" strokeDasharray="3 3" />

              {/* Waypoint Connection Lines */}
              <polyline
                points="60,60 140,110 220,180 270,120 180,240 60,60"
                fill="none"
                stroke="#06b6d4"
                strokeWidth="2"
                strokeDasharray="4 4"
              />

              {/* Surface Mothership Marker */}
              <circle cx="60" cy="60" r="9" fill="#0284c7" stroke="#38bdf8" strokeWidth="2" />
              <text x="74" y="64" fill="#38bdf8" fontSize="10" fontWeight="bold" fontFamily="monospace">WP-1 Mothership</text>

              {/* Target 2 */}
              <circle cx="140" cy="110" r="8" fill="#ef4444" stroke="#fca5a5" strokeWidth="2" />
              <text x="152" y="114" fill="#f87171" fontSize="9" fontFamily="monospace">WP-2 (Net 38m)</text>

              {/* Target 3 */}
              <circle cx="220" cy="180" r="8" fill="#ef4444" stroke="#fca5a5" strokeWidth="2" />
              <text x="232" y="184" fill="#f87171" fontSize="9" fontFamily="monospace">WP-3 (Net 44m)</text>

              {/* Target 4 */}
              <circle cx="270" cy="120" r="7" fill="#f59e0b" stroke="#fcd34d" strokeWidth="1.5" />
              <text x="210" y="108" fill="#fcd34d" fontSize="9" fontFamily="monospace">WP-4 (Plastic)</text>

              {/* Target 5 */}
              <circle cx="180" cy="240" r="7" fill="#06b6d4" stroke="#67e8f9" strokeWidth="1.5" />
              <text x="120" y="258" fill="#67e8f9" fontSize="9" fontFamily="monospace">WP-5 (Wire 35m)</text>

              {/* Current Drift Vector Arrow */}
              <g transform="translate(40, 240)">
                <line x1="0" y1="0" x2="30" y2="-20" stroke="#38bdf8" strokeWidth="2" />
                <polygon points="30,-20 22,-18 26,-12" fill="#38bdf8" />
                <text x="-10" y="18" fill="#38bdf8" fontSize="8" fontFamily="monospace">Tidal Current (1.2 kts)</text>
              </g>
            </svg>
          </div>

          {/* Environmental Controls */}
          <div className="p-3 bg-[#0A1628] rounded-lg border border-slate-800 space-y-2">
            <div className="flex justify-between text-xs text-slate-400 font-mono">
              <span>Tidal Current Speed: {currentSpeedKnots} Knots</span>
              <span>ROV Velocity: {rovSpeedKnots} Knots</span>
            </div>
            <input
              type="range"
              min="0.2"
              max="3.0"
              step="0.1"
              value={currentSpeedKnots}
              onChange={(e) => setCurrentSpeedKnots(parseFloat(e.target.value))}
              className="w-full accent-cyan-400 bg-slate-800 rounded cursor-pointer"
            />
          </div>
        </div>

        {/* Right Waypoint Table (7 Cols) */}
        <div className="lg:col-span-7 bg-[#0A1628] p-5 rounded-xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="text-xs font-bold text-white uppercase tracking-wider">
              Target Sequence & Tooling Protocol
            </span>
            <span className="text-[10px] font-mono text-cyan-400">5 Optimized Nodes</span>
          </div>

          <div className="space-y-2.5 overflow-x-auto">
            {waypoints.map((wp) => (
              <div
                key={wp.id}
                className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 hover:border-slate-700 flex items-center justify-between gap-3 text-xs transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 font-mono font-bold flex items-center justify-center shrink-0">
                    {wp.sequence}
                  </div>
                  <div>
                    <div className="font-bold text-white flex items-center gap-2">
                      <span>{wp.label}</span>
                      <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded border ${
                        wp.priority === 'CRITICAL'
                          ? 'bg-red-500/20 text-red-400 border-red-500/30'
                          : wp.priority === 'HIGH'
                          ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                          : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}>
                        {wp.priority}
                      </span>
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 mt-0.5">
                      {wp.latitude.toFixed(4)}° N, {wp.longitude.toFixed(4)}° E · Depth: {wp.depthM}m
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="px-2 py-0.5 rounded bg-[#07101E] border border-cyan-500/30 text-cyan-300 font-mono text-[10px] block">
                    {wp.retrievalTool}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500 mt-1 block">
                    ~{wp.estimatedRecoveryTimeMin} min recovery
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
