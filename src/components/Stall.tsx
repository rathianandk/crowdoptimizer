import { Html, Billboard } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { motion, AnimatePresence } from "motion/react";
import { useRef, useState, useEffect } from "react";
import * as THREE from "three";
import { StallData } from "../types";
import { SpawnBurst } from "./SpawnBurst";
import { PredictiveSpiral } from "./PredictiveSpiral";

export function Stall({ data, isSelected, onSelect, onHover }: { data: StallData; isSelected: boolean; onSelect: (id: string | null) => void; onHover: (id: string | null) => void }) {
  const meshRef = useRef<THREE.Mesh>(null!);
  const glowRef = useRef<THREE.PointLight>(null!);
  const selectionHaloRef = useRef<THREE.Mesh>(null!);
  const [scale, setScale] = useState(0);
  const [showBurst, setShowBurst] = useState(false);

  const isBusy = data.queueCount > 12;

  useEffect(() => {
    if (data.isNew) {
      setShowBurst(true);
      // Simple scaling animation
      let currentScale = 0;
      const interval = setInterval(() => {
        currentScale += 0.05;
        if (currentScale >= 1) {
          setScale(1);
          clearInterval(interval);
        } else {
          setScale(currentScale);
        }
      }, 20);
      return () => clearInterval(interval);
    } else {
      setScale(1);
    }
  }, [data.isNew]);

  const tempVec = new THREE.Vector3();

  useFrame((state) => {
    const pulse = isSelected ? 1 + Math.sin(state.clock.elapsedTime * 6) * 0.15 : 1;
    const slowPulse = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.1;
    
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01;
      meshRef.current.scale.setScalar(scale * (isSelected ? 1.2 * pulse : 1));
      
      const material = meshRef.current.material as THREE.MeshStandardMaterial;
      if (material) {
        material.emissiveIntensity = data.isNew && scale < 1 
          ? 5 
          : (isSelected ? 3 * pulse : 0.5);
      }
    }

    if (selectionHaloRef.current) {
      const dist = state.camera.position.distanceTo(meshRef.current.getWorldPosition(tempVec));
      // Increase size slightly at distance to maintain visibility
      const sizeMultiplier = Math.max(1, dist / 60);
      const targetScale = isSelected ? scale * 3.5 * slowPulse * sizeMultiplier : 0;
      
      selectionHaloRef.current.scale.setScalar(THREE.MathUtils.lerp(selectionHaloRef.current.scale.x, targetScale, 0.15));
      (selectionHaloRef.current.material as THREE.MeshBasicMaterial).opacity = 
        THREE.MathUtils.lerp((selectionHaloRef.current.material as THREE.MeshBasicMaterial).opacity, isSelected ? 0.4 : 0, 0.1);
    }

    if (glowRef.current) {
      glowRef.current.intensity = (1.5 + Math.sin(state.clock.elapsedTime * 2) * 0.5) * scale * (isSelected ? 5 * pulse : 1);
    }
  });

  return (
    <group position={data.position}>
      {showBurst && <SpawnBurst position={[0, 0, 0]} />}
      
      {/* AI Predictive Pathing */}
      <PredictiveSpiral position={[0, -0.4, 0]} active={isBusy && scale >= 1} />

      {/* Selection Halo / Glow Bloom */}
      <Billboard position={[0, 0.5, 0]}>
        <mesh ref={selectionHaloRef}>
          <circleGeometry args={[1.5, 32]} />
          <meshBasicMaterial 
            color="#38bdf8" 
            transparent 
            opacity={0} 
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      </Billboard>

      <mesh 
        ref={meshRef} 
        castShadow 
        onClick={(e) => {
          e.stopPropagation();
          onSelect(data.id);
        }}
      >
        <boxGeometry args={[2, 1, 2]} />
        <meshStandardMaterial 
          color={isSelected ? "#38bdf8" : "#fb923c"} 
          emissive={isSelected ? "#38bdf8" : "#fb923c"} 
        />
      </mesh>
      
      {/* Warm glow from the stall */}
      <pointLight ref={glowRef} color={isSelected ? "#38bdf8" : "#fb923c"} distance={10} intensity={2} />

      {/* Holographic Virtual Queue ID */}
      <Html position={[0, 2.5 + (1 - scale) * 2, 0]} center distanceFactor={15}>
        <div 
          className="flex flex-col items-center select-none cursor-pointer"
          onMouseEnter={() => onHover(data.id)}
          onMouseLeave={() => onHover(null)}
        >
          <AnimatePresence>
            {scale > 0.5 && (
              <motion.div 
                initial={{ opacity: 0, y: 10, scale: 0.5 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="px-2 py-1 bg-sky-500/20 border border-sky-400/50 backdrop-blur-md rounded text-sky-400 font-mono text-sm shadow-[0_0_15px_rgba(56,189,248,0.5)] group hover:bg-sky-400 hover:text-slate-950 transition-all pointer-events-auto"
              >
                {data.queueId}
              </motion.div>
            )}
          </AnimatePresence>
          <div 
            className="mt-1 h-8 w-px bg-gradient-to-b from-sky-400/50 to-transparent transition-opacity duration-500" 
            style={{ opacity: scale }} 
          />
          <div 
            className="text-[10px] text-sky-300 font-mono opacity-80 bg-black/40 px-1 rounded transition-opacity duration-500"
            style={{ opacity: scale }}
          >
            WAIT: {Math.ceil(data.queueCount / 5)}m
          </div>
        </div>
      </Html>

      {/* Ground projection */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.49, 0]}>
        <circleGeometry args={[3 * scale, 32]} />
        <meshStandardMaterial 
          color={isBusy ? "#38bdf8" : "#fb923c"} 
          transparent 
          opacity={isBusy ? 0.2 : 0.1 * scale} 
          side={THREE.DoubleSide} 
        />
      </mesh>
    </group>
  );
}

