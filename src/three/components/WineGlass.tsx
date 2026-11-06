"use client";
import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Environment, ContactShadows } from "@react-three/drei";
import * as THREE from "three";

// [radius, height] outline, drawn as one continuous closed wall:
// outer surface going up (foot -> stem -> bowl -> rim), then inner surface back down.
const OUTER: [number, number][] = [
  [0.0, 0.0],
  [0.6, 0.0],
  [0.64, 0.025],
  [0.62, 0.05],
  [0.5, 0.09],
  [0.28, 0.14],
  [0.12, 0.2],
  [0.075, 0.3],
  [0.058, 0.5],
  [0.055, 0.9],
  [0.065, 1.15],
  [0.12, 1.3],
  [0.3, 1.45],
  [0.58, 1.68],
  [0.88, 2.0],
  [1.04, 2.35],
  [1.08, 2.7],
  [1.02, 3.1],
  [0.94, 3.45],
  [0.9, 3.62],
];

const INNER: [number, number][] = [
  [0.87, 3.62],
  [0.91, 3.45],
  [0.99, 3.1],
  [1.05, 2.7],
  [1.01, 2.35],
  [0.85, 2.0],
  [0.55, 1.72],
  [0.28, 1.55],
  [0.1, 1.5],
  [0.0, 1.48],
];

function Glass() {
  const ref = useRef<THREE.Group>(null);

  const geometry = useMemo(() => {
    const pts = [...OUTER, ...INNER].map(([r, y]) => new THREE.Vector2(r, y));
    const g = new THREE.LatheGeometry(pts, 128);
    g.computeVertexNormals();
    return g;
  }, []);

  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.15;
  });

  return (
    <group ref={ref} position={[0, -1.8, 0]} scale={1}>
      <mesh geometry={geometry} castShadow>
        <meshPhysicalMaterial
          color="#ffffff"
          transmission={1}
          thickness={0.12}
          roughness={0}
          ior={1.5}
          specularIntensity={1}
          clearcoat={1}
          clearcoatRoughness={0}
          envMapIntensity={1.6}
          attenuationColor="#eef4f4"
          attenuationDistance={4}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

export default function WineGlass() {
  return (
    <Canvas camera={{ position: [0, 0.6, 6.5], fov: 35 }} shadows dpr={[1, 2]}>
      <color attach="background" args={["#e9e7e2"]} />
      <ambientLight intensity={0.4} />
      <directionalLight position={[4, 6, 3]} intensity={1.2} castShadow />
      <directionalLight position={[-5, 3, -4]} intensity={0.8} />
      <Environment preset="studio" />

      <Glass />

      {/* soft table surface so the glass reads against something */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.81, 0]} receiveShadow>
        <circleGeometry args={[6, 64]} />
        <meshStandardMaterial color="#b9b4aa" roughness={0.35} metalness={0.05} />
      </mesh>
      <ContactShadows position={[0, -1.8, 0]} opacity={0.5} scale={8} blur={2.5} far={3} />

      <OrbitControls
        enablePan={false}
        minDistance={3}
        maxDistance={12}
        maxPolarAngle={Math.PI / 2 - 0.05}
        target={[0, 0.2, 0]}
      />
    </Canvas>
  );
}
