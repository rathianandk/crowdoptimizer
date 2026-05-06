import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { THEME } from "../constants";
import { Person } from "../types";

const MAX_TRAIL_PARTICLES = 4000;
const MAX_LIFETIME = 2.5; // Longer persistence

export function TransitionTrails({ people }: { people: Person[] }) {
  const pointsRef = useRef<THREE.Points>(null!);
  
  // Particle data: pos(3), opacity(1), scale(1)
  const [positions, opacities, lifetimes] = useMemo(() => {
    return [
      new Float32Array(MAX_TRAIL_PARTICLES * 3),
      new Float32Array(MAX_TRAIL_PARTICLES),
      new Float32Array(MAX_TRAIL_PARTICLES).fill(0)
    ];
  }, []);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('opacity', new THREE.BufferAttribute(opacities, 1));
    return geo;
  }, [positions, opacities]);

  const material = useMemo(() => new THREE.ShaderMaterial({
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    uniforms: {
      colorA: { value: new THREE.Color(THEME.ai) },
      colorB: { value: new THREE.Color("#fbbf24") } // Vibrant gold for reassignment
    },
    vertexShader: `
      attribute float opacity;
      varying float vOpacity;
      varying float vProgress;
      void main() {
        vOpacity = opacity;
        vProgress = opacity / 0.8; // Normalized lifecycle
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        // Scale particles: larger at head, smaller at tail
        gl_PointSize = (20.0 * vProgress / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      varying float vOpacity;
      varying float vProgress;
      uniform vec3 colorA;
      uniform vec3 colorB;
      void main() {
        float r = distance(gl_PointCoord, vec2(0.5));
        if (r > 0.5) discard;
        
        // Blend colors based on age (progress)
        vec3 finalColor = mix(colorA, colorB, vProgress);
        
        // Soft bloom-like edge
        float strength = pow(1.0 - r * 2.0, 2.0);
        gl_FragColor = vec4(finalColor, vOpacity * strength * 1.5);
      }
    `
  }), []);

  const nextIndex = useRef(0);
  const spawnTimer = useRef(0);

  useFrame((state, delta) => {
    const posAttr = pointsRef.current.geometry.attributes.position;
    const opAttr = pointsRef.current.geometry.attributes.opacity;

    // Spawn new trail particles more frequently
    spawnTimer.current += delta;
    if (spawnTimer.current > 0.03) {
      spawnTimer.current = 0;
      people.forEach(p => {
        if (p.isTransitioning) {
          const idx = nextIndex.current;
          // Initial position with slight random offset for "turbulence"
          posAttr.array[idx * 3] = p.position[0] + (Math.random() - 0.5) * 0.2;
          posAttr.array[idx * 3 + 1] = p.position[1] + (Math.random() - 0.5) * 0.2;
          posAttr.array[idx * 3 + 2] = p.position[2] + (Math.random() - 0.5) * 0.2;
          opAttr.array[idx] = 0.8;
          lifetimes[idx] = MAX_LIFETIME;
          nextIndex.current = (nextIndex.current + 1) % MAX_TRAIL_PARTICLES;
        }
      });
    }

    // Update existing particles
    for (let i = 0; i < MAX_TRAIL_PARTICLES; i++) {
      if (lifetimes[i] > 0) {
        lifetimes[i] -= delta;
        // Fade out
        opAttr.array[i] = Math.max(0, (lifetimes[i] / MAX_LIFETIME) * 0.8);
        // Subtle drift upwards
        posAttr.array[i * 3 + 1] += delta * 0.5;
      } else {
        opAttr.array[i] = 0;
      }
    }

    posAttr.needsUpdate = true;
    opAttr.needsUpdate = true;
  });

  return <points ref={pointsRef} geometry={geometry} material={material} />;
}
