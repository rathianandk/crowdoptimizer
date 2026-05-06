import { OrbitControls, PerspectiveCamera, Stars } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Suspense, useRef, useEffect } from "react";
import * as THREE from "three";
import { AIAgents } from "./AIAgents";
import { Crowd } from "./Crowd";
import { FibonacciSpiral } from "./FibonacciSpiral";
import { Stall } from "./Stall";
import { StallData, Person } from "../types";

interface Props {
  stalls: StallData[];
  people: Person[];
  selectedStallId: string | null;
  onSelectStall: (id: string | null) => void;
  hoveredStallId: string | null;
  onHoverStall: (id: string | null) => void;
  onUpdate: (time: number) => void;
}

function CameraRig({ selectedStall }: { selectedStall: StallData | null }) {
  const { camera } = useThree();
  const controlsRef = useRef<any>(null);
  
  // High overview position defaults
  const overviewPos = new THREE.Vector3(0, 80, 80);
  const overviewTarget = new THREE.Vector3(0, 0, 0);

  // Targets for lerping
  const targetPos = useRef(overviewPos.clone());
  const lookAtTarget = useRef(overviewTarget.clone());

  useEffect(() => {
    if (selectedStall) {
      // Focus on stall: move closer and look at it
      const [sx, sy, sz] = selectedStall.position;
      
      // Approach from the outer perimeter towards the center for perspective
      const dir = new THREE.Vector3(sx, 0, sz).normalize();
      if (dir.length() === 0) dir.set(0, 0, 1);
      
      const zoomDistance = 18;
      const zoomHeight = 12;
      
      targetPos.current.set(
        sx + dir.x * zoomDistance, 
        sy + zoomHeight, 
        sz + dir.z * zoomDistance
      );
      // Look slightly above the base for better centering
      lookAtTarget.current.set(sx, sy + 2, sz);
    } else {
      // Overview: return to high view
      targetPos.current.copy(overviewPos);
      lookAtTarget.current.copy(overviewTarget);
    }
  }, [selectedStall]);

  useFrame((state, delta) => {
    // Advanced smoothing factor (exponential decay for frame-rate independence)
    const smoothing = 1 - Math.exp(-delta * 4);
    
    // Smoothly transition camera position
    state.camera.position.lerp(targetPos.current, smoothing);
    
    // Smoothly transition OrbitControls target
    if (controlsRef.current) {
      controlsRef.current.target.lerp(lookAtTarget.current, smoothing);
      controlsRef.current.update();
    }
  });

  return (
    <OrbitControls 
      ref={controlsRef}
      enableDamping={true}
      dampingFactor={0.05}
      minPolarAngle={0}
      maxPolarAngle={Math.PI / 2.2}
      minDistance={10}
      maxDistance={250}
      rotateSpeed={0.6}
      enablePan={false}
      makeDefault
    />
  );
}

function SceneUpdater({ onUpdate }: { onUpdate: (time: number) => void }) {
  useFrame((state) => {
    onUpdate(state.clock.elapsedTime);
  });
  return null;
}

export function FestivalStage({ stalls, people, selectedStallId, onSelectStall, hoveredStallId, onHoverStall, onUpdate }: Props) {
  const selectedStall = stalls.find(s => s.id === selectedStallId) || null;

  return (
    <Canvas shadows dpr={[1, 2]}>
      <PerspectiveCamera makeDefault position={[0, 60, 40]} fov={45} />
      <CameraRig selectedStall={selectedStall} />
      
      <color attach="background" args={["#020617"]} />
      
      {/* Cinematic Lighting */}
      <ambientLight intensity={0.2} />
      <directionalLight 
        position={[20, 50, 10]} 
        intensity={0.5} 
        color="#38bdf8"
      />
      <spotLight 
        position={[0, 40, 0]} 
        intensity={2} 
        angle={0.6} 
        penumbra={1} 
        color="#fb923c" 
      />

      <Suspense fallback={null}>
        {/* Environment */}
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[400, 400]} />
          <meshStandardMaterial color="#020617" roughness={1} />
        </mesh>
        <gridHelper args={[200, 40, "#ffffff05", "#ffffff10"]} />

        {/* Dynamic Entities */}
        <FibonacciSpiral />
        <AIAgents hoveredStallId={hoveredStallId} stalls={stalls} />
        <Crowd people={people} stalls={stalls} />
        
        {stalls.map((stall) => (
          <Stall 
            key={stall.id} 
            data={stall} 
            isSelected={stall.id === selectedStallId} 
            onSelect={onSelectStall} 
            onHover={onHoverStall}
          />
        ))}

        <SceneUpdater onUpdate={onUpdate} />
      </Suspense>
    </Canvas>
  );
}
