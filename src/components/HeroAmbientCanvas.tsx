"use client";

import { Sparkles } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";

function KineticBrassSculptureBackdrop({ lightTheme = false }: { lightTheme?: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const ribbonsRef = useRef<THREE.Group>(null);

  const ribbons = useMemo(() => {
    return Array.from({ length: 20 }, (_, i) => {
      const t = i / 19;
      return {
        idx: i,
        radius: 1.85 + Math.sin(t * Math.PI) * 1.45,
        z: (t - 0.5) * 4.4,
        rotZ: (t - 0.5) * 0.9,
      };
    });
  }, []);

  useFrame(({ clock, pointer }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        pointer.x * 0.32 + Math.sin(t * 0.24) * 0.18,
        0.045
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -pointer.y * 0.16 + 0.18,
        0.045
      );
    }
    if (ribbonsRef.current) {
      ribbonsRef.current.children.forEach((child, idx) => {
        child.rotation.z = ribbons[idx].rotZ + Math.sin(t * 0.72 + idx * 0.34) * 0.14;
        child.position.y = Math.cos(t * 0.55 + idx * 0.28) * 0.14;
      });
    }
  });

  return (
    <>
      <ambientLight color={lightTheme ? "#fff5e4" : "#ffe6c0"} intensity={lightTheme ? 1.4 : 0.75} />
      <directionalLight position={[5, 6, 4]} color="#ffd89c" intensity={lightTheme ? 3.0 : 2.4} />
      <pointLight position={[-4, -2, 3]} color="#d4af6e" intensity={4.8} distance={14} />

      <group ref={groupRef} position={[1.4, 0.1, -0.7]}>
        <group ref={ribbonsRef}>
          {ribbons.map((r) => (
            <mesh key={r.idx} position={[0, 0, r.z]} rotation={[0.45, 0.25, r.rotZ]}>
              <torusGeometry args={[r.radius, 0.02, 12, 72]} />
              <meshStandardMaterial
                color={lightTheme ? "#c4923e" : "#d8b473"}
                emissive={lightTheme ? "#8d6219" : "#63461a"}
                emissiveIntensity={lightTheme ? 0.28 : 0.35}
                metalness={0.92}
                roughness={0.2}
              />
            </mesh>
          ))}
        </group>

        <mesh rotation={[0.45, 0.2, 0]}>
          <torusGeometry args={[1.38, 0.015, 10, 64]} />
          <meshStandardMaterial
            color="#fff0d1"
            emissive="#d9a64e"
            emissiveIntensity={1.2}
          />
        </mesh>
      </group>

      <Sparkles
        count={70}
        scale={[10, 6, 6]}
        size={2.0}
        speed={0.3}
        opacity={lightTheme ? 0.65 : 0.45}
        color={lightTheme ? "#c78e2c" : "#f0c987"}
      />
    </>
  );
}

export function HeroAmbientCanvas({ lightTheme = false }: { lightTheme?: boolean }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 6.1], fov: 44 }}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      className="h-full w-full"
    >
      <Suspense fallback={null}>
        <KineticBrassSculptureBackdrop lightTheme={lightTheme} />
      </Suspense>
    </Canvas>
  );
}
