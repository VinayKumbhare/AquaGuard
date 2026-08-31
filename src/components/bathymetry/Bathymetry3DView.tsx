import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { 
  Box, 
  Layers, 
  Eye, 
  RotateCw, 
  Compass, 
  Sliders, 
  Maximize2, 
  Activity, 
  ShieldAlert, 
  Radio, 
  Download,
  Info,
  Waves
} from 'lucide-react';
import { Detection, SonarImage, Mission } from '../../types';

interface Bathymetry3DViewProps {
  sonarImages: SonarImage[];
  detections: Detection[];
  missions: Mission[];
}

export const Bathymetry3DView: React.FC<Bathymetry3DViewProps> = ({
  sonarImages,
  detections,
  missions,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [selectedColormap, setSelectedColormap] = useState<'jet' | 'viridis' | 'copper' | 'neon'>('jet');
  const [heightScale, setHeightScale] = useState<number>(1.8);
  const [wireframe, setWireframe] = useState<boolean>(false);
  const [showWaterColumn, setShowWaterColumn] = useState<boolean>(true);
  const [showDetections3D, setShowDetections3D] = useState<boolean>(true);
  const [showSonarCone, setShowSonarCone] = useState<boolean>(true);
  const [pointDensity, setPointDensity] = useState<'high' | 'medium' | 'low'>('high');
  const [selectedTarget, setSelectedTarget] = useState<any>(null);
  const [isRotating, setIsRotating] = useState<boolean>(true);
  const [cameraView, setCameraView] = useState<'perspective' | 'top' | 'side'>('perspective');

  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const terrainMeshRef = useRef<THREE.Mesh | null>(null);
  const auvGroupRef = useRef<THREE.Group | null>(null);
  const detectionsGroupRef = useRef<THREE.Group | null>(null);
  const animationFrameIdRef = useRef<number | null>(null);
  const isDraggingRef = useRef<boolean>(false);
  const previousMousePositionRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  // Color generator for depth
  const getDepthColor = (normalizedHeight: number, colormap: string): THREE.Color => {
    // normalizedHeight: 0 (deep trench) to 1 (shallow ridge)
    if (colormap === 'viridis') {
      // Deep purple to teal to yellow
      const r = Math.sin(normalizedHeight * Math.PI * 0.8) * 0.9;
      const g = normalizedHeight * 0.9;
      const b = 1.0 - normalizedHeight * 0.7;
      return new THREE.Color(r * 0.6, g * 0.8, b * 0.8);
    } else if (colormap === 'copper') {
      return new THREE.Color(normalizedHeight * 0.9, normalizedHeight * 0.55, normalizedHeight * 0.3);
    } else if (colormap === 'neon') {
      return new THREE.Color(0.05, 0.4 + normalizedHeight * 0.6, 0.7 + normalizedHeight * 0.3);
    } else {
      // Oceanic Jet: Deep Blue (0) -> Cyan (0.3) -> Green (0.6) -> Yellow/Red (1.0)
      if (normalizedHeight < 0.25) {
        return new THREE.Color(0.0, 0.2 + normalizedHeight * 2, 0.6 + normalizedHeight * 1.5);
      } else if (normalizedHeight < 0.5) {
        return new THREE.Color(0.0, 0.7 + (normalizedHeight - 0.25) * 1.2, 0.9 - (normalizedHeight - 0.25) * 1.5);
      } else if (normalizedHeight < 0.75) {
        return new THREE.Color((normalizedHeight - 0.5) * 3, 0.9, 0.1);
      } else {
        return new THREE.Color(0.9, 0.9 - (normalizedHeight - 0.75) * 3, 0.1);
      }
    }
  };

  useEffect(() => {
    if (!mountRef.current) return;

    const width = mountRef.current.clientWidth || 800;
    const height = mountRef.current.clientHeight || 550;

    // 1. Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x040914); // Deep marine abyss
    scene.fog = new THREE.FogExp2(0x040914, 0.015);
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(45, 35, 55);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // 3. Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    mountRef.current.replaceChildren(renderer.domElement);
    rendererRef.current = renderer;

    // 4. Lighting
    const ambientLight = new THREE.AmbientLight(0x38bdf8, 0.8);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(20, 40, 20);
    scene.add(dirLight);

    const blueSubseaLight = new THREE.PointLight(0x00ffff, 2, 80);
    blueSubseaLight.position.set(-10, 15, -10);
    scene.add(blueSubseaLight);

    // 5. Grid Helper & Axis
    const grid = new THREE.GridHelper(60, 30, 0x06b6d4, 0x1e293b);
    grid.position.y = -10;
    scene.add(grid);

    // 6. Generate Bathymetric Terrain Mesh
    const segments = pointDensity === 'high' ? 80 : pointDensity === 'medium' ? 50 : 30;
    const planeGeo = new THREE.PlaneGeometry(50, 50, segments, segments);
    planeGeo.rotateX(-Math.PI / 2);

    const posAttr = planeGeo.attributes.position;
    const count = posAttr.count;
    const colors = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);

      // Procedural realistic seafloor topography (sand ripples, trenches, seamount)
      const distFromCenter = Math.sqrt(x * x + z * z);
      const mainTrench = Math.sin(x * 0.15) * Math.cos(z * 0.15) * 4;
      const ripple = Math.sin(x * 0.8 + z * 0.4) * 0.4;
      const seamount = Math.exp(-distFromCenter * 0.08) * 6;
      const noise = (Math.sin(x * 1.5) * Math.cos(z * 1.5)) * 0.3;

      const y = (mainTrench + ripple + seamount + noise - 4) * (heightScale * 0.4);
      posAttr.setY(i, y);

      // Color mapping based on height
      const normY = THREE.MathUtils.clamp((y + 8) / 14, 0, 1);
      const col = getDepthColor(normY, selectedColormap);
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    planeGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    planeGeo.computeVertexNormals();

    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.8,
      metalness: 0.2,
      wireframe: wireframe,
      flatShading: true,
    });

    const terrainMesh = new THREE.Mesh(planeGeo, terrainMat);
    scene.add(terrainMesh);
    terrainMeshRef.current = terrainMesh;

    // 7. Water Column Volume / Surface Plane
    if (showWaterColumn) {
      const waterGeo = new THREE.PlaneGeometry(52, 52);
      waterGeo.rotateX(-Math.PI / 2);
      const waterMat = new THREE.MeshBasicMaterial({
        color: 0x0284c7,
        transparent: true,
        opacity: 0.18,
        side: THREE.DoubleSide,
      });
      const waterPlane = new THREE.Mesh(waterGeo, waterMat);
      waterPlane.position.y = 8;
      scene.add(waterPlane);
    }

    // 8. AUV Towfish Model
    const auvGroup = new THREE.Group();
    auvGroup.position.set(-12, 6, 8);

    // Torpedo Body
    const bodyGeo = new THREE.CylinderGeometry(0.6, 0.6, 4, 16);
    bodyGeo.rotateZ(Math.PI / 2);
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.8, roughness: 0.3 });
    const auvBody = new THREE.Mesh(bodyGeo, bodyMat);
    auvGroup.add(auvBody);

    // Nose Cone
    const noseGeo = new THREE.ConeGeometry(0.6, 1.2, 16);
    noseGeo.rotateZ(-Math.PI / 2);
    const noseMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.5 });
    const nose = new THREE.Mesh(noseGeo, noseMat);
    nose.position.x = 2.4;
    auvGroup.add(nose);

    // Stabilizer Fins
    const finGeo = new THREE.BoxGeometry(0.1, 1.6, 0.8);
    const finMat = new THREE.MeshStandardMaterial({ color: 0xef4444 });
    const fin = new THREE.Mesh(finGeo, finMat);
    fin.position.x = -1.6;
    auvGroup.add(fin);

    // Sonar Emission Cone
    if (showSonarCone) {
      const coneGeo = new THREE.ConeGeometry(8, 14, 24, 1, true);
      const coneMat = new THREE.MeshBasicMaterial({
        color: 0x06b6d4,
        transparent: true,
        opacity: 0.25,
        wireframe: true,
        side: THREE.DoubleSide,
      });
      const cone = new THREE.Mesh(coneGeo, coneMat);
      cone.position.set(0, -7, 0);
      auvGroup.add(cone);
    }

    scene.add(auvGroup);
    auvGroupRef.current = auvGroup;

    // 9. 3D Detection Objects & Markers
    const detectionsGroup = new THREE.Group();

    const sampleTargets = [
      {
        id: 'det-3d-1',
        label: 'Ghost Trawl Net #44',
        class: 'Ghost Net',
        position: new THREE.Vector3(6, -2.5, 4),
        risk: 'CRITICAL',
        area: '42.8 m²',
        depth: '38.4m',
        color: 0xef4444, // Red
        meshType: 'net'
      },
      {
        id: 'det-3d-2',
        label: 'Sunken Oil Drum / Container',
        class: 'Industrial Polymer',
        position: new THREE.Vector3(-8, -4.2, -6),
        risk: 'HIGH',
        area: '8.5 m²',
        depth: '44.2m',
        color: 0xf59e0b, // Amber
        meshType: 'box'
      },
      {
        id: 'det-3d-3',
        label: 'Synthetic Rope Mass',
        class: 'Rope/Fiber',
        position: new THREE.Vector3(12, -3.8, -10),
        risk: 'MEDIUM',
        area: '14.1 m²',
        depth: '41.0m',
        color: 0x06b6d4, // Cyan
        meshType: 'sphere'
      },
      {
        id: 'det-3d-4',
        label: 'Pristine Benthic Coral Ridge',
        class: 'Coral Habitat',
        position: new THREE.Vector3(-14, 0.5, 12),
        risk: 'LOW',
        area: '120.0 m²',
        depth: '28.0m',
        color: 0x10b981, // Green
        meshType: 'torus'
      }
    ];

    if (showDetections3D) {
      sampleTargets.forEach((t) => {
        const itemGroup = new THREE.Group();
        itemGroup.position.copy(t.position);

        // Marker geometry
        let geom: THREE.BufferGeometry;
        if (t.meshType === 'box') {
          geom = new THREE.BoxGeometry(2, 2, 2);
        } else if (t.meshType === 'net') {
          geom = new THREE.OctahedronGeometry(2.2, 1);
        } else if (t.meshType === 'torus') {
          geom = new THREE.TorusGeometry(2, 0.6, 12, 24);
        } else {
          geom = new THREE.SphereGeometry(1.6, 16, 16);
        }

        const mat = new THREE.MeshStandardMaterial({
          color: t.color,
          wireframe: true,
          emissive: t.color,
          emissiveIntensity: 0.6,
        });

        const mesh = new THREE.Mesh(geom, mat);
        itemGroup.add(mesh);

        // Bounding Box outline
        const boxHelper = new THREE.Box3Helper(
          new THREE.Box3(new THREE.Vector3(-1.8, -1.8, -1.8), new THREE.Vector3(1.8, 1.8, 1.8)),
          new THREE.Color(t.color)
        );
        itemGroup.add(boxHelper);

        // Vertical altitude beacon line to seabed
        const lineGeo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(0, 8, 0),
        ]);
        const lineMat = new THREE.LineDashedMaterial({ color: t.color, dashSize: 0.5, gapSize: 0.5 });
        const beaconLine = new THREE.Line(lineGeo, lineMat);
        beaconLine.computeLineDistances();
        itemGroup.add(beaconLine);

        // Attach target metadata
        (itemGroup as any).userData = t;
        detectionsGroup.add(itemGroup);
      });
    }

    scene.add(detectionsGroup);
    detectionsGroupRef.current = detectionsGroup;

    // 10. Subsea Particulate / Marine Snow Particles
    const particleCount = 250;
    const particleGeo = new THREE.BufferGeometry();
    const particlePos = new Float32Array(particleCount * 3);
    for (let p = 0; p < particleCount * 3; p += 3) {
      particlePos[p] = (Math.random() - 0.5) * 60;
      particlePos[p + 1] = Math.random() * 20 - 8;
      particlePos[p + 2] = (Math.random() - 0.5) * 60;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePos, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.35,
      transparent: true,
      opacity: 0.6,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // 11. Mouse Orbit & Interaction Listeners
    const domElem = renderer.domElement;

    const handleMouseDown = (e: MouseEvent) => {
      isDraggingRef.current = true;
      previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDraggingRef.current) return;
      const deltaX = e.clientX - previousMousePositionRef.current.x;
      const deltaY = e.clientY - previousMousePositionRef.current.y;

      if (sceneRef.current) {
        sceneRef.current.rotation.y += deltaX * 0.006;
      }
      if (cameraRef.current) {
        cameraRef.current.position.y = Math.max(10, Math.min(80, cameraRef.current.position.y - deltaY * 0.2));
        cameraRef.current.lookAt(0, 0, 0);
      }

      previousMousePositionRef.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseUp = () => {
      isDraggingRef.current = false;
    };

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (!cameraRef.current) return;
      const zoomFactor = e.deltaY * 0.05;
      cameraRef.current.position.z = Math.max(20, Math.min(120, cameraRef.current.position.z + zoomFactor));
    };

    // Raycaster for 3D Target Selection
    const raycaster = new THREE.Raycaster();
    const mouseVector = new THREE.Vector2();

    const handleClick = (e: MouseEvent) => {
      const rect = domElem.getBoundingClientRect();
      mouseVector.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouseVector.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (!cameraRef.current || !detectionsGroupRef.current) return;
      raycaster.setFromCamera(mouseVector, cameraRef.current);
      const intersects = raycaster.intersectObjects(detectionsGroupRef.current.children, true);

      if (intersects.length > 0) {
        let parent: any = intersects[0].object;
        while (parent && !parent.userData?.id && parent.parent) {
          parent = parent.parent;
        }
        if (parent?.userData?.id) {
          setSelectedTarget(parent.userData);
        }
      }
    };

    domElem.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    domElem.addEventListener('wheel', handleWheel, { passive: false });
    domElem.addEventListener('click', handleClick);

    // 12. Animation Render Loop
    let angle = 0;
    const animate = () => {
      animationFrameIdRef.current = requestAnimationFrame(animate);

      if (isRotating && sceneRef.current) {
        sceneRef.current.rotation.y += 0.002;
      }

      // Animate AUV hovering & pinging
      angle += 0.02;
      if (auvGroupRef.current) {
        auvGroupRef.current.position.y = 6 + Math.sin(angle) * 0.6;
        auvGroupRef.current.rotation.z = Math.sin(angle * 0.5) * 0.05;
      }

      // Animate 3D targets pulsing
      if (detectionsGroupRef.current) {
        detectionsGroupRef.current.children.forEach((child, idx) => {
          child.rotation.y += 0.01 * (idx % 2 === 0 ? 1 : -1);
        });
      }

      // Animate marine snow gently floating down
      const positions = particleGeo.attributes.position.array as Float32Array;
      for (let i = 1; i < positions.length; i += 3) {
        positions[i] -= 0.03;
        if (positions[i] < -10) positions[i] = 12;
      }
      particleGeo.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    };

    animate();

    // Resize Handler
    const handleResize = () => {
      if (!mountRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = mountRef.current.clientWidth;
      const h = mountRef.current.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      if (animationFrameIdRef.current) cancelAnimationFrame(animationFrameIdRef.current);
      domElem.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      domElem.removeEventListener('wheel', handleWheel);
      domElem.removeEventListener('click', handleClick);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
    };
  }, [selectedColormap, heightScale, wireframe, showWaterColumn, showDetections3D, showSonarCone, pointDensity]);

  const resetCamera = (view: 'perspective' | 'top' | 'side') => {
    setCameraView(view);
    if (!cameraRef.current || !sceneRef.current) return;
    sceneRef.current.rotation.set(0, 0, 0);

    if (view === 'top') {
      cameraRef.current.position.set(0, 75, 0.1);
    } else if (view === 'side') {
      cameraRef.current.position.set(65, 5, 0);
    } else {
      cameraRef.current.position.set(45, 35, 55);
    }
    cameraRef.current.lookAt(0, 0, 0);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#0A1628] p-5 rounded-xl border border-cyan-500/20 shadow-lg">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs uppercase tracking-wider mb-1">
            <Waves className="w-4 h-4 animate-pulse" />
            <span>High-Resolution 3D Bathymetry & Seabed Mesh Visualizer</span>
          </div>
          <h1 className="text-xl font-bold text-white tracking-tight">
            Seafloor Digital Elevation Model (DEM) & Subsea Acoustic Volumetrics
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time WebGL mesh reconstruction with side-scan waterfall elevation mapping, AUV nadir cone projection, and 3D spatial target bounding boxes.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsRotating(!isRotating)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-all flex items-center gap-1.5 ${
              isRotating
                ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300'
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
            }`}
          >
            <RotateCw className={`w-3.5 h-3.5 ${isRotating ? 'animate-spin' : ''}`} />
            <span>{isRotating ? 'Auto-Orbit: ON' : 'Auto-Orbit: PAUSED'}</span>
          </button>

          <button
            onClick={() => resetCamera('perspective')}
            className="px-3 py-1.5 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-all flex items-center gap-1.5"
          >
            <Maximize2 className="w-3.5 h-3.5 text-cyan-400" />
            <span>Reset View</span>
          </button>
        </div>
      </div>

      {/* Main 3D Canvas & Side Controls Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left 3D Viewport (3 Cols) */}
        <div className="lg:col-span-3 bg-[#07101E] rounded-xl border border-slate-800 overflow-hidden relative shadow-2xl flex flex-col min-h-[580px]">
          {/* Top Viewport Overlay HUD */}
          <div className="absolute top-3 left-3 z-10 flex items-center gap-2">
            <div className="px-2.5 py-1 bg-slate-900/80 backdrop-blur border border-cyan-500/30 rounded-lg text-[10px] font-mono text-cyan-400 flex items-center gap-1.5">
              <Activity className="w-3 h-3 animate-pulse text-cyan-400" />
              <span>3D MESH ACTIVE · 400 kHz ACOUSTIC DEM</span>
            </div>
            <div className="px-2 py-1 bg-slate-900/80 backdrop-blur border border-slate-800 rounded-lg text-[10px] font-mono text-slate-400">
              DEPTH: -38.2m to -48.6m
            </div>
          </div>

          {/* Quick Camera Angle Bar */}
          <div className="absolute top-3 right-3 z-10 flex items-center gap-1 bg-slate-900/80 backdrop-blur border border-slate-800 p-1 rounded-lg">
            <button
              onClick={() => resetCamera('perspective')}
              className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                cameraView === 'perspective' ? 'bg-cyan-500/20 text-cyan-400' : 'text-slate-400 hover:text-white'
              }`}
            >
              3D Orbit
            </button>
            <button
              onClick={() => resetCamera('top')}
              className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                cameraView === 'top' ? 'bg-cyan-500/20 text-cyan-400' : 'text-slate-400 hover:text-white'
              }`}
            >
              Top Plan
            </button>
            <button
              onClick={() => resetCamera('side')}
              className={`px-2 py-0.5 rounded text-[10px] font-mono ${
                cameraView === 'side' ? 'bg-cyan-500/20 text-cyan-400' : 'text-slate-400 hover:text-white'
              }`}
            >
              Profile
            </button>
          </div>

          {/* Three.js Container */}
          <div ref={mountRef} className="w-full h-full flex-1 cursor-grab active:cursor-grabbing relative" />

          {/* Selected Target HUD Card Popup */}
          {selectedTarget && (
            <div className="absolute bottom-4 left-4 right-4 md:right-auto md:w-96 z-10 bg-slate-900/95 backdrop-blur-md border border-cyan-500/40 rounded-xl p-4 shadow-2xl animate-fade-in">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-red-400" />
                  <span className="text-xs font-bold text-white">{selectedTarget.label}</span>
                </div>
                <span className="px-2 py-0.5 text-[9px] font-mono rounded bg-red-500/20 text-red-400 border border-red-500/30">
                  {selectedTarget.risk} RISK
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 my-3 text-[11px] font-mono">
                <div>
                  <span className="text-slate-500 block text-[9px] uppercase">Class</span>
                  <span className="text-cyan-400 font-semibold">{selectedTarget.class}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[9px] uppercase">Benthic Depth</span>
                  <span className="text-slate-200">{selectedTarget.depth}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[9px] uppercase">Estimated Area</span>
                  <span className="text-slate-200">{selectedTarget.area}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[9px] uppercase">Acoustic Shadow</span>
                  <span className="text-emerald-400 font-semibold">14.6m Elongation</span>
                </div>
              </div>
              <button
                onClick={() => setSelectedTarget(null)}
                className="w-full py-1 text-center bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded text-[10px] font-mono transition-colors"
              >
                Close Inspector
              </button>
            </div>
          )}

          {/* Bottom Depth Colormap Legend */}
          <div className="p-3 bg-[#0A1628]/90 border-t border-slate-800 flex items-center justify-between flex-wrap gap-2 text-[10px] font-mono text-slate-400">
            <div className="flex items-center gap-2">
              <span>Depth Gradient:</span>
              <div className="h-2.5 w-36 rounded bg-gradient-to-r from-blue-700 via-cyan-400 via-green-400 to-yellow-400 border border-slate-700"></div>
              <span className="text-slate-300">-50m (Abyssal Floor) to -20m (Ridge Crest)</span>
            </div>
            <div className="text-slate-500">
              Drag left-click to orbit · Scroll to zoom · Click target wireframe to inspect
            </div>
          </div>
        </div>

        {/* Right Settings & Shader Calibration Controls */}
        <div className="space-y-4">
          {/* Colormap Selector */}
          <div className="bg-[#0A1628] p-4 rounded-xl border border-slate-800 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider">
              <Sliders className="w-4 h-4 text-cyan-400" />
              <span>Bathymetric Colormaps</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'jet', name: 'Oceanic Jet', color: 'from-blue-600 to-yellow-500' },
                { id: 'viridis', name: 'Viridis Deep', color: 'from-purple-700 to-teal-400' },
                { id: 'copper', name: 'Copper Sonar', color: 'from-amber-900 to-amber-300' },
                { id: 'neon', name: 'Cyan Abyss', color: 'from-cyan-900 to-cyan-300' },
              ].map((map) => (
                <button
                  key={map.id}
                  onClick={() => setSelectedColormap(map.id as any)}
                  className={`p-2.5 rounded-lg border text-left text-xs transition-all ${
                    selectedColormap === map.id
                      ? 'bg-cyan-500/10 border-cyan-500 text-cyan-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <div className="font-semibold">{map.name}</div>
                  <div className={`h-1.5 w-full rounded-full mt-1.5 bg-gradient-to-r ${map.color}`}></div>
                </button>
              ))}
            </div>
          </div>

          {/* Elevation Exaggeration Slider */}
          <div className="bg-[#0A1628] p-4 rounded-xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-white">Vertical Exaggeration</span>
              <span className="font-mono text-cyan-400">{heightScale.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min="0.5"
              max="3.5"
              step="0.1"
              value={heightScale}
              onChange={(e) => setHeightScale(parseFloat(e.target.value))}
              className="w-full accent-cyan-400 bg-slate-800 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[9px] font-mono text-slate-500">
              <span>0.5x (Subtle)</span>
              <span>2.0x (Standard)</span>
              <span>3.5x (Dramatic)</span>
            </div>
          </div>

          {/* Mesh Layer Toggles */}
          <div className="bg-[#0A1628] p-4 rounded-xl border border-slate-800 space-y-2.5">
            <div className="text-xs font-bold text-white uppercase tracking-wider mb-2">
              Layer Visibility
            </div>

            <label className="flex items-center justify-between p-2 rounded-lg bg-slate-900/60 border border-slate-800 text-xs text-slate-300 cursor-pointer hover:border-slate-700">
              <span>Wireframe Grid Mesh</span>
              <input
                type="checkbox"
                checked={wireframe}
                onChange={(e) => setWireframe(e.target.checked)}
                className="accent-cyan-400 w-4 h-4 rounded"
              />
            </label>

            <label className="flex items-center justify-between p-2 rounded-lg bg-slate-900/60 border border-slate-800 text-xs text-slate-300 cursor-pointer hover:border-slate-700">
              <span>Water Column Refraction</span>
              <input
                type="checkbox"
                checked={showWaterColumn}
                onChange={(e) => setShowWaterColumn(e.target.checked)}
                className="accent-cyan-400 w-4 h-4 rounded"
              />
            </label>

            <label className="flex items-center justify-between p-2 rounded-lg bg-slate-900/60 border border-slate-800 text-xs text-slate-300 cursor-pointer hover:border-slate-700">
              <span>3D Anomaly Bounding Boxes</span>
              <input
                type="checkbox"
                checked={showDetections3D}
                onChange={(e) => setShowDetections3D(e.target.checked)}
                className="accent-cyan-400 w-4 h-4 rounded"
              />
            </label>

            <label className="flex items-center justify-between p-2 rounded-lg bg-slate-900/60 border border-slate-800 text-xs text-slate-300 cursor-pointer hover:border-slate-700">
              <span>AUV Sonar Emission Cone</span>
              <input
                type="checkbox"
                checked={showSonarCone}
                onChange={(e) => setShowSonarCone(e.target.checked)}
                className="accent-cyan-400 w-4 h-4 rounded"
              />
            </label>
          </div>

          {/* Spatial Telemetry Card */}
          <div className="bg-[#0A1628] p-4 rounded-xl border border-cyan-500/20 space-y-2">
            <div className="text-xs font-bold text-cyan-400 flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5" />
              <span>AUV Towfish Altitude</span>
            </div>
            <div className="text-2xl font-bold font-mono text-white">
              12.4 <span className="text-xs font-normal text-slate-400">m above seabed</span>
            </div>
            <div className="text-[10px] font-mono text-slate-400 leading-relaxed">
              Sidescan swath width: 100m (50m Port / 50m Starboard). Slant-range distortion corrected.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
