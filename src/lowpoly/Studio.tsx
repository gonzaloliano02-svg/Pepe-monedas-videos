import React, { useLayoutEffect } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

// Image-based lighting for every 3D scene (owner 2026-12-27: "mejora los gráficos al máximo").
// A soft studio environment gives every PBR material real reflections and bounce light:
// car paint and phone glass catch highlights, Pepe's skin and clothes get fill light in the shadows.
// Soft shadow filtering on top. Tone mapping stays ACES (react-three-fiber's default).
export const Studio: React.FC<{ intensity?: number; exposure?: number }> = ({ intensity = 0.5, exposure = 1.05 }) => {
  const { gl, scene } = useThree();
  useLayoutEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = exposure;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const pm = new THREE.PMREMGenerator(gl);
    const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = intensity;
    return () => {
      scene.environment = null;
      env.dispose();
      pm.dispose();
    };
  }, [gl, scene, intensity, exposure]);
  return null;
};
