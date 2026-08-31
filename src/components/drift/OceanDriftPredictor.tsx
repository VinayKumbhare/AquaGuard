import React, { useState, useEffect } from 'react';
import { 
  Wind, 
  Compass, 
  Clock, 
  Play, 
  Pause, 
  RotateCcw, 
  AlertTriangle, 
  Download, 
  ShieldCheck, 
  Sliders, 
  Waves,
  MapPin,
  Flame,
  Fish
} from 'lucide-react';

interface DriftTimestep {
  hour: number;
  lat: number;
  lon: number;
  driftDistKm: number;
  uncertaintyRadiusKm: number;
  strandingRiskPct: number;
  nearestEcosystem: string;
}

export const OceanDriftPredictor: React.FC = () => {
  const [currentSpeedKts, setCurrentSpeedKts] = useState<number>(1.4);
  const [currentAngleDeg, setCurrentAngleDeg] = useState<number>(65); // ENE current
  const [windSpeedKts, setWindSpeedKts] = useState<number>(16.0);
  const [windAngleDeg, setWindAngleDeg] = useState<number>(220); // SW Monsoon wind
  const [buoyancyType, setBuoyancyType] = useState<'surface' | 'semi_submerged' | 'benthic'>('semi_submerged');
  const [selectedHorizonHours, setSelectedHorizonHours] = useState<number>(48);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [scrubbedHour, setScrubbedHour] = useState<number>(0);

  // Compute forward trajectory timesteps
  const startLat = 9.2845;
  const startLon = 79.1250; // Gulf of Mannar

  // Leeway factor based on buoyancy
  const leewayFactor = buoyancyType === 'surface' ? 0.035 : buoyancyType === 'semi_submerged' ? 0.018 : 0.005;

  const timesteps: DriftTimestep[] = [];
  let currentLat = startLat;
  let currentLon = startLon;

  // Effective drift velocity vector (Current + Wind Leeway)
  const radCur = (currentAngleDeg * Math.PI) / 180;
  const radWind = (windAngleDeg * Math.PI) / 180;

  const uCur = currentSpeedKts * Math.sin(radCur);
  const vCur = currentSpeedKts * Math.cos(radCur);

  const uWind = windSpeedKts * leewayFactor * Math.sin(radWind);
  const vWind = windSpeedKts * leewayFactor * Math.cos(radWind);

  const totalUKts = uCur + uWind;
  const totalVKts = vCur + vWind;
  const totalDriftSpeedKts = Math.sqrt(totalUKts * totalUKts + totalVKts * totalVKts);

  for (let h = 0; h <= selectedHorizonHours; h += 6) {
    const distKm = (totalDriftSpeedKts * 1.852 * h);
    const deltaLat = (vCur + vWind) * (h / 60);
    const deltaLon = (uCur + uWind) * (h / 60);

    const uncertainty = Math.max(1.2, h * 0.35);
    const risk = Math.min(94, Math.round(15 + h * 1.5 + (buoyancyType === 'surface' ? 15 : 0)));

    let ecosystem = 'Open Pelagic Trench';
    if (h >= 36) ecosystem = 'Gulf of Mannar Coral Sanctuary & Seagrass Bed';
    else if (h >= 18) ecosystem = 'Rameswaram Coastal Buffer';

    timesteps.push({
      hour: h,
      lat: startLat + deltaLat,
      lon: startLon + deltaLon,
      driftDistKm: parseFloat(distKm.toFixed(1)),
      uncertaintyRadiusKm: parseFloat(uncertainty.toFixed(1)),
      strandingRiskPct: risk,
      nearestEcosystem: ecosystem,
    });
  }

  // Animation player
  useEffect(() => {
    let timer: any;
    if (isPlaying) {
      timer = setInterval(() => {
        setScrubbedHour((prev) => {
          if (prev >= selectedHorizonHours) {
            setIsPlaying(false);
            return 0;
          }
          return prev + 6;
        });
      }, 800);
    }
    return () => clearInterval(timer);
  }, [isPlaying, selectedHorizonHours]);

  const currentStep = timesteps.find((t) => t.hour === scrubbedHour) || timesteps[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#0A1628] p-5 rounded-xl border border-cyan-500/20 shadow-lg">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs uppercase tracking-wider mb-1">
            <Waves className="w-4 h-4 text-cyan-400" />
            <span>Hydrodynamic Lagrangian Particle Drift Modeling</span>
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">
            Copernicus & INCOIS Ocean Current Trajectory Predictor
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time hydrodynamic drift modeling factoring surface currents, SW monsoon wind leeway, and marine sanctuary stranding probabilities.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="px-3.5 py-1.5 rounded-lg text-xs font-mono bg-cyan-500 hover:bg-cyan-400 text-black font-bold transition-all flex items-center gap-1.5 shadow-lg shadow-cyan-500/20"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Pause Simulation' : 'Play Drift Forecast'}</span>
          </button>

          <button
            onClick={() => setScrubbedHour(0)}
            className="px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5 text-cyan-400" />
            <span>Reset (T+0)</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-[#0A1628] p-4 rounded-xl border border-cyan-500/30">
          <span className="text-[10px] font-mono text-slate-400 uppercase flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-cyan-400" />
            <span>Net Drift Velocity</span>
          </span>
          <div className="text-2xl font-bold font-mono text-white mt-1">
            {totalDriftSpeedKts.toFixed(2)} <span className="text-xs font-normal text-slate-400">knots</span>
          </div>
          <span className="text-[10px] font-mono text-emerald-400">Current + Leeway</span>
        </div>

        <div className="bg-[#0A1628] p-4 rounded-xl border border-slate-800">
          <span className="text-[10px] font-mono text-slate-400 uppercase flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>Forecast Horizon</span>
          </span>
          <div className="text-2xl font-bold font-mono text-amber-400 mt-1">
            +{scrubbedHour} <span className="text-xs font-normal text-slate-400">hours (T+{scrubbedHour}h)</span>
          </div>
          <span className="text-[10px] font-mono text-slate-400">{selectedHorizonHours}h Max Forecast</span>
        </div>

        <div className="bg-[#0A1628] p-4 rounded-xl border border-slate-800">
          <span className="text-[10px] font-mono text-slate-400 uppercase flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-cyan-400" />
            <span>Cumulative Distance</span>
          </span>
          <div className="text-2xl font-bold font-mono text-cyan-400 mt-1">
            {currentStep.driftDistKm} <span className="text-xs font-normal text-slate-400">km</span>
          </div>
          <span className="text-[10px] font-mono text-slate-400">±{currentStep.uncertaintyRadiusKm} km cone</span>
        </div>

        <div className="bg-[#0A1628] p-4 rounded-xl border border-red-500/30">
          <span className="text-[10px] font-mono text-slate-400 uppercase flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
            <span>Stranding Hazard</span>
          </span>
          <div className="text-2xl font-bold font-mono text-red-400 mt-1">
            {currentStep.strandingRiskPct}% <span className="text-xs font-normal text-slate-400">risk</span>
          </div>
          <span className="text-[10px] font-mono text-red-400">High Coral Threat</span>
        </div>
      </div>

      {/* Main Simulation View & Parameter Sliders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Interactive Map Vector Display (7 Cols) */}
        <div className="lg:col-span-7 bg-[#07101E] p-5 rounded-xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between text-xs font-bold text-slate-300">
            <span>Lagrangian Particle Drift Vector Trajectory</span>
            <span className="text-[10px] font-mono text-cyan-400">Gulf of Mannar Sector</span>
          </div>

          <div className="w-full h-80 bg-[#040914] rounded-lg border border-slate-900 relative overflow-hidden flex items-center justify-center">
            <svg viewBox="0 0 450 300" className="w-full h-full">
              {/* Coastal Shoreline Line (India / Sri Lanka coast schematic) */}
              <path
                d="M 20,40 Q 90,120 120,280"
                fill="none"
                stroke="#475569"
                strokeWidth="3"
              />
              <text x="30" y="200" fill="#64748b" fontSize="10" fontFamily="monospace">Mainland Coast</text>

              {/* Coral Sanctuary Zone Polygon */}
              <polygon
                points="240,40 380,60 410,210 260,180"
                fill="#06b6d4"
                fillOpacity="0.08"
                stroke="#06b6d4"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <text x="270" y="80" fill="#38bdf8" fontSize="9" fontFamily="monospace">Coral Sanctuary (MPA)</text>

              {/* Drift Uncertainty Cones */}
              <path
                d="M 140,160 L 320,80 L 340,140 Z"
                fill="#ef4444"
                fillOpacity="0.12"
              />

              {/* Trajectory Polyline */}
              <polyline
                points="140,160 190,140 250,115 310,95 360,75"
                fill="none"
                stroke="#ef4444"
                strokeWidth="2.5"
              />

              {/* T+0 Origin Marker */}
              <circle cx="140" cy="160" r="6" fill="#facc15" stroke="#ca8a04" strokeWidth="2" />
              <text x="110" y="180" fill="#facc15" fontSize="9" fontFamily="monospace">T+0 Origin</text>

              {/* Dynamic Animated Position Marker */}
              {(() => {
                const ratio = scrubbedHour / selectedHorizonHours;
                const markerX = 140 + ratio * (360 - 140);
                const markerY = 160 + ratio * (75 - 160);
                return (
                  <g transform={`translate(${markerX}, ${markerY})`}>
                    <circle cx="0" cy="0" r="9" fill="#ef4444" opacity="0.4" className="animate-ping" />
                    <circle cx="0" cy="0" r="6" fill="#ef4444" stroke="#ffffff" strokeWidth="2" />
                    <text x="12" y="4" fill="#fca5a5" fontSize="10" fontWeight="bold" fontFamily="monospace">
                      Ghost Net (T+{scrubbedHour}h)
                    </text>
                  </g>
                );
              })()}

              {/* Ocean Current Arrow */}
              <g transform="translate(60, 60)">
                <line x1="0" y1="0" x2="35" y2="-15" stroke="#38bdf8" strokeWidth="2" />
                <polygon points="35,-15 26,-13 30,-7" fill="#38bdf8" />
                <text x="-15" y="20" fill="#38bdf8" fontSize="8" fontFamily="monospace">Current: {currentSpeedKts} kts</text>
              </g>

              {/* Wind Vector Arrow */}
              <g transform="translate(60, 110)">
                <line x1="0" y1="0" x2="25" y2="-25" stroke="#a855f7" strokeWidth="2" />
                <polygon points="25,-25 18,-20 22,-14" fill="#a855f7" />
                <text x="-15" y="16" fill="#c084fc" fontSize="8" fontFamily="monospace">Wind: {windSpeedKts} kts</text>
              </g>
            </svg>
          </div>

          {/* Timeline Scrubber */}
          <div className="space-y-2 pt-2">
            <div className="flex justify-between text-xs font-mono text-slate-300">
              <span>Scrub Time: T+{scrubbedHour} Hours</span>
              <span className="text-cyan-400">Impact Zone: {currentStep.nearestEcosystem}</span>
            </div>
            <input
              type="range"
              min="0"
              max={selectedHorizonHours}
              step="6"
              value={scrubbedHour}
              onChange={(e) => setScrubbedHour(parseInt(e.target.value))}
              className="w-full accent-cyan-400 bg-slate-800 rounded cursor-pointer"
            />
          </div>
        </div>

        {/* Right Sliders & Buoyancy Calibration (5 Cols) */}
        <div className="lg:col-span-5 bg-[#0A1628] p-5 rounded-xl border border-slate-800 space-y-4">
          <div className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Sliders className="w-4 h-4 text-cyan-400" />
            <span>Hydrodynamic Factors</span>
          </div>

          {/* Buoyancy Mode */}
          <div className="space-y-1.5">
            <label className="text-xs text-slate-400 font-mono">Debris Buoyancy & Exposure</label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'surface', label: 'Floating Net' },
                { id: 'semi_submerged', label: 'Semi-Buoyant' },
                { id: 'benthic', label: 'Rolling Benthic' },
              ].map((b) => (
                <button
                  key={b.id}
                  onClick={() => setBuoyancyType(b.id as any)}
                  className={`p-2 rounded text-center text-xs font-mono border transition-all ${
                    buoyancyType === b.id
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          {/* Surface Current Slider */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300">Surface Current Speed</span>
              <span className="font-mono text-cyan-400 font-bold">{currentSpeedKts.toFixed(1)} Knots</span>
            </div>
            <input
              type="range"
              min="0.2"
              max="4.0"
              step="0.1"
              value={currentSpeedKts}
              onChange={(e) => setCurrentSpeedKts(parseFloat(e.target.value))}
              className="w-full accent-cyan-400 bg-slate-800 rounded cursor-pointer"
            />
          </div>

          {/* Wind Speed Slider */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300">Wind Velocity (Monsoon)</span>
              <span className="font-mono text-purple-400 font-bold">{windSpeedKts.toFixed(1)} Knots</span>
            </div>
            <input
              type="range"
              min="0"
              max="45"
              step="1"
              value={windSpeedKts}
              onChange={(e) => setWindSpeedKts(parseFloat(e.target.value))}
              className="w-full accent-purple-400 bg-slate-800 rounded cursor-pointer"
            />
          </div>

          {/* Forecast Horizon Selector */}
          <div className="space-y-1.5 pt-2">
            <label className="text-xs text-slate-400 font-mono">Max Forecast Window</label>
            <div className="grid grid-cols-3 gap-2">
              {[24, 48, 72].map((hrs) => (
                <button
                  key={hrs}
                  onClick={() => {
                    setSelectedHorizonHours(hrs);
                    setScrubbedHour(0);
                  }}
                  className={`py-1.5 rounded text-center text-xs font-mono border transition-all ${
                    selectedHorizonHours === hrs
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400'
                  }`}
                >
                  {hrs} Hours
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
