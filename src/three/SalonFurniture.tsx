"use client";

import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { SalonZoneId } from "@/lib/types";

export interface SalonMaterialBundle {
  marbleMat: THREE.MeshStandardMaterial;
  woodMat: THREE.MeshStandardMaterial;
  brassMat: THREE.MeshStandardMaterial;
  darkMetalMat: THREE.MeshStandardMaterial;
  leatherMat: THREE.MeshStandardMaterial;
  boucleMat: THREE.MeshStandardMaterial;
  mirrorMat: THREE.MeshStandardMaterial;
  flutedGlassMat: THREE.MeshPhysicalMaterial;
  haloGlowMat: THREE.MeshStandardMaterial;
  warmLedMat: THREE.MeshStandardMaterial;
  daylightLedMat: THREE.MeshStandardMaterial;
  ceramicBasinMat: THREE.MeshStandardMaterial;
}

export function KineticCeilingSculpture({
  brassMat,
  warmLedMat,
  onSelect,
}: {
  brassMat: THREE.MeshStandardMaterial;
  warmLedMat: THREE.MeshStandardMaterial;
  onSelect?: () => void;
}) {
  const groupRef = useRef<THREE.Group>(null);

  const ribbons = useMemo(() => {
    const count = 26;
    return Array.from({ length: count }, (_, i) => {
      const t = i / (count - 1);
      const z = THREE.MathUtils.lerp(-4.4, 4.6, t);
      const waveY = Math.sin(t * Math.PI * 2.5) * 0.28;
      const rotZ = Math.cos(t * Math.PI * 2.5) * 0.14;
      const width = 4.0 - Math.abs(t - 0.5) * 1.5;
      return { z, waveY, rotZ, width, idx: i };
    });
  }, []);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((child, idx) => {
      child.position.y = Math.sin(t * 0.65 + idx * 0.32) * 0.035;
    });
  });

  return (
    <group
      position={[0, 3.85, 0]}
      onClick={(e) => {
        if (!onSelect) return;
        e.stopPropagation();
        onSelect();
      }}
    >
      {/* Dark architectural suspension canopy rail */}
      <mesh position={[0, 0.42, 0]} castShadow>
        <boxGeometry args={[1.4, 0.08, 9.6]} />
        <meshStandardMaterial color="#11100f" roughness={0.5} metalness={0.6} />
      </mesh>
      <group ref={groupRef}>
        {ribbons.map((r) => (
          <group key={r.idx} position={[0, r.waveY, r.z]} rotation={[0, 0, r.rotZ]}>
            <mesh material={brassMat} castShadow>
              <boxGeometry args={[r.width, 0.035, 0.14]} />
            </mesh>
            <mesh position={[0, -0.025, 0]} material={warmLedMat}>
              <boxGeometry args={[r.width * 0.88, 0.014, 0.04]} />
            </mesh>
            <mesh position={[-r.width * 0.22, 0.35, 0]} material={brassMat}>
              <cylinderGeometry args={[0.006, 0.006, 0.7, 6]} />
            </mesh>
            <mesh position={[r.width * 0.22, 0.35, 0]} material={brassMat}>
              <cylinderGeometry args={[0.006, 0.006, 0.7, 6]} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

export function TrackSpotlights({ mats }: { mats: SalonMaterialBundle }) {
  const railZ = [-6.0, -2.0, 2.0, 6.2];
  const canX = [-5.5, -2.5, 0.5, 3.5, 6.2];

  return (
    <group position={[0, 4.24, 0]}>
      {railZ.map((z) => (
        <group key={z} position={[0, 0, z]}>
          <mesh material={mats.darkMetalMat}>
            <boxGeometry args={[15.5, 0.04, 0.06]} />
          </mesh>
          {canX.map((x) => (
            <group key={x} position={[x, -0.08, 0]}>
              <mesh rotation={[0.28, 0, 0]} material={mats.darkMetalMat}>
                <cylinderGeometry args={[0.045, 0.055, 0.14, 12]} />
              </mesh>
              <mesh position={[0, -0.05, 0.02]} material={mats.brassMat}>
                <cylinderGeometry args={[0.046, 0.046, 0.02, 12]} />
              </mesh>
              <mesh position={[0, -0.065, 0.02]} material={mats.warmLedMat}>
                <circleGeometry args={[0.038, 12]} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
    </group>
  );
}

export function StylingChair({
  position = [0, 0, 0],
  rotationY = 0,
  mats,
}: {
  position?: [number, number, number];
  rotationY?: number;
  mats: SalonMaterialBundle;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Brushed brass weighted base plate */}
      <mesh position={[0, 0.025, 0]} material={mats.brassMat} castShadow receiveShadow>
        <cylinderGeometry args={[0.31, 0.34, 0.05, 32]} />
      </mesh>
      {/* Hydraulic cylinder column */}
      <mesh position={[0, 0.25, 0]} material={mats.brassMat} castShadow>
        <cylinderGeometry args={[0.045, 0.055, 0.44, 16]} />
      </mesh>
      {/* Footrest T-bar */}
      <mesh position={[0, 0.22, 0.34]} material={mats.brassMat} castShadow>
        <boxGeometry args={[0.36, 0.028, 0.08]} />
      </mesh>
      <mesh position={[0, 0.24, 0.2]} rotation={[0.45, 0, 0]} material={mats.brassMat}>
        <boxGeometry args={[0.03, 0.03, 0.34]} />
      </mesh>
      {/* Sculpted soft-edge leather seat cushion */}
      <RoundedBox
        args={[0.56, 0.13, 0.52]}
        radius={0.045}
        smoothness={4}
        position={[0, 0.51, 0.02]}
        material={mats.leatherMat}
        castShadow
        receiveShadow
      />
      {/* Curved ergonomic backrest */}
      <RoundedBox
        args={[0.54, 0.48, 0.11]}
        radius={0.045}
        smoothness={4}
        position={[0, 0.78, -0.22]}
        rotation={[-0.14, 0, 0]}
        material={mats.leatherMat}
        castShadow
      />
      {/* Brass spine accent on backrest */}
      <mesh position={[0, 0.78, -0.278]} rotation={[-0.14, 0, 0]} material={mats.brassMat}>
        <boxGeometry args={[0.08, 0.36, 0.015]} />
      </mesh>
      {/* Left & Right upholstered armrests on brass brackets */}
      <RoundedBox
        args={[0.075, 0.075, 0.46]}
        radius={0.025}
        smoothness={3}
        position={[-0.31, 0.68, -0.02]}
        material={mats.leatherMat}
        castShadow
      />
      <RoundedBox
        args={[0.075, 0.075, 0.46]}
        radius={0.025}
        smoothness={3}
        position={[0.31, 0.68, -0.02]}
        material={mats.leatherMat}
        castShadow
      />
      <mesh position={[-0.31, 0.57, -0.14]} material={mats.brassMat}>
        <cylinderGeometry args={[0.015, 0.015, 0.2, 8]} />
      </mesh>
      <mesh position={[0.31, 0.57, -0.14]} material={mats.brassMat}>
        <cylinderGeometry args={[0.015, 0.015, 0.2, 8]} />
      </mesh>
    </group>
  );
}

function StylistTrolley({
  position,
  mats,
}: {
  position: [number, number, number];
  mats: SalonMaterialBundle;
}) {
  return (
    <group position={position}>
      {/* Base & vertical brass frame */}
      <mesh position={[0, 0.04, 0]} material={mats.darkMetalMat} castShadow>
        <boxGeometry args={[0.36, 0.04, 0.38]} />
      </mesh>
      <mesh position={[-0.16, 0.45, -0.16]} material={mats.brassMat}>
        <cylinderGeometry args={[0.012, 0.012, 0.82, 8]} />
      </mesh>
      <mesh position={[0.16, 0.45, -0.16]} material={mats.brassMat}>
        <cylinderGeometry args={[0.012, 0.012, 0.82, 8]} />
      </mesh>
      {/* 3 matte-black pullout drawers */}
      {[0.24, 0.46, 0.68].map((y) => (
        <group key={y} position={[0, y, 0]}>
          <RoundedBox
            args={[0.34, 0.14, 0.36]}
            radius={0.015}
            position={[0, 0, 0]}
            material={mats.darkMetalMat}
            castShadow
          />
          <mesh position={[0, 0, 0.185]} material={mats.brassMat}>
            <boxGeometry args={[0.14, 0.015, 0.012]} />
          </mesh>
        </group>
      ))}
      {/* Top magnetic tray + brushes */}
      <mesh position={[0, 0.84, 0]} material={mats.brassMat}>
        <boxGeometry args={[0.36, 0.025, 0.38]} />
      </mesh>
      <mesh position={[-0.08, 0.9, 0]} material={mats.ceramicBasinMat}>
        <cylinderGeometry args={[0.06, 0.045, 0.07, 14]} />
      </mesh>
    </group>
  );
}

export function HaloStylingStation({
  position,
  rotationY = 0,
  doubleSided = false,
  mats,
  onSelect,
}: {
  position: [number, number, number];
  rotationY?: number;
  doubleSided?: boolean;
  mats: SalonMaterialBundle;
  onSelect?: () => void;
}) {
  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      onClick={(e) => {
        if (!onSelect) return;
        e.stopPropagation();
        onSelect();
      }}
    >
      {/* Central monolith slab */}
      <mesh position={[0, 1.38, 0]} material={mats.marbleMat} castShadow receiveShadow>
        <boxGeometry args={[1.18, 2.76, 0.14]} />
      </mesh>
      {/* Brushed brass perimeter framing */}
      <mesh position={[-0.6, 1.38, 0]} material={mats.brassMat}>
        <boxGeometry args={[0.03, 2.78, 0.16]} />
      </mesh>
      <mesh position={[0.6, 1.38, 0]} material={mats.brassMat}>
        <boxGeometry args={[0.03, 2.78, 0.16]} />
      </mesh>

      <StationFace side={1} mats={mats} />
      {doubleSided && <StationFace side={-1} mats={mats} />}
      <StylistTrolley position={[0.88, 0, 0.55]} mats={mats} />
    </group>
  );
}

function StationFace({
  side,
  mats,
}: {
  side: 1 | -1;
  mats: SalonMaterialBundle;
}) {
  const zOffset = side * 0.08;
  const chairZ = side * 0.94;
  const rotY = side === 1 ? 0 : Math.PI;

  return (
    <group>
      {/* Backlit glowing halo frame */}
      <mesh position={[0, 1.56, zOffset]} material={mats.haloGlowMat}>
        <boxGeometry args={[0.96, 1.58, 0.025]} />
      </mesh>
      {/* Crisp studio mirror glass */}
      <mesh position={[0, 1.56, zOffset + side * 0.018]} material={mats.mirrorMat}>
        <boxGeometry args={[0.88, 1.5, 0.015]} />
      </mesh>
      {/* Arched glowing halo + studio mirror top cap + brushed brass rim (symmetrical in XY plane) */}
      <group position={[0, 2.31, zOffset]} rotation={[0, side === 1 ? 0 : Math.PI, 0]}>
        <mesh position={[0, 0, 0.002]} material={mats.haloGlowMat}>
          <circleGeometry args={[0.48, 32, 0, Math.PI]} />
        </mesh>
        <mesh position={[0, 0, 0.018]} material={mats.mirrorMat}>
          <circleGeometry args={[0.44, 32, 0, Math.PI]} />
        </mesh>
        <mesh position={[0, 0, 0.012]} material={mats.brassMat}>
          <torusGeometry args={[0.48, 0.018, 12, 32, Math.PI]} />
        </mesh>
      </group>
      {/* Floating marble styling console shelf */}
      <RoundedBox
        args={[1.05, 0.075, 0.34]}
        radius={0.018}
        position={[0, 0.78, side * 0.24]}
        material={mats.marbleMat}
        castShadow
        receiveShadow
      />
      <mesh position={[0, 0.78, side * 0.415]} material={mats.brassMat}>
        <boxGeometry args={[1.03, 0.068, 0.014]} />
      </mesh>
      {/* Sculpted hollow-ring Supersonic hairdryer prop on shelf */}
      <group position={[0.32, 0.88, side * 0.25]} rotation={[0, 0.3, 0]}>
        <mesh material={mats.darkMetalMat} castShadow>
          <cylinderGeometry args={[0.014, 0.016, 0.12, 10]} />
        </mesh>
        <mesh position={[0, 0.07, 0]} rotation={[0, Math.PI / 2, 0]} material={mats.brassMat}>
          <torusGeometry args={[0.032, 0.014, 10, 18]} />
        </mesh>
      </group>
      {/* Serum pump bottle + mirror QR corner emblem */}
      <mesh position={[-0.3, 0.87, side * 0.25]} material={mats.brassMat} castShadow>
        <cylinderGeometry args={[0.022, 0.022, 0.12, 12]} />
      </mesh>
      <mesh position={[0.32, 0.92, zOffset + side * 0.028]} material={mats.brassMat}>
        <planeGeometry args={[0.11, 0.13]} />
      </mesh>
      {/* Hydraulic styling chair */}
      <StylingChair position={[0, 0, chairZ]} rotationY={rotY} mats={mats} />
    </group>
  );
}

export function HeadSpaLounger({
  position,
  mats,
  onSelect,
}: {
  position: [number, number, number];
  mats: SalonMaterialBundle;
  onSelect?: () => void;
}) {
  const mistRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!mistRef.current) return;
    const t = clock.getElapsedTime();
    mistRef.current.children.forEach((p, idx) => {
      const phase = (t * 0.45 + idx * 0.7) % 1;
      p.position.y = 0.82 + phase * 0.34;
      const scale = 0.7 + Math.sin(phase * Math.PI) * 0.75;
      p.scale.setScalar(scale);
    });
  });

  return (
    <group
      position={position}
      onClick={(e) => {
        if (!onSelect) return;
        e.stopPropagation();
        onSelect();
      }}
    >
      {/* Walnut architectural plinth + warm toe-kick underglow */}
      <mesh position={[0, 0.025, 0.45]} material={mats.warmLedMat}>
        <boxGeometry args={[0.82, 0.04, 1.88]} />
      </mesh>
      <mesh position={[0, 0.14, 0.45]} material={mats.woodMat} castShadow receiveShadow>
        <boxGeometry args={[0.88, 0.22, 1.95]} />
      </mesh>
      {/* Zero-gravity reclined contoured mattress */}
      <RoundedBox
        args={[0.76, 0.18, 1.65]}
        radius={0.055}
        smoothness={4}
        position={[0, 0.46, 0.5]}
        rotation={[0.06, 0, 0]}
        material={mats.leatherMat}
        castShadow
      />
      <RoundedBox
        args={[0.74, 0.16, 0.48]}
        radius={0.05}
        smoothness={4}
        position={[0, 0.56, 1.16]}
        rotation={[-0.18, 0, 0]}
        material={mats.leatherMat}
        castShadow
      />
      {/* Sculpted matte-black ceramic wash basin + tranquil water surface */}
      <mesh position={[0, 0.62, -0.58]} material={mats.ceramicBasinMat} castShadow>
        <cylinderGeometry args={[0.38, 0.28, 0.36, 28]} />
      </mesh>
      <mesh position={[0, 0.77, -0.58]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.34, 24]} />
        <meshStandardMaterial color="#1f3b44" roughness={0.08} metalness={0.7} />
      </mesh>
      <mesh position={[0, 0.4, -0.58]} material={mats.marbleMat} castShadow>
        <cylinderGeometry args={[0.22, 0.26, 0.8, 20]} />
      </mesh>
      {/* Glowing Japanese Brass Waterfall Halo Arch over headrest */}
      <mesh
        position={[0, 0.94, -0.52]}
        rotation={[0.25, 0, 0]}
        material={mats.brassMat}
        castShadow
      >
        <torusGeometry args={[0.34, 0.022, 12, 32, Math.PI]} />
      </mesh>
      <mesh position={[0, 0.94, -0.52]} rotation={[0.25, 0, 0]} material={mats.warmLedMat}>
        <torusGeometry args={[0.315, 0.008, 8, 28, Math.PI]} />
      </mesh>
      {/* Soft floating micro-mist vapour spheres */}
      <group ref={mistRef} position={[0, 0, -0.55]}>
        {[-0.14, -0.04, 0.06, 0.15].map((x, i) => (
          <mesh key={i} position={[x, 0.85, (i % 2) * 0.08 - 0.04]}>
            <sphereGeometry args={[0.06, 10, 10]} />
            <meshStandardMaterial
              color="#fff6ea"
              transparent
              opacity={0.22}
              roughness={1}
              depthWrite={false}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function ReceptionDeskAndSign({
  mats,
  brandSignTexture,
  reviewPlaqueTexture,
  onClickReviewPedestal,
  onSelectReception,
}: {
  mats: SalonMaterialBundle;
  brandSignTexture: THREE.Texture | null;
  reviewPlaqueTexture: THREE.Texture | null;
  onClickReviewPedestal: () => void;
  onSelectReception?: () => void;
}) {
  const pulseRingRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!pulseRingRef.current) return;
    const s = 1 + Math.sin(clock.getElapsedTime() * 2.4) * 0.08;
    pulseRingRef.current.scale.set(s, s, 1);
  });

  return (
    <group>
      {/* Reception Monolith Counter at [-3.2, 0, 6.2] */}
      <group
        position={[-3.2, 0, 6.2]}
        onClick={(e) => {
          if (!onSelectReception) return;
          e.stopPropagation();
          onSelectReception();
        }}
      >
        <mesh position={[0, 0.04, 0]} material={mats.warmLedMat}>
          <boxGeometry args={[3.25, 0.08, 0.78]} />
        </mesh>
        <RoundedBox
          args={[3.45, 0.98, 0.9]}
          radius={0.035}
          position={[0, 0.56, 0]}
          material={mats.marbleMat}
          castShadow
          receiveShadow
        />
        <mesh position={[0, 0.82, 0.456]} material={mats.brassMat}>
          <boxGeometry args={[3.44, 0.03, 0.015]} />
        </mesh>
        <mesh position={[0, 0.25, 0.456]} material={mats.brassMat}>
          <boxGeometry args={[3.44, 0.025, 0.015]} />
        </mesh>
        <RoundedBox
          args={[3.56, 0.065, 1.02]}
          radius={0.02}
          position={[0, 1.07, 0.04]}
          material={mats.marbleMat}
          castShadow
        />

        {/* Sculptural ceramic vase + floral stems */}
        <mesh position={[-1.2, 1.24, 0.05]} material={mats.ceramicBasinMat} castShadow>
          <cylinderGeometry args={[0.09, 0.14, 0.28, 18]} />
        </mesh>
        <mesh position={[-1.2, 1.48, 0.05]} material={mats.brassMat}>
          <sphereGeometry args={[0.16, 14, 14]} />
        </mesh>

        {/* Espresso hospitality tray & champagne flutes */}
        <mesh position={[-0.25, 1.12, -0.05]} material={mats.brassMat}>
          <boxGeometry args={[0.56, 0.02, 0.36]} />
        </mesh>
        <mesh position={[-0.38, 1.21, -0.05]} material={mats.darkMetalMat} castShadow>
          <boxGeometry args={[0.2, 0.16, 0.22]} />
        </mesh>
        {[-0.08, 0.02].map((fx) => (
          <group key={fx} position={[fx, 1.13, -0.02]}>
            <mesh position={[0, 0.04, 0]} material={mats.brassMat}>
              <cylinderGeometry args={[0.006, 0.025, 0.08, 10]} />
            </mesh>
            <mesh position={[0, 0.11, 0]} material={mats.flutedGlassMat}>
              <cylinderGeometry args={[0.026, 0.016, 0.09, 12]} />
            </mesh>
          </group>
        ))}

        {/* Interactive 3D Google Review QR/NFC Brass Pedestal */}
        <group
          position={[1.05, 1.1, 0.12]}
          rotation={[0, -0.18, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onClickReviewPedestal();
          }}
        >
          {/* Glowing base ring */}
          <mesh
            ref={pulseRingRef}
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, 0.005, 0]}
            material={mats.warmLedMat}
          >
            <ringGeometry args={[0.21, 0.24, 28]} />
          </mesh>
          <mesh position={[0, 0.025, 0]} material={mats.brassMat} castShadow>
            <boxGeometry args={[0.38, 0.05, 0.22]} />
          </mesh>
          <group position={[0, 0.24, -0.01]} rotation={[-0.22, 0, 0]}>
            <mesh material={mats.brassMat} castShadow>
              <boxGeometry args={[0.34, 0.42, 0.03]} />
            </mesh>
            <mesh position={[0, 0, 0.018]}>
              <planeGeometry args={[0.3, 0.38]} />
              {reviewPlaqueTexture ? (
                <meshStandardMaterial
                  map={reviewPlaqueTexture}
                  emissive="#f5deb2"
                  emissiveMap={reviewPlaqueTexture}
                  emissiveIntensity={0.48}
                  roughness={0.22}
                />
              ) : (
                <meshStandardMaterial color="#d4af6e" emissive="#d4af6e" emissiveIntensity={0.3} />
              )}
            </mesh>
          </group>
        </group>
      </group>

      {/* Freestanding Architectural Feature Wall with Illuminated TONI&GUY Blade Signage */}
      <group position={[-3.3, 0, 4.45]}>
        <mesh position={[0, 1.75, 0]} material={mats.woodMat} castShadow receiveShadow>
          <boxGeometry args={[4.1, 3.5, 0.22]} />
        </mesh>
        <mesh position={[0, 2.22, 0.12]} material={mats.brassMat}>
          <boxGeometry args={[3.54, 0.98, 0.03]} />
        </mesh>
        <mesh position={[0, 2.22, 0.145]}>
          <planeGeometry args={[3.4, 0.85]} />
          {brandSignTexture ? (
            <meshStandardMaterial
              map={brandSignTexture}
              emissive="#ffe2aa"
              emissiveMap={brandSignTexture}
              emissiveIntensity={0.8}
              roughness={0.25}
            />
          ) : (
            <meshStandardMaterial color="#14110e" />
          )}
        </mesh>
      </group>
    </group>
  );
}

export function ColorAlchemyLab({
  mats,
  onSelect,
}: {
  mats: SalonMaterialBundle;
  onSelect?: () => void;
}) {
  const tubeColors = useMemo(
    () => [
      "#d4af6e",
      "#b87333",
      "#8c4a2f",
      "#c9a0dc",
      "#e8c39e",
      "#9f5d42",
      "#d49b6a",
      "#6e473b",
      "#e6d2b5",
      "#a86f4c",
    ],
    []
  );

  return (
    <group
      onClick={(e) => {
        if (!onSelect) return;
        e.stopPropagation();
        onSelect();
      }}
    >
      {/* Backlit Apothecary Pigment Wall along right wall */}
      <group position={[8.35, 0, -0.4]}>
        <mesh position={[0, 1.75, 0]} material={mats.darkMetalMat} castShadow receiveShadow>
          <boxGeometry args={[0.55, 3.5, 4.4]} />
        </mesh>
        <mesh position={[-0.25, 1.85, 0]} material={mats.warmLedMat}>
          <boxGeometry args={[0.04, 2.6, 3.8]} />
        </mesh>
        {[0.9, 1.35, 1.8, 2.25, 2.7].map((y, rowIdx) => (
          <group key={y} position={[-0.36, y, 0]}>
            <mesh material={mats.brassMat} castShadow>
              <boxGeometry args={[0.28, 0.03, 3.8]} />
            </mesh>
            {Array.from({ length: 14 }, (_, colIdx) => {
              const z = -1.65 + colIdx * 0.25;
              const col = tubeColors[(rowIdx * 3 + colIdx) % tubeColors.length];
              return (
                <mesh key={colIdx} position={[0, 0.14, z]} castShadow>
                  <cylinderGeometry args={[0.035, 0.035, 0.24, 10]} />
                  <meshStandardMaterial color={col} roughness={0.22} metalness={0.65} />
                </mesh>
              );
            })}
          </group>
        ))}
      </group>

      {/* Marble Color Mixing Island at [5.4, 0, -0.4] */}
      <group position={[5.4, 0, -0.4]}>
        <mesh position={[0, 0.03, 0]} material={mats.warmLedMat}>
          <boxGeometry args={[1.08, 0.06, 3.02]} />
        </mesh>
        <RoundedBox
          args={[1.15, 0.94, 3.1]}
          radius={0.03}
          position={[0, 0.49, 0]}
          material={mats.marbleMat}
          castShadow
          receiveShadow
        />
        <RoundedBox
          args={[1.26, 0.065, 3.24]}
          radius={0.02}
          position={[0, 0.98, 0]}
          material={mats.marbleMat}
          castShadow
        />
        <mesh position={[-0.635, 0.98, 0]} material={mats.brassMat}>
          <boxGeometry args={[0.015, 0.06, 3.2]} />
        </mesh>
        {[-0.8, 0, 0.8].map((z, idx) => (
          <group key={z} position={[0, 1.02, z]}>
            <mesh material={mats.darkMetalMat} castShadow>
              <cylinderGeometry args={[0.14, 0.1, 0.08, 16]} />
            </mesh>
            <mesh position={[0.25, 0.01, 0]} material={mats.brassMat}>
              <boxGeometry args={[0.18, 0.02, 0.18]} />
            </mesh>
            {idx === 1 && (
              <mesh position={[-0.25, 0.14, 0]} material={mats.brassMat} castShadow>
                <cylinderGeometry args={[0.025, 0.025, 0.28, 10]} />
              </mesh>
            )}
          </group>
        ))}
        {/* 5500K CRI-98 Overhead Linear Color Calibration Canopy */}
        <group position={[0, 3.1, 0]}>
          <mesh material={mats.darkMetalMat} castShadow>
            <boxGeometry args={[0.55, 0.12, 3.3]} />
          </mesh>
          <mesh position={[0, -0.07, 0]} material={mats.daylightLedMat}>
            <boxGeometry args={[0.42, 0.02, 3.1]} />
          </mesh>
          <mesh position={[0, 0.65, -1.2]} material={mats.brassMat}>
            <cylinderGeometry args={[0.012, 0.012, 1.3, 8]} />
          </mesh>
          <mesh position={[0, 0.65, 1.2]} material={mats.brassMat}>
            <cylinderGeometry args={[0.012, 0.012, 1.3, 8]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export function VipSuiteAndVitrines({
  mats,
  onSelect,
}: {
  mats: SalonMaterialBundle;
  onSelect?: () => void;
}) {
  return (
    <group
      onClick={(e) => {
        if (!onSelect) return;
        e.stopPropagation();
        onSelect();
      }}
    >
      {/* Fluted Glass Privacy Partition dividing VIP Suite */}
      <group position={[1.3, 0, -6.8]}>
        {[-1.8, 1.8].map((z) => (
          <group key={z} position={[0, 1.75, z]}>
            <mesh material={mats.flutedGlassMat}>
              <boxGeometry args={[0.06, 3.5, 1.8]} />
            </mesh>
            <mesh position={[0, 0, -0.9]} material={mats.brassMat}>
              <boxGeometry args={[0.09, 3.5, 0.05]} />
            </mesh>
            <mesh position={[0, 0, 0.9]} material={mats.brassMat}>
              <boxGeometry args={[0.09, 3.5, 0.05]} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 3.4, 0]} material={mats.brassMat}>
          <boxGeometry args={[0.12, 0.18, 5.6]} />
        </mesh>
      </group>

      {/* Front Fluted Glass Wing */}
      <group position={[5.0, 0, -4.1]}>
        <mesh position={[-1.4, 1.75, 0]} material={mats.flutedGlassMat}>
          <boxGeometry args={[2.6, 3.5, 0.06]} />
        </mesh>
        <mesh position={[-2.7, 1.75, 0]} material={mats.brassMat}>
          <boxGeometry args={[0.06, 3.5, 0.09]} />
        </mesh>
        <mesh position={[-0.1, 1.75, 0]} material={mats.brassMat}>
          <boxGeometry args={[0.06, 3.5, 0.09]} />
        </mesh>
      </group>

      {/* VIP Bridal Vanity & Private Throne at [5.6, 0, -8.8] */}
      <group position={[5.6, 0, -8.8]}>
        <mesh position={[0, 1.65, -0.35]} rotation={[Math.PI / 2, 0, 0]} material={mats.haloGlowMat}>
          <cylinderGeometry args={[1.05, 1.05, 0.04, 36]} />
        </mesh>
        <mesh position={[0, 1.65, -0.32]} rotation={[Math.PI / 2, 0, 0]} material={mats.mirrorMat}>
          <cylinderGeometry args={[0.96, 0.96, 0.03, 36]} />
        </mesh>
        <RoundedBox
          args={[2.2, 0.08, 0.52]}
          radius={0.02}
          position={[0, 0.78, -0.15]}
          material={mats.marbleMat}
          castShadow
        />
        <StylingChair position={[0, 0, 0.85]} rotationY={Math.PI} mats={mats} />
      </group>

      {/* VIP Boucle Lounge Sofa & Marble Plinth */}
      <group position={[6.9, 0, -6.4]} rotation={[0, -Math.PI / 2, 0]}>
        <RoundedBox
          args={[2.2, 0.36, 0.88]}
          radius={0.08}
          smoothness={4}
          position={[0, 0.22, 0]}
          material={mats.boucleMat}
          castShadow
          receiveShadow
        />
        <RoundedBox
          args={[2.2, 0.45, 0.22]}
          radius={0.07}
          smoothness={4}
          position={[0, 0.56, -0.34]}
          material={mats.boucleMat}
          castShadow
        />
        <mesh position={[0, 0.24, 1.05]} material={mats.marbleMat} castShadow>
          <cylinderGeometry args={[0.45, 0.42, 0.44, 24]} />
        </mesh>
      </group>

      {/* 3 Museum Retail Vitrines showcasing Label.M products */}
      {[-5.6, -7.2, -8.8].map((z, idx) => (
        <group key={z} position={[2.8, 0, z]}>
          <mesh position={[0, 0.03, 0]} material={mats.warmLedMat}>
            <boxGeometry args={[0.56, 0.05, 0.56]} />
          </mesh>
          <mesh position={[0, 0.52, 0]} material={mats.marbleMat} castShadow receiveShadow>
            <boxGeometry args={[0.62, 0.96, 0.62]} />
          </mesh>
          <mesh position={[0, 1.02, 0]} material={mats.warmLedMat}>
            <boxGeometry args={[0.52, 0.02, 0.52]} />
          </mesh>
          <mesh position={[0, 1.38, 0]} material={mats.flutedGlassMat}>
            <boxGeometry args={[0.56, 0.7, 0.56]} />
          </mesh>
          <mesh position={[-0.1, 1.2, 0]} material={mats.brassMat} castShadow>
            <cylinderGeometry args={[0.045, 0.045, 0.28, 12]} />
          </mesh>
          <mesh position={[0.1, 1.16, 0.06]} material={mats.darkMetalMat} castShadow>
            <cylinderGeometry args={[0.055, 0.055, 0.22, 12]} />
          </mesh>
          {idx === 1 && (
            <mesh position={[0, 1.25, -0.09]} material={mats.brassMat}>
              <boxGeometry args={[0.12, 0.32, 0.08]} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

export function EditorialArtWall({
  mats,
  portraitTextures,
}: {
  mats: SalonMaterialBundle;
  portraitTextures: THREE.CanvasTexture[];
}) {
  if (portraitTextures.length === 0) return null;

  return (
    <group position={[8.84, 1.95, 5.2]} rotation={[0, -Math.PI / 2, 0]}>
      {[-2.2, 0, 2.2].map((x, i) => (
        <group key={x} position={[x, 0, 0]}>
          {/* Brass gallery frame */}
          <mesh material={mats.brassMat} castShadow>
            <boxGeometry args={[1.18, 1.62, 0.05]} />
          </mesh>
          {/* Portrait canvas */}
          <mesh position={[0, 0, 0.03]}>
            <planeGeometry args={[1.08, 1.52]} />
            <meshStandardMaterial
              map={portraitTextures[i % portraitTextures.length]}
              roughness={0.4}
              metalness={0.05}
            />
          </mesh>
          {/* Gallery picture light bar */}
          <mesh position={[0, 0.92, 0.14]} material={mats.brassMat}>
            <boxGeometry args={[0.56, 0.03, 0.04]} />
          </mesh>
          <mesh position={[0, 0.9, 0.14]} material={mats.warmLedMat}>
            <boxGeometry args={[0.48, 0.015, 0.025]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function WaitingLoungeAndTrees({
  mats,
  brandSignTexture,
  onSelectZone,
}: {
  mats: SalonMaterialBundle;
  brandSignTexture: THREE.Texture | null;
  onSelectZone?: (zoneId: SalonZoneId) => void;
}) {
  return (
    <group>
      {/* Front-Right Luxury Waiting Lounge [5.4, 0, 6.6] */}
      <group
        position={[5.4, 0, 6.6]}
        onClick={(e) => {
          if (!onSelectZone) return;
          e.stopPropagation();
          onSelectZone("reception");
        }}
      >
        <RoundedBox
          args={[2.5, 0.38, 0.92]}
          radius={0.08}
          smoothness={4}
          position={[0, 0.22, 0]}
          material={mats.boucleMat}
          castShadow
          receiveShadow
        />
        <RoundedBox
          args={[2.5, 0.48, 0.22]}
          radius={0.07}
          smoothness={4}
          position={[0, 0.58, -0.36]}
          material={mats.boucleMat}
          castShadow
        />
        <mesh position={[0, 0.2, 1.05]} material={mats.marbleMat} castShadow>
          <cylinderGeometry args={[0.52, 0.48, 0.38, 28]} />
        </mesh>
        <mesh position={[1.55, 1.15, -0.25]} material={mats.brassMat} castShadow>
          <cylinderGeometry args={[0.025, 0.035, 2.3, 12]} />
        </mesh>
        <mesh position={[1.55, 0.04, -0.25]} material={mats.marbleMat} castShadow>
          <cylinderGeometry args={[0.24, 0.24, 0.08, 18]} />
        </mesh>
        <mesh position={[1.35, 2.25, -0.25]} material={mats.warmLedMat}>
          <sphereGeometry args={[0.18, 16, 16]} />
        </mesh>
      </group>

      {/* Exterior-facing Monumental Facade Canopy Header at Z = +11.15 */}
      <group position={[0, 3.65, 11.2]}>
        <mesh material={mats.darkMetalMat} castShadow>
          <boxGeometry args={[4.4, 0.95, 0.24]} />
        </mesh>
        <mesh position={[0, 0, 0.13]}>
          <planeGeometry args={[3.9, 0.78]} />
          {brandSignTexture ? (
            <meshStandardMaterial
              map={brandSignTexture}
              emissive="#ffe2aa"
              emissiveMap={brandSignTexture}
              emissiveIntensity={0.9}
              roughness={0.22}
            />
          ) : (
            <meshStandardMaterial color="#14110e" />
          )}
        </mesh>
      </group>

      {/* Architectural Indoor Olive / Ficus Planters framing entry */}
      {[
        [-7.5, 0, 8.8],
        [7.5, 0, 8.8],
      ].map(([x, y, z], i) => (
        <group key={i} position={[x, y, z]}>
          <mesh position={[0, 0.34, 0]} material={mats.marbleMat} castShadow>
            <cylinderGeometry args={[0.42, 0.34, 0.68, 20]} />
          </mesh>
          <mesh position={[0, 1.15, 0]} material={mats.woodMat} castShadow>
            <cylinderGeometry args={[0.05, 0.08, 1.25, 8]} />
          </mesh>
          <mesh position={[0, 1.9, 0]} castShadow>
            <dodecahedronGeometry args={[0.58, 1]} />
            <meshStandardMaterial color="#3b4d36" roughness={0.85} />
          </mesh>
          <mesh position={[0.25, 1.65, 0.18]} castShadow>
            <dodecahedronGeometry args={[0.38, 1]} />
            <meshStandardMaterial color="#4a5e42" roughness={0.85} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
