import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { THEME } from "../constants";

export function FibonacciSpiral() {
  const lineRef = useRef<THREE.Line>(null!);

  const points = useMemo(() => {
    const p = [];
    const a = 0.5;
    const b = 0.3063489; // Golden spiral factor
    for (let i = 0; i < 200; i++) {
      const angle = 0.1 * i;
      const r = a * Math.exp(b * angle);
      p.push(new THREE.Vector3(r * Math.cos(angle), 0, r * Math.sin(angle)));
    }
    return p;
  }, []);

  const geometry = useMemo(() => new THREE.BufferGeometry().setFromPoints(points), [points]);

  useFrame((state) => {
    if (lineRef.current) {
      lineRef.current.rotation.y = state.clock.elapsedTime * 0.05;
      const opacity = 0.1 + Math.sin(state.clock.elapsedTime) * 0.05;
      (lineRef.current.material as THREE.LineBasicMaterial).opacity = opacity;
    }
  });

  return (
    <primitive object={new THREE.Line(geometry, new THREE.LineBasicMaterial({ color: THEME.ai, transparent: true, opacity: 0.1 }))} ref={lineRef as any} />
  );
}
