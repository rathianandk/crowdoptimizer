import { useFrame } from "@react-three/fiber";
import { useRef, useMemo } from "react";
import * as THREE from "three";
import { THEME } from "../constants";
import { StallData } from "../types";

export function AIAgents({ hoveredStallId, stalls }: { hoveredStallId: string | null; stalls: StallData[] }) {
  const count = 5;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const lineRef = useRef<THREE.LineSegments>(null);
  const tempObject = new THREE.Object3D();
  
  // Pre-calculate agent positions for line rendering
  const agentPositions = useMemo(() => {
    return Array.from({ length: count }, () => new THREE.Vector3());
  }, [count]);

  const busyStalls = stalls.filter(s => s.queueCount > 10);

  // Map stall to agent index
  const responsibleAgentIndex = hoveredStallId 
    ? parseInt(hoveredStallId.replace(/\D/g, '') || '0') % count 
    : -1;

  useFrame((state) => {
    if (!meshRef.current) return;

    for (let i = 0; i < count; i++) {
      const isResponsible = i === responsibleAgentIndex;
      const time = state.clock.elapsedTime;
      const angle = (i / count) * Math.PI * 2 + time * 0.2;
      const radius = 25 + Math.sin(time * 0.5 + i) * 5;
      
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = (isResponsible ? 15 : 10) + Math.sin(time * 2 + i) * 2;

      agentPositions[i].set(x, y, z);
      tempObject.position.copy(agentPositions[i]);
      const pulseSpeed = isResponsible ? 8 : 4;
      const pulseSize = isResponsible ? 1.0 : 0.2;
      tempObject.scale.setScalar((isResponsible ? 3.0 : 1.0) + Math.sin(time * pulseSpeed + i) * pulseSize);
      tempObject.updateMatrix();
      meshRef.current.setMatrixAt(i, tempObject.matrix);

      // Color intensity peak
      const baseColor = new THREE.Color(THEME.ai);
      if (isResponsible) {
        // Shift towards white for "overexposed" glow effect
        const intensity = 1.5 + Math.sin(time * 10) * 0.5;
        baseColor.lerp(new THREE.Color("#ffffff"), 0.5).multiplyScalar(intensity);
      }
      meshRef.current.setColorAt(i, baseColor);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;

    // Update laser beams for busy stalls or hovered stall
    if (lineRef.current) {
      const positions: number[] = [];
      const targets = hoveredStallId ? stalls.filter(s => s.id === hoveredStallId) : busyStalls.slice(0, 3);
      
      targets.forEach((stall, idx) => {
        const agentIdx = (parseInt(stall.id.replace(/\D/g, '') || '0') + idx) % count;
        const start = agentPositions[agentIdx];
        const end = new THREE.Vector3(...stall.position);
        positions.push(start.x, start.y, start.z);
        positions.push(end.x, end.y + 2, end.z);
      });

      const posAttr = lineRef.current.geometry.attributes.position as THREE.BufferAttribute;
      if (posAttr && positions.length > 0) {
        for (let i = 0; i < positions.length; i++) {
          posAttr.array[i] = positions[i];
        }
        // Fill remaining with first point's coords to effectively collapse the unused segments
        for (let i = positions.length; i < posAttr.array.length; i += 3) {
           posAttr.array[i] = positions[0];
           posAttr.array[i+1] = positions[1];
           posAttr.array[i+2] = positions[2];
        }
        posAttr.needsUpdate = true;
      }
      const mat = lineRef.current.material as THREE.LineBasicMaterial;
      mat.opacity = targets.length > 0 ? (0.2 + Math.sin(state.clock.elapsedTime * 15) * 0.1) : 0;
    }
  });

  const lineGeometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 2 * 3), 3));
    return geo;
  }, [count]);

  return (
    <group>
      <instancedMesh ref={meshRef} args={[undefined, undefined, count]} castShadow>
        <sphereGeometry args={[0.5, 32, 32]} />
        <meshStandardMaterial 
          color={THEME.ai} 
          emissive={THEME.ai} 
          emissiveIntensity={4} 
          transparent 
          opacity={0.8} 
        />
      </instancedMesh>

      <lineSegments ref={lineRef} geometry={lineGeometry}>
        <lineBasicMaterial color={THEME.ai} transparent opacity={0.3} blending={THREE.AdditiveBlending} />
      </lineSegments>
      
      {/* Scanning floor ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.1, 0]}>
        <ringGeometry args={[20, (hoveredStallId || busyStalls.length > 0) ? 22 : 20.5, 64]} />
        <meshStandardMaterial color={THEME.ai} transparent opacity={0.1} emissive={THEME.ai} />
      </mesh>
    </group>
  );
}
