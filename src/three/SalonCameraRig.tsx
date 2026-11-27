"use client";

import { OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type { CameraMode, SalonZoneSpec } from "@/lib/types";

interface SalonCameraRigProps {
  activeZone: SalonZoneSpec;
  cameraMode: CameraMode;
  flyNonce: number;
  walkTarget: [number, number, number] | null;
}

export function SalonCameraRig({
  activeZone,
  cameraMode,
  flyNonce,
  walkTarget,
}: SalonCameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();

  const desiredPos = useRef(new THREE.Vector3(...activeZone.cameraPosition));
  const desiredTarget = useRef(new THREE.Vector3(...activeZone.cameraTarget));
  const isAnimating = useRef(true);
  const keysPressed = useRef<Record<string, boolean>>({});
  const forwardVec = useRef(new THREE.Vector3());
  const rightVec = useRef(new THREE.Vector3());

  useEffect(() => {
    if (cameraMode === "orbit") {
      desiredPos.current.set(...activeZone.cameraPosition);
      desiredTarget.current.set(...activeZone.cameraTarget);
      isAnimating.current = true;
    } else {
      // Enter human eye-height walkthrough near current zone or walk target
      const basePos = walkTarget ?? activeZone.cameraPosition;
      const clampedX = THREE.MathUtils.clamp(basePos[0], -7.8, 7.8);
      const clampedZ = THREE.MathUtils.clamp(basePos[2], -9.4, 10.2);
      desiredPos.current.set(clampedX, 1.62, clampedZ);
      const lookDir = new THREE.Vector3(...activeZone.cameraTarget)
        .sub(desiredPos.current)
        .setY(0)
        .normalize();
      if (lookDir.lengthSq() < 0.01) lookDir.set(0, 0, -1);
      desiredTarget.current.copy(desiredPos.current).addScaledVector(lookDir, 3.0);
      desiredTarget.current.y = 1.56;
      isAnimating.current = true;
    }
  }, [activeZone, cameraMode, flyNonce, walkTarget]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      keysPressed.current[e.code] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysPressed.current[e.code] = false;
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    const dt = Math.min(delta, 0.05);

    if (isAnimating.current) {
      const alpha = 1 - Math.exp(-4.5 * dt);
      camera.position.lerp(desiredPos.current, alpha);
      controls.target.lerp(desiredTarget.current, alpha);

      if (
        camera.position.distanceTo(desiredPos.current) < 0.04 &&
        controls.target.distanceTo(desiredTarget.current) < 0.04
      ) {
        isAnimating.current = false;
      }
    }

    // WASD / Arrow keyboard walk navigation (works in Walk mode and smoothly moves target+camera)
    const keys = keysPressed.current;
    const moveF =
      (keys["KeyW"] || keys["ArrowUp"] ? 1 : 0) -
      (keys["KeyS"] || keys["ArrowDown"] ? 1 : 0);
    const moveR =
      (keys["KeyD"] || keys["ArrowRight"] ? 1 : 0) -
      (keys["KeyA"] || keys["ArrowLeft"] ? 1 : 0);

    if (moveF !== 0 || moveR !== 0) {
      isAnimating.current = false;
      camera.getWorldDirection(forwardVec.current);
      forwardVec.current.y = 0;
      if (forwardVec.current.lengthSq() > 0.001) {
        forwardVec.current.normalize();
      }
      rightVec.current.crossVectors(forwardVec.current, new THREE.Vector3(0, 1, 0)).normalize();

      const speed = cameraMode === "walk" ? 3.8 : 5.2;
      const step = new THREE.Vector3()
        .addScaledVector(forwardVec.current, moveF * speed * dt)
        .addScaledVector(rightVec.current, moveR * speed * dt);

      const nextX = THREE.MathUtils.clamp(camera.position.x + step.x, -8.0, 8.0);
      const nextZ = THREE.MathUtils.clamp(camera.position.z + step.z, -9.6, 12.0);
      const actualDeltaX = nextX - camera.position.x;
      const actualDeltaZ = nextZ - camera.position.z;

      camera.position.x += actualDeltaX;
      camera.position.z += actualDeltaZ;
      controls.target.x += actualDeltaX;
      controls.target.z += actualDeltaZ;

      if (cameraMode === "walk") {
        camera.position.y = 1.62;
      }
    }

    controls.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.075}
      enablePan={cameraMode === "orbit"}
      enableZoom={cameraMode === "orbit"}
      rotateSpeed={cameraMode === "walk" ? 0.55 : 0.72}
      minDistance={cameraMode === "walk" ? 0.8 : 1.6}
      maxDistance={cameraMode === "walk" ? 4.5 : 24}
      minPolarAngle={cameraMode === "walk" ? Math.PI * 0.32 : 0.16}
      maxPolarAngle={cameraMode === "walk" ? Math.PI * 0.62 : Math.PI / 2 - 0.04}
      onStart={() => {
        isAnimating.current = false;
      }}
    />
  );
}
