import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { THEME } from "../constants";
import { Person, StallData } from "../types";
import { TransitionTrails } from "./TransitionTrails";

export function Crowd({ people, stalls }: { people: Person[]; stalls: StallData[] }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const lineRef = useRef<THREE.LineSegments>(null);
  const tempObject = new THREE.Object3D();

  const personColor = new THREE.Color("#ffffff");

  const aiColor = useMemo(() => new THREE.Color(THEME.ai), []);
  const fadedColor = useMemo(() => new THREE.Color(THEME.ai).multiplyScalar(0.2), []);

  useFrame((state) => {
    if (!meshRef.current) return;

    people.forEach((person, i) => {
      tempObject.position.set(person.position[0], person.position[1], person.position[2]);
      tempObject.scale.setScalar(person.isTransitioning ? 0.6 : 0.3);
      tempObject.updateMatrix();
      meshRef.current!.setMatrixAt(i, tempObject.matrix);
      
      // Update color based on transitioning state
      const color = person.isTransitioning ? aiColor : personColor;
      meshRef.current!.setColorAt(i, color);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;

    // Update lines connecting people to their stalls
    if (lineRef.current) {
      const positions = lineRef.current.geometry.attributes.position.array as Float32Array;
      const colors = lineRef.current.geometry.attributes.color.array as Float32Array;
      
      people.forEach((p, i) => {
        const stall = stalls.find(s => s.id === p.targetStallId);
        if (stall) {
          const idx = i * 6;
          // Person point
          positions[idx] = p.position[0];
          positions[idx+1] = p.position[1];
          positions[idx+2] = p.position[2];
          // Stall point
          positions[idx+3] = stall.position[0];
          positions[idx+4] = stall.position[1];
          positions[idx+5] = stall.position[2];

          // Color
          const startIdx = i * 6;
          if (p.isTransitioning) {
            // Bright transitioning line
            colors[startIdx] = aiColor.r;
            colors[startIdx+1] = aiColor.g;
            colors[startIdx+2] = aiColor.b;
            colors[startIdx+3] = aiColor.r;
            colors[startIdx+4] = aiColor.g;
            colors[startIdx+5] = aiColor.b;
          } else {
            // Faint idle line
            colors[startIdx] = fadedColor.r;
            colors[startIdx+1] = fadedColor.g;
            colors[startIdx+2] = fadedColor.b;
            colors[startIdx+3] = fadedColor.r;
            colors[startIdx+4] = fadedColor.g;
            colors[startIdx+5] = fadedColor.b;
          }
        }
      });
      lineRef.current.geometry.attributes.position.needsUpdate = true;
      lineRef.current.geometry.attributes.color.needsUpdate = true;
    }
  });

  const { lineGeometry, linePositions, lineColors } = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    const pos = new Float32Array(people.length * 6);
    const col = new Float32Array(people.length * 6);
    geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return { lineGeometry: geometry, linePositions: pos, lineColors: col };
  }, [people.length]);

  return (
    <group>
      <instancedMesh ref={meshRef} args={[undefined, undefined, people.length]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshStandardMaterial 
          color="#ffffff" 
          emissive="#ffffff" 
          emissiveIntensity={0.5}
        />
      </instancedMesh>

      <lineSegments ref={lineRef} geometry={lineGeometry}>
        <lineBasicMaterial 
          vertexColors
          transparent 
          opacity={0.6} 
          blending={THREE.AdditiveBlending} 
        />
      </lineSegments>

      <TransitionTrails people={people} />
    </group>
  );
}
