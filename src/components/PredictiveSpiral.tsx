import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { THEME } from "../constants";

export function PredictiveSpiral({ position, active }: { position: [number, number, number], active: boolean }) {
  const lineRef = useRef<THREE.LineSegments>(null!);

  const points = useMemo(() => {
    const p = [];
    const a = 0.2;
    const b = 0.306;
    for (let i = 0; i < 50; i++) {
      const angle = 0.2 * i;
      const r = a * Math.exp(b * angle);
      const x = r * Math.cos(angle);
      const z = r * Math.sin(angle);
      // Create segments for dotted effect
      p.push(new THREE.Vector3(x, 0, z));
      if (i < 49) {
        const nextAngle = 0.2 * (i + 0.5);
        const nextR = a * Math.exp(b * nextAngle);
        p.push(new THREE.Vector3(nextR * Math.cos(nextAngle), 0, nextR * Math.sin(nextAngle)));
      }
    }
    return p;
  }, []);

  const geometry = useMemo(() => new THREE.BufferGeometry().setFromPoints(points), [points]);

  useFrame((state) => {
    if (lineRef.current) {
      lineRef.current.rotation.y += 0.01;
      const opacity = active ? (0.2 + Math.sin(state.clock.elapsedTime * 4) * 0.1) : 0;
      (lineRef.current.material as THREE.LineBasicMaterial).opacity = THREE.MathUtils.lerp(
        (lineRef.current.material as THREE.LineBasicMaterial).opacity,
        opacity,
        0.1
      );
    }
  });

  return (
    <group position={position}>
      <lineSegments ref={lineRef} geometry={geometry}>
        <lineBasicMaterial 
          color={THEME.ai} 
          transparent 
          opacity={0} 
          blending={THREE.AdditiveBlending}
        />
      </lineSegments>
    </group>
  );
}
