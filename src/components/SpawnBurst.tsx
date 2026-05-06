import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { THEME } from "../constants";

const PARTICLE_VERTEX_SHADER = `
  attribute float size;
  attribute float opacity;
  varying float vOpacity;
  varying vec3 vColor;
  void main() {
    vOpacity = opacity;
    vColor = color;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = size * (300.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const PARTICLE_FRAGMENT_SHADER = `
  varying float vOpacity;
  varying vec3 vColor;
  void main() {
    float r = distance(gl_PointCoord, vec2(0.5));
    if (r > 0.5) discard;
    float strength = (0.5 - r) * 2.0;
    gl_FragColor = vec4(vColor, vOpacity * strength);
  }
`;

export function SpawnBurst({ position }: { position: [number, number, number] }) {
  const pointsRef = useRef<THREE.Points>(null!);
  const lightRef = useRef<THREE.PointLight>(null!);
  const [active, setActive] = useState(true);

  const count = 150;
  
  const [positions, velocities, colors, sizes, opacities, lifetimes] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    const cols = new Float32Array(count * 3);
    const szs = new Float32Array(count);
    const ops = new Float32Array(count);
    const lives = new Float32Array(count);
    
    const baseColor = new THREE.Color(THEME.ai);

    for (let i = 0; i < count; i++) {
       // All start at center
      pos[i * 3] = 0;
      pos[i * 3 + 1] = 0;
      pos[i * 3 + 2] = 0;

      // Random sphere direction with variable speed
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const speed = 5 + Math.random() * 15; // Increased speed for "trail" feel
      
      vel[i * 3] = Math.sin(phi) * Math.cos(theta) * speed;
      vel[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * speed;
      vel[i * 3 + 2] = Math.cos(phi) * speed;

      // Color variation
      const variation = 0.8 + Math.random() * 0.4;
      cols[i * 3] = baseColor.r * variation;
      cols[i * 3 + 1] = baseColor.g * variation;
      cols[i * 3 + 2] = baseColor.b * variation;

      szs[i] = 0.1 + Math.random() * 0.4;
      ops[i] = 1.0;
      lives[i] = 0.5 + Math.random() * 1.5; // Varied lifespans
    }
    return [pos, vel, cols, szs, ops, lives];
  }, [count]);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('opacity', new THREE.BufferAttribute(opacities, 1));
    return geo;
  }, [positions, colors, sizes, opacities]);

  const material = useMemo(() => new THREE.ShaderMaterial({
    uniforms: {},
    vertexShader: PARTICLE_VERTEX_SHADER,
    fragmentShader: PARTICLE_FRAGMENT_SHADER,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    vertexColors: true,
  }), []);

  const ageData = useRef({ time: 0, velocities });

  useFrame((state, delta) => {
    if (!active) return;
    ageData.current.time += delta;
    
    if (pointsRef.current) {
      const posAttr = pointsRef.current.geometry.attributes.position;
      const opAttr = pointsRef.current.geometry.attributes.opacity;
      
      let allDead = true;
      for (let i = 0; i < count; i++) {
        if (lifetimes[i] <= 0) {
          opAttr.array[i] = 0;
          continue;
        }
        
        allDead = false;
        // Move particles
        posAttr.array[i * 3] += ageData.current.velocities[i * 3] * delta;
        posAttr.array[i * 3 + 1] += ageData.current.velocities[i * 3 + 1] * delta;
        posAttr.array[i * 3 + 2] += ageData.current.velocities[i * 3 + 2] * delta;
        
        // Drag
        ageData.current.velocities[i * 3] *= 0.94;
        ageData.current.velocities[i * 3 + 1] *= 0.94;
        ageData.current.velocities[i * 3 + 2] *= 0.94;

        // Life and opacity
        lifetimes[i] -= delta;
        opAttr.array[i] = Math.max(0, lifetimes[i] / 1.5);
      }
      posAttr.needsUpdate = true;
      opAttr.needsUpdate = true;
      
      if (allDead && ageData.current.time > 2) {
        setActive(false);
      }
    }

    if (lightRef.current) {
      lightRef.current.intensity = Math.max(0, 30 - ageData.current.time * 60);
    }
  });

  if (!active) return null;

  return (
    <group position={position}>
      <pointLight ref={lightRef} color={THEME.ai} intensity={30} distance={20} />
      <FlashRing />
      <points ref={pointsRef} geometry={geometry} material={material} />
    </group>
  );
}

function FlashRing() {
  const ref = useRef<THREE.Mesh>(null!);
  
  useFrame((state, d) => {
    if (ref.current) {
      ref.current.scale.addScalar(d * 25);
      const mat = ref.current.material as THREE.MeshStandardMaterial;
      mat.opacity -= d * 4;
    }
  });

  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0, 0.5, 32]} />
      <meshStandardMaterial 
        color={THEME.ai} 
        transparent 
        opacity={1} 
        emissive={THEME.ai} 
        emissiveIntensity={15}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}
