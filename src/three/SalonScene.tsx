"use client";

import {
  Environment,
  Html,
  Lightformer,
  MeshReflectorMaterial,
  Sparkles,
} from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { Suspense, useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import {
  GOOGLE_REVIEW_URL,
  LIGHTING_MOODS,
  MATERIAL_PALETTES,
} from "@/lib/constants";
import type {
  CameraMode,
  LightingMoodId,
  MaterialPaletteId,
  SalonZoneId,
} from "@/lib/types";
import { SALON_ZONES } from "@/lib/zonesBlueprint";
import {
  createBrandSignTexture,
  createEditorialPortraitTexture,
  createFloorTexture,
  createFlutedWoodTexture,
  createGoogleReviewPlaqueTexture,
  createMarbleTextures,
} from "./proceduralTextures";
import { SalonCameraRig } from "./SalonCameraRig";
import {
  ColorAlchemyLab,
  EditorialArtWall,
  HaloStylingStation,
  HeadSpaLounger,
  KineticCeilingSculpture,
  ReceptionDeskAndSign,
  type SalonMaterialBundle,
  TrackSpotlights,
  VipSuiteAndVitrines,
  WaitingLoungeAndTrees,
} from "./SalonFurniture";

interface SalonCanvasProps {
  activeZoneId: SalonZoneId;
  onSelectZone: (zoneId: SalonZoneId) => void;
  lightingMood: LightingMoodId;
  materialPalette: MaterialPaletteId;
  cameraMode: CameraMode;
  showHotspots: boolean;
  flyNonce: number;
  onOpenReviewStudio: () => void;
}

const WALK_WAYPOINTS: Array<{ label: string; pos: [number, number, number] }> = [
  { label: "Entry", pos: [0, 0.02, 9.2] },
  { label: "Reception", pos: [-1.4, 0.02, 7.6] },
  { label: "Runway", pos: [0.6, 0.02, 1.5] },
  { label: "Color Bar", pos: [3.2, 0.02, 0.2] },
  { label: "Head Spa", pos: [-2.0, 0.02, -5.6] },
  { label: "VIP Suite", pos: [3.6, 0.02, -6.4] },
];

function SalonInteriorWorld({
  activeZoneId,
  onSelectZone,
  lightingMood,
  materialPalette,
  cameraMode,
  showHotspots,
  flyNonce,
  onOpenReviewStudio,
}: SalonCanvasProps) {
  const mood = LIGHTING_MOODS[lightingMood];
  const palette = MATERIAL_PALETTES[materialPalette];
  const { gl } = useThree();

  useEffect(() => {
    gl.toneMappingExposure = mood.exposure;
  }, [gl, mood.exposure]);

  const activeZone = useMemo(
    () => SALON_ZONES.find((z) => z.id === activeZoneId) ?? SALON_ZONES[0],
    [activeZoneId]
  );

  const [walkTarget, setWalkTarget] = useState<[number, number, number] | null>(
    null
  );
  const [brandSignTexture, setBrandSignTexture] =
    useState<THREE.CanvasTexture | null>(null);
  const [reviewPlaqueTexture, setReviewPlaqueTexture] =
    useState<THREE.CanvasTexture | null>(null);
  const [portraitTextures, setPortraitTextures] = useState<
    THREE.CanvasTexture[]
  >([]);

  useEffect(() => {
    const signTex = createBrandSignTexture();
    setBrandSignTexture(signTex);
    const portraits = [
      createEditorialPortraitTexture(0),
      createEditorialPortraitTexture(1),
      createEditorialPortraitTexture(2),
    ];
    setPortraitTextures(portraits);

    let mounted = true;
    createGoogleReviewPlaqueTexture(GOOGLE_REVIEW_URL)
      .then((tex) => {
        if (mounted) setReviewPlaqueTexture(tex);
        else tex.dispose();
      })
      .catch(() => {});

    return () => {
      mounted = false;
      signTex.dispose();
      portraits.forEach((p) => p.dispose());
    };
  }, []);

  useEffect(() => {
    return () => {
      reviewPlaqueTexture?.dispose();
    };
  }, [reviewPlaqueTexture]);

  const floorTextures = useMemo(
    () => createFloorTexture(palette.floorMode, 7),
    [palette.floorMode]
  );

  const marbleTextures = useMemo(
    () => createMarbleTextures(palette.marbleBase, palette.marbleVein, 2, 2),
    [palette.marbleBase, palette.marbleVein]
  );

  const flutedTextures = useMemo(
    () => createFlutedWoodTexture(palette.woodBase, palette.woodGrain, 5, 1),
    [palette.woodBase, palette.woodGrain]
  );

  useEffect(() => {
    return () => {
      floorTextures.map.dispose();
      floorTextures.roughnessMap.dispose();
      floorTextures.bumpMap.dispose();
      marbleTextures.map.dispose();
      marbleTextures.roughnessMap.dispose();
      flutedTextures.map.dispose();
      flutedTextures.bumpMap.dispose();
    };
  }, [floorTextures, marbleTextures, flutedTextures]);

  const mats: SalonMaterialBundle = useMemo(() => {
    return {
      marbleMat: new THREE.MeshStandardMaterial({
        map: marbleTextures.map,
        roughnessMap: marbleTextures.roughnessMap,
        roughness: 0.24,
        metalness: 0.08,
      }),
      woodMat: new THREE.MeshStandardMaterial({
        map: flutedTextures.map,
        bumpMap: flutedTextures.bumpMap,
        bumpScale: 0.04,
        roughness: 0.62,
        metalness: 0.05,
      }),
      brassMat: new THREE.MeshStandardMaterial({
        color: palette.metalColor,
        roughness: 0.24,
        metalness: 0.92,
      }),
      darkMetalMat: new THREE.MeshStandardMaterial({
        color: "#1b1918",
        roughness: 0.38,
        metalness: 0.78,
      }),
      leatherMat: new THREE.MeshStandardMaterial({
        color: palette.leatherColor,
        roughness: 0.45,
        metalness: 0.08,
      }),
      boucleMat: new THREE.MeshStandardMaterial({
        color: "#ebe3d5",
        roughness: 0.92,
        metalness: 0.02,
      }),
      mirrorMat: new THREE.MeshStandardMaterial({
        color: "#d4dce5",
        roughness: 0.04,
        metalness: 0.98,
      }),
      flutedGlassMat: new THREE.MeshPhysicalMaterial({
        color: "#e6ecee",
        roughness: 0.18,
        metalness: 0.05,
        transparent: true,
        opacity: 0.36,
        transmission: 0.45,
      }),
      haloGlowMat: new THREE.MeshStandardMaterial({
        color: "#ffeed4",
        emissive: mood.keyColor,
        emissiveIntensity: lightingMood === "midnight-editorial" ? 2.2 : 1.5,
        roughness: 0.2,
      }),
      warmLedMat: new THREE.MeshStandardMaterial({
        color: "#ffe3b3",
        emissive: "#ffbe6b",
        emissiveIntensity: 1.7,
        roughness: 0.2,
      }),
      daylightLedMat: new THREE.MeshStandardMaterial({
        color: "#ffffff",
        emissive: "#f5f8ff",
        emissiveIntensity: 2.1,
        roughness: 0.15,
      }),
      ceramicBasinMat: new THREE.MeshStandardMaterial({
        color: "#161515",
        roughness: 0.12,
        metalness: 0.15,
      }),
    };
  }, [marbleTextures, flutedTextures, palette, mood.keyColor, lightingMood]);

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [mats]);

  return (
    <>
      <color attach="background" args={[mood.bgHex]} />
      <fog attach="fog" args={[mood.fogHex, 18, 46]} />

      <Environment resolution={256}>
        <group rotation={[-Math.PI / 3, 0, 0]}>
          <Lightformer
            form="rect"
            intensity={lightingMood === "midnight-editorial" ? 1.8 : 3.2}
            color={mood.keyColor}
            position={[0, 5, -2]}
            scale={[14, 4, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.6}
            color={mood.accentColor}
            position={[-7, 3, 2]}
            scale={[10, 2, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.8}
            color="#ffffff"
            position={[7, 3, -1]}
            scale={[8, 2.5, 1]}
          />
        </group>
      </Environment>

      <ambientLight color={mood.ambientColor} intensity={mood.ambientIntensity} />
      <directionalLight
        position={[6, 9, 8]}
        color={mood.keyColor}
        intensity={mood.keyIntensity}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={1}
        shadow-camera-far={34}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
        shadow-bias={-0.0004}
      />
      <pointLight position={[-3.2, 3.1, 6.2]} color={mood.accentColor} intensity={5.5} distance={10} decay={2} />
      <pointLight position={[-2.4, 3.4, -0.5]} color={mood.keyColor} intensity={6.5} distance={12} decay={2} />
      <pointLight position={[5.4, 3.1, -0.4]} color="#ffffff" intensity={6.5} distance={10} decay={2} />
      <pointLight position={[-3.6, 2.7, -7.8]} color="#ffaa55" intensity={4.8} distance={9} decay={2} />
      <pointLight position={[5.6, 3.0, -7.4]} color={mood.keyColor} intensity={5.5} distance={10} decay={2} />

      <SalonCameraRig
        activeZone={activeZone}
        cameraMode={cameraMode}
        flyNonce={flyNonce}
        walkTarget={walkTarget}
      />

      {/* Main Seamless Terrazzo / Oak Chevron / Carrara Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[18.2, 22.4]} />
        <meshStandardMaterial
          map={floorTextures.map}
          roughnessMap={floorTextures.roughnessMap}
          bumpMap={floorTextures.bumpMap}
          bumpScale={0.015}
          roughness={0.28}
          metalness={0.12}
        />
      </mesh>

      {/* Central Polished Mirror-Reflective Catwalk Runway */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.2, 0.003, 1.5]}>
        <planeGeometry args={[1.76, 16.5]} />
        <MeshReflectorMaterial
          blur={[280, 90]}
          resolution={512}
          mixBlur={0.9}
          mixStrength={18}
          roughness={0.24}
          depthScale={0.5}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color={palette.floorMode === "carrara-stone" ? "#c9c3b8" : "#151311"}
          metalness={0.5}
          mirror={0.45}
        />
      </mesh>

      {/* Brushed Brass Runway Floor Inlays guiding guest circulation */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.7, 0.005, 1.5]} material={mats.brassMat}>
        <planeGeometry args={[0.05, 16.5]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.1, 0.005, 1.5]} material={mats.brassMat}>
        <planeGeometry args={[0.05, 16.5]} />
      </mesh>

      {/* Perimeter Walls + Warm Floor Cove Trim */}
      <mesh position={[-9.0, 2.2, 0]} material={mats.woodMat} receiveShadow>
        <boxGeometry args={[0.25, 4.4, 22.4]} />
      </mesh>
      <mesh position={[-8.86, 0.03, 0]} material={mats.warmLedMat}>
        <boxGeometry args={[0.04, 0.04, 21.8]} />
      </mesh>
      <mesh position={[9.0, 2.2, 0]} receiveShadow>
        <boxGeometry args={[0.25, 4.4, 22.4]} />
        <meshStandardMaterial color={palette.wallTint} roughness={0.7} />
      </mesh>
      <mesh position={[0, 2.2, -11.1]} material={mats.woodMat} receiveShadow>
        <boxGeometry args={[18.2, 4.4, 0.25]} />
      </mesh>

      {/* Translucent Glass Storefront Facade Portals at Z = +11.1 */}
      <mesh position={[-5.4, 2.2, 11.1]} material={mats.flutedGlassMat}>
        <boxGeometry args={[6.8, 4.4, 0.08]} />
      </mesh>
      <mesh position={[5.4, 2.2, 11.1]} material={mats.flutedGlassMat}>
        <boxGeometry args={[6.8, 4.4, 0.08]} />
      </mesh>
      <mesh position={[-2.0, 2.2, 11.1]} material={mats.brassMat}>
        <boxGeometry args={[0.12, 4.4, 0.16]} />
      </mesh>
      <mesh position={[2.0, 2.2, 11.1]} material={mats.brassMat}>
        <boxGeometry args={[0.12, 4.4, 0.16]} />
      </mesh>
      <mesh position={[0, 4.25, 11.1]} material={mats.brassMat}>
        <boxGeometry args={[18.0, 0.3, 0.2]} />
      </mesh>

      {/* Coffered Acoustic Ceiling Deck + Recessed Cove Strip + Track Spotlights */}
      <mesh position={[0, 4.42, 0]}>
        <boxGeometry args={[18.2, 0.14, 22.4]} />
        <meshStandardMaterial color="#0e0d0c" roughness={0.85} />
      </mesh>
      {[-6.5, -2.5, 1.5, 5.5].map((z) => (
        <mesh key={z} position={[0, 4.3, z]} material={mats.warmLedMat}>
          <boxGeometry args={[16.2, 0.04, 0.08]} />
        </mesh>
      ))}
      <TrackSpotlights mats={mats} />

      {/* Zone 1 Hero Attraction: Kinetic Brass Ribbon Ceiling Chandelier */}
      <KineticCeilingSculpture
        brassMat={mats.brassMat}
        warmLedMat={mats.warmLedMat}
        onSelect={() => onSelectZone("overview")}
      />

      {/* Zone 2: Reception Monolith + Google Review Pedestal + Waiting Lounge + Facade Canopy */}
      <ReceptionDeskAndSign
        mats={mats}
        brandSignTexture={brandSignTexture}
        reviewPlaqueTexture={reviewPlaqueTexture}
        onClickReviewPedestal={onOpenReviewStudio}
        onSelectReception={() => onSelectZone("reception")}
      />
      <WaitingLoungeAndTrees
        mats={mats}
        brandSignTexture={brandSignTexture}
        onSelectZone={onSelectZone}
      />
      <EditorialArtWall mats={mats} portraitTextures={portraitTextures} />

      {/* Zone 3: Main Styling Runway */}
      <HaloStylingStation
        position={[-2.4, 0, 0.6]}
        rotationY={0}
        doubleSided
        mats={mats}
        onSelect={() => onSelectZone("styling")}
      />
      <HaloStylingStation
        position={[-2.4, 0, -2.1]}
        rotationY={0}
        doubleSided
        mats={mats}
        onSelect={() => onSelectZone("styling")}
      />
      <HaloStylingStation
        position={[-8.6, 0, 2.2]}
        rotationY={Math.PI / 2}
        mats={mats}
        onSelect={() => onSelectZone("styling")}
      />
      <HaloStylingStation
        position={[-8.6, 0, 0.0]}
        rotationY={Math.PI / 2}
        mats={mats}
        onSelect={() => onSelectZone("styling")}
      />
      <HaloStylingStation
        position={[-8.6, 0, -2.2]}
        rotationY={Math.PI / 2}
        mats={mats}
        onSelect={() => onSelectZone("styling")}
      />

      {/* Zone 4: Color Alchemy Lab & Mixing Bar */}
      <ColorAlchemyLab mats={mats} onSelect={() => onSelectZone("color-lab")} />

      {/* Zone 5: Acoustic Timber Louver Screen + Japanese Head Spa Sanctuary */}
      <group position={[-4.5, 0, -5.1]}>
        {[-3.6, -2.8, -2.0, -1.2, 1.4, 2.2, 3.0].map((x) => (
          <mesh key={x} position={[x, 2.2, 0]} material={mats.woodMat} castShadow>
            <boxGeometry args={[0.14, 4.4, 0.28]} />
          </mesh>
        ))}
      </group>
      <mesh position={[-4.2, 3.7, -8.1]} material={mats.woodMat}>
        <boxGeometry args={[7.8, 0.18, 4.8]} />
      </mesh>
      <HeadSpaLounger
        position={[-6.2, 0, -8.3]}
        mats={mats}
        onSelect={() => onSelectZone("head-spa")}
      />
      <HeadSpaLounger
        position={[-3.6, 0, -8.3]}
        mats={mats}
        onSelect={() => onSelectZone("head-spa")}
      />
      <HeadSpaLounger
        position={[-1.0, 0, -8.3]}
        mats={mats}
        onSelect={() => onSelectZone("head-spa")}
      />

      {/* Zone 6: VIP Private Bridal Suite + Label.M Retail Vitrines */}
      <VipSuiteAndVitrines mats={mats} onSelect={() => onSelectZone("vip-suite")} />

      {/* Ambient Atmospheric Gold Sparkles */}
      <Sparkles
        count={52}
        scale={[15, 3.6, 18]}
        position={[0, 2.1, 0]}
        size={1.6}
        speed={0.22}
        opacity={0.32}
        color={mood.keyColor}
      />

      {/* Floor Walk Waypoint Discs */}
      {cameraMode === "walk" &&
        WALK_WAYPOINTS.map((wp) => (
          <group
            key={wp.label}
            position={wp.pos}
            onClick={(e) => {
              e.stopPropagation();
              setWalkTarget([wp.pos[0], 1.62, wp.pos[2]]);
            }}
          >
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.26, 0.34, 24]} />
              <meshBasicMaterial color="#d4af6e" />
            </mesh>
            <Html position={[0, 0.25, 0]} center distanceFactor={10}>
              <button
                type="button"
                onClick={() => setWalkTarget([wp.pos[0], 1.62, wp.pos[2]])}
                className="rounded-full border border-amber-300/60 bg-black/80 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-amber-200 uppercase backdrop-blur-md transition hover:bg-amber-400 hover:text-black"
              >
                Step: {wp.label}
              </button>
            </Html>
          </group>
        ))}

      {/* Interactive 3D Zone Hotspots (hide active zone's own floating pin so furniture is unobstructed) */}
      {showHotspots &&
        SALON_ZONES.filter((z) => z.id !== activeZoneId).map((zone) => {
          return (
            <Html
              key={zone.id}
              position={zone.hotspotPosition}
              center
              distanceFactor={10}
              zIndexRange={[10, 0]}
            >
              <button
                type="button"
                onClick={() => onSelectZone(zone.id)}
                className="group flex items-center gap-2 rounded-full border border-amber-300/45 bg-stone-950/80 px-2.5 py-1 text-left text-stone-100 shadow-2xl backdrop-blur-md transition-all duration-300 hover:border-amber-300 hover:bg-stone-900/95"
              >
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-amber-300" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-400" />
                </span>
                <span className="whitespace-nowrap text-[10px] font-semibold tracking-wide">
                  {zone.order}. {zone.title.split("&")[0].trim()}
                </span>
              </button>
            </Html>
          );
        })}

      <EffectComposer multisampling={0}>
        <Bloom
          luminanceThreshold={1.08}
          mipmapBlur
          intensity={lightingMood === "midnight-editorial" ? 0.55 : 0.34}
        />
      </EffectComposer>
    </>
  );
}

export function SalonCanvas(props: SalonCanvasProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: [0.35, 2.85, 9.6], fov: 50, near: 0.1, far: 90 }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: LIGHTING_MOODS[props.lightingMood].exposure,
        powerPreference: "high-performance",
      }}
      className="h-full w-full"
    >
      <Suspense fallback={null}>
        <SalonInteriorWorld {...props} />
      </Suspense>
    </Canvas>
  );
}
