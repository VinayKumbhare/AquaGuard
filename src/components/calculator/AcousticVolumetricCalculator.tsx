import React, { useState } from 'react';
import { 
  Calculator, 
  Layers, 
  Scale, 
  AlertTriangle, 
  Download, 
  Sparkles, 
  Info, 
  ShieldCheck, 
  Anchor, 
  Sliders, 
  ArrowRight,
  Fish,
  Compass
} from 'lucide-react';
import { Detection } from '../../types';

interface PresetTarget {
  name: string;
  category: string;
  altitudeM: number;
  slantRangeM: number;
  shadowLengthM: number;
  netLengthM: number;
  netWidthM: number;
  material: 'Nylon_6' | 'Polypropylene' | 'Polyethylene' | 'Steel_Wire';
  meshSizeMm: number;
  depthM: number;
}

const PRESET_TARGETS: PresetTarget[] = [
  {
    name: 'Ghost Gillnet Cluster (Gulf of Mannar)',
    category: 'Ghost Netting',
    altitudeM: 12.0,
    slantRangeM: 28.5,
    shadowLengthM: 6.2,
    netLengthM: 25.0,
    netWidthM: 3.5,
    material: 'Nylon_6',
    meshSizeMm: 120,
    depthM: 38.4,
  },
  {
    name: 'Bottom Trawl Codend & Bridle (Kochi Trench)',
    category: 'Industrial Gear',
    altitudeM: 15.0,
    slantRangeM: 34.0,
    shadowLengthM: 9.8,
    netLengthM: 18.0,
    netWidthM: 6.0,
    material: 'Polypropylene',
    meshSizeMm: 90,
    depthM: 52.0,
  },
  {
    name: 'Submerged Plastic Drum Bundle (Chennai Outer Anchorage)',
    category: 'Polymer Container',
    altitudeM: 10.0,
    slantRangeM: 22.0,
    shadowLengthM: 4.5,
    netLengthM: 3.0,
    netWidthM: 2.5,
    material: 'Polyethylene',
    meshSizeMm: 0,
    depthM: 29.5,
  },
  {
    name: 'Abandoned Longline & Hook Rig (Lakshadweep)',
    category: 'Synthetic Rope',
    altitudeM: 14.0,
    slantRangeM: 40.0,
    shadowLengthM: 3.2,
    netLengthM: 80.0,
    netWidthM: 0.8,
    material: 'Nylon_6',
    meshSizeMm: 200,
    depthM: 45.0,
  },
];

const MATERIAL_DENSITIES: Record<string, { densityKgM3: number; label: string; buoyancy: 'Negative (Sinks)' | 'Positive (Floats)' | 'Neutral' }> = {
  Nylon_6: { densityKgM3: 1140, label: 'Nylon 6 (Polyamide) - Common Gillnet', buoyancy: 'Negative (Sinks)' },
  Nylon_66: { densityKgM3: 1150, label: 'Nylon 6,6 - Heavy Duty Trawl Net', buoyancy: 'Negative (Sinks)' },
  Polypropylene: { densityKgM3: 910, label: 'Polypropylene (PP) - Floating Ropes', buoyancy: 'Positive (Floats)' },
  Polyethylene: { densityKgM3: 950, label: 'Polyethylene (PE) - Traps & Twine', buoyancy: 'Negative (Sinks)' },
  Steel_Wire: { densityKgM3: 7850, label: 'Galvanized Steel Wire Bridle', buoyancy: 'Negative (Sinks)' },
};

export const AcousticVolumetricCalculator: React.FC = () => {
  // Input parameters
  const [altitudeM, setAltitudeM] = useState<number>(12.0); // AUV altitude A
  const [slantRangeM, setSlantRangeM] = useState<number>(28.5); // Slant range Rs
  const [shadowLengthM, setShadowLengthM] = useState<number>(6.2); // Shadow length Ls
  const [netLengthM, setNetLengthM] = useState<number>(25.0);
  const [netWidthM, setNetWidthM] = useState<number>(3.5);
  const [material, setMaterial] = useState<string>('Nylon_6');
  const [meshSizeMm, setMeshSizeMm] = useState<number>(120);
  const [depthM, setDepthM] = useState<number>(38.4);
  const [packingFactor, setPackingFactor] = useState<number>(0.25); // netting bulk packing ratio

  // Acoustic Shadow Physics Calculation:
  // Height H = (ShadowLength * Altitude) / (SlantRange + ShadowLength)
  const targetHeightM = (shadowLengthM * altitudeM) / (slantRangeM + shadowLengthM);
  
  // Projected Ground Range: Rg = sqrt(Rs^2 - A^2)
  const groundRangeM = Math.sqrt(Math.max(0, Math.pow(slantRangeM, 2) - Math.pow(altitudeM, 2)));

  // Volumetric & Mass Calculations
  const footprintAreaM2 = netLengthM * netWidthM;
  const grossVolumeM3 = footprintAreaM2 * targetHeightM;
  const netMaterialVolumeM3 = grossVolumeM3 * packingFactor;
  const density = MATERIAL_DENSITIES[material]?.densityKgM3 || 1140;
  const estimatedMassKg = netMaterialVolumeM3 * density;
  const submergedWeightKg = estimatedMassKg * ((density - 1025) / density); // In seawater (density ~1025 kg/m3)

  // Entanglement & Ecological Hazard Score (0 - 100)
  const areaHazard = Math.min(35, footprintAreaM2 * 0.35);
  const heightHazard = Math.min(25, targetHeightM * 8.5);
  const materialHazard = material.includes('Nylon') ? 25 : 15;
  const depthHazard = depthM < 50 ? 15 : 8; // shallower waters have higher marine fauna density
  const totalHazardScoreRaw = areaHazard + heightHazard + materialHazard + depthHazard;
  const totalHazardScore = Math.min(99.5, Math.max(15, parseFloat(totalHazardScoreRaw.toFixed(1))));

  // Recommended ROV Salvage Specs
  const recommendedWinchTonnage = Math.max(0.5, (estimatedMassKg * 2.5) / 1000).toFixed(2);
  const recommendedCutterType = estimatedMassKg > 200 ? 'Hydraulic Heavy Guillotine' : 'Pneumatic Rotary Diver Shears';

  const loadPreset = (preset: PresetTarget) => {
    setAltitudeM(preset.altitudeM);
    setSlantRangeM(preset.slantRangeM);
    setShadowLengthM(preset.shadowLengthM);
    setNetLengthM(preset.netLengthM);
    setNetWidthM(preset.netWidthM);
    setMaterial(preset.material);
    setMeshSizeMm(preset.meshSizeMm);
    setDepthM(preset.depthM);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#0A1628] p-5 rounded-xl border border-cyan-500/20 shadow-lg">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs uppercase tracking-wider mb-1">
            <Calculator className="w-4 h-4 text-cyan-400" />
            <span>Side-Scan Sonar Acoustic Shadow & Volumetric Physics</span>
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">
            Target Height, Polymer Nylon Mass & Entanglement Hazard Estimator
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Rigorous trigonometric acoustic shadow geometry modeling to calculate submerged debris 3D height, synthetic mass, and salvage winch loads.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              const text = `AquaGuard AI Volumetric Report\nTarget Height: ${targetHeightM.toFixed(2)}m\nFootprint: ${footprintAreaM2.toFixed(1)} m2\nEstimated Mass: ${estimatedMassKg.toFixed(1)} kg\nHazard Score: ${totalHazardScore}/100`;
              navigator.clipboard.writeText(text);
              alert('Acoustic physics telemetry copied to clipboard.');
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-mono bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 transition-all flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Telemetry</span>
          </button>
        </div>
      </div>

      {/* Preset Targets Row */}
      <div className="bg-[#07101E] p-4 rounded-xl border border-slate-800 space-y-2">
        <div className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono flex items-center gap-2">
          <Anchor className="w-3.5 h-3.5 text-cyan-400" />
          <span>Operational Acoustic Presets</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {PRESET_TARGETS.map((p, idx) => (
            <button
              key={idx}
              onClick={() => loadPreset(p)}
              className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 hover:border-cyan-500/50 text-left transition-all group"
            >
              <div className="text-xs font-bold text-white group-hover:text-cyan-400 transition-colors truncate">
                {p.name}
              </div>
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 mt-1.5">
                <span>{p.category}</span>
                <span className="text-cyan-400">{p.depthM}m Depth</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Interactive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Parameter Inputs (5 Cols) */}
        <div className="lg:col-span-5 bg-[#0A1628] p-5 rounded-xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" />
              <span>Acoustic & Geometric Parameters</span>
            </span>
            <span className="text-[10px] font-mono text-slate-400">SI Units (MKS)</span>
          </div>

          {/* Altitude Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 font-medium">AUV Altitude (A)</span>
              <span className="font-mono text-cyan-400 font-bold">{altitudeM.toFixed(1)} m</span>
            </div>
            <input
              type="range"
              min="2.0"
              max="40.0"
              step="0.5"
              value={altitudeM}
              onChange={(e) => setAltitudeM(parseFloat(e.target.value))}
              className="w-full accent-cyan-400 bg-slate-800 rounded cursor-pointer"
            />
            <span className="text-[10px] text-slate-500 font-mono">Height of sonar towfish above the seafloor</span>
          </div>

          {/* Slant Range Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 font-medium">Slant Range to Target (Rs)</span>
              <span className="font-mono text-cyan-400 font-bold">{slantRangeM.toFixed(1)} m</span>
            </div>
            <input
              type="range"
              min={Math.max(altitudeM + 1, 5)}
              max="100.0"
              step="0.5"
              value={slantRangeM}
              onChange={(e) => setSlantRangeM(parseFloat(e.target.value))}
              className="w-full accent-cyan-400 bg-slate-800 rounded cursor-pointer"
            />
            <span className="text-[10px] text-slate-500 font-mono">Direct acoustic travel distance to target peak</span>
          </div>

          {/* Acoustic Shadow Length Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-300 font-medium">Acoustic Shadow Length (Ls)</span>
              <span className="font-mono text-amber-400 font-bold">{shadowLengthM.toFixed(1)} m</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="30.0"
              step="0.1"
              value={shadowLengthM}
              onChange={(e) => setShadowLengthM(parseFloat(e.target.value))}
              className="w-full accent-amber-400 bg-slate-800 rounded cursor-pointer"
            />
            <span className="text-[10px] text-slate-500 font-mono">Acoustic shadow cast on seafloor behind target</span>
          </div>

          {/* Footprint Dimensions */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="space-y-1">
              <label className="text-[11px] text-slate-400 block font-mono">Net / Swath Length (m)</label>
              <input
                type="number"
                min="0.5"
                max="500"
                step="0.5"
                value={netLengthM}
                onChange={(e) => setNetLengthM(parseFloat(e.target.value) || 1)}
                className="w-full px-3 py-1.5 bg-[#07101E] border border-slate-800 rounded text-xs font-mono text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-slate-400 block font-mono">Net / Swath Width (m)</label>
              <input
                type="number"
                min="0.5"
                max="100"
                step="0.5"
                value={netWidthM}
                onChange={(e) => setNetWidthM(parseFloat(e.target.value) || 1)}
                className="w-full px-3 py-1.5 bg-[#07101E] border border-slate-800 rounded text-xs font-mono text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Material Selection */}
          <div className="space-y-1">
            <label className="text-[11px] text-slate-400 block font-mono">Polymer Composition & Density</label>
            <select
              value={material}
              onChange={(e) => setMaterial(e.target.value)}
              className="w-full px-3 py-2 bg-[#07101E] border border-slate-800 rounded text-xs font-mono text-cyan-300 focus:border-cyan-500 focus:outline-none"
            >
              {Object.entries(MATERIAL_DENSITIES).map(([key, val]) => (
                <option key={key} value={key}>
                  {val.label} ({val.densityKgM3} kg/m³)
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Right Output & Interactive Trigonometry Visualizer (7 Cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Key Calculated Telemetry Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-[#0A1628] p-3.5 rounded-xl border border-cyan-500/30">
              <span className="text-[9px] font-mono text-slate-500 uppercase block">Calculated Height (H)</span>
              <div className="text-xl font-bold font-mono text-cyan-400 mt-1">
                {targetHeightM.toFixed(2)} <span className="text-xs font-normal text-slate-400">m</span>
              </div>
              <span className="text-[9px] font-mono text-emerald-400">Trig Shadow Calc</span>
            </div>

            <div className="bg-[#0A1628] p-3.5 rounded-xl border border-slate-800">
              <span className="text-[9px] font-mono text-slate-500 uppercase block">Benthic Footprint</span>
              <div className="text-xl font-bold font-mono text-white mt-1">
                {footprintAreaM2.toFixed(1)} <span className="text-xs font-normal text-slate-400">m²</span>
              </div>
              <span className="text-[9px] font-mono text-slate-400">Seafloor Spread</span>
            </div>

            <div className="bg-[#0A1628] p-3.5 rounded-xl border border-slate-800">
              <span className="text-[9px] font-mono text-slate-500 uppercase block">Estimated Dry Mass</span>
              <div className="text-xl font-bold font-mono text-amber-400 mt-1">
                {estimatedMassKg.toFixed(1)} <span className="text-xs font-normal text-slate-400">kg</span>
              </div>
              <span className="text-[9px] font-mono text-slate-400">{density} kg/m³</span>
            </div>

            <div className="bg-[#0A1628] p-3.5 rounded-xl border border-red-500/30">
              <span className="text-[9px] font-mono text-slate-500 uppercase block">Entanglement Hazard</span>
              <div className="text-xl font-bold font-mono text-red-400 mt-1">
                {totalHazardScore} <span className="text-xs font-normal text-slate-400">/ 100</span>
              </div>
              <span className="text-[9px] font-mono text-red-400">CRITICAL THREAT</span>
            </div>
          </div>

          {/* Acoustic Geometry SVG Diagram */}
          <div className="bg-[#07101E] p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-300">
              <span>Trigonometric Acoustic Ray Path Diagram</span>
              <span className="font-mono text-cyan-400 text-[10px]">H = (Ls × A) / (Rs + Ls)</span>
            </div>

            <div className="w-full h-48 bg-[#040914] rounded-lg border border-slate-900 relative overflow-hidden flex items-center justify-center p-2">
              <svg viewBox="0 0 500 200" className="w-full h-full">
                {/* Water Surface */}
                <line x1="20" y1="20" x2="480" y2="20" stroke="#0284c7" strokeWidth="1.5" strokeDasharray="4 4" />
                <text x="25" y="16" fill="#0284c7" fontSize="9" fontFamily="monospace">Sea Surface (0.0m)</text>

                {/* Seafloor */}
                <line x1="20" y1="170" x2="480" y2="170" stroke="#475569" strokeWidth="2" />
                <text x="25" y="185" fill="#64748b" fontSize="9" fontFamily="monospace">Seafloor Substrate (-{depthM}m)</text>

                {/* AUV Towfish */}
                <circle cx="80" cy="80" r="8" fill="#facc15" stroke="#ca8a04" strokeWidth="1.5" />
                <text x="50" y="65" fill="#facc15" fontSize="10" fontWeight="bold" fontFamily="monospace">AUV (Towfish)</text>

                {/* Altitude Line */}
                <line x1="80" y1="80" x2="80" y2="170" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="3 3" />
                <text x="85" y="130" fill="#38bdf8" fontSize="10" fontFamily="monospace">A = {altitudeM.toFixed(1)}m</text>

                {/* Debris Target Object */}
                <rect x="250" y={170 - targetHeightM * 14} width="24" height={targetHeightM * 14} fill="#ef4444" opacity="0.85" rx="2" />
                <text x="240" y={155 - targetHeightM * 14} fill="#f87171" fontSize="10" fontWeight="bold" fontFamily="monospace">Target (H = {targetHeightM.toFixed(2)}m)</text>

                {/* Acoustic Shadow on Seafloor */}
                <rect x="274" y="168" width={shadowLengthM * 6.5} height="4" fill="#1e293b" stroke="#f59e0b" strokeWidth="1.5" />
                <text x={280 + shadowLengthM * 2} y="188" fill="#f59e0b" fontSize="10" fontFamily="monospace">Shadow Ls = {shadowLengthM.toFixed(1)}m</text>

                {/* Acoustic Sound Beams */}
                <line x1="80" y1="80" x2="250" y2={170 - targetHeightM * 14} stroke="#06b6d4" strokeWidth="1.5" opacity="0.7" />
                <line x1="80" y1="80" x2={274 + shadowLengthM * 6.5} y2="170" stroke="#06b6d4" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.4" />
                <text x="145" y="110" fill="#06b6d4" fontSize="10" fontFamily="monospace">Rs = {slantRangeM.toFixed(1)}m</text>
              </svg>
            </div>
          </div>

          {/* Salvage Protocol & Winch Recommendation */}
          <div className="bg-[#0A1628] p-4 rounded-xl border border-slate-800 space-y-3">
            <div className="text-xs font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>MoES SIH26057 ROV Recovery & Salvage Specification</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
              <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-500 block uppercase">Recommended Winch</span>
                <span className="text-cyan-400 font-bold">{recommendedWinchTonnage} Tonnes SWL</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-500 block uppercase">Submerged Wet Weight</span>
                <span className="text-slate-200 font-bold">{Math.max(1, submergedWeightKg).toFixed(1)} kg in Seawater</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800">
                <span className="text-[10px] text-slate-500 block uppercase">ROV Tooling</span>
                <span className="text-amber-400 font-bold truncate block">{recommendedCutterType}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
