import React, { useMemo } from "react";
import { useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { staticFile } from "remotion";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import * as SkeletonUtils from "three/examples/jsm/utils/SkeletonUtils.js";
import type { PersonProps } from "./LowPoly";

// Realistic Pepe (owner 2026-12-18: "cuanto más realista la figura mejor"): a MakeHuman CC0 human built by
// scripts/build_pepe3d.py into public/models/pepe.glb — skinned body with a photo skin texture, t-shirt + jeans,
// sneakers, eyes, eyebrows, eyelashes, teeth, round glasses; game_engine skeleton + eye bones; face morphs
// mouthOpen / blink / browsUp / browsDown / smile. It takes the same props as the low-poly <Person>, so the
// rest of the pipeline (Actor, shots, jumps, walks) is unchanged.

const prepare = (g: GLTF) => {
  if ((g as any).__prepared) return;
  (g as any).__prepared = true;
  g.scene.traverse((o: any) => {
    if (o.isMesh) {
      o.frustumCulled = false;
      const m = o.material as THREE.MeshStandardMaterial;
      if (/eyebrows|eyelashes/.test(o.name)) {
        m.transparent = false;
        m.depthWrite = true; // GLTFLoader turns depthWrite off for BLEND materials
        m.alphaTest = 0.4;
        m.side = THREE.DoubleSide;
        m.polygonOffset = true;
        m.polygonOffsetFactor = -4;
        m.polygonOffsetUnits = -4;
      }
      if (o.name === "eyes") m.roughness = 0.12;
      if (o.name === "body") m.roughness = 0.62;
    }
  });
};

// useLoader suspends; <ThreeCanvas> turns the suspension into a delayRender, so frames wait for the model.
const usePepe = () => {
  const g = useLoader(GLTFLoader, staticFile("models/pepe.glb")) as GLTF;
  prepare(g);
  return g;
};

// Scale so the eyes sit where the old low-poly Pepe's eyes were (~2.03 world units), keeping every shot framed.
const SCALE = 1.25;
const FOOT = 0.835; // the MakeHuman origin is at the hips: lift so the soles touch y=0

const _q = new THREE.Quaternion();
const _pq = new THREE.Quaternion();
const _ax = new THREE.Vector3();

type Rig = { root: THREE.Object3D; bones: Record<string, THREE.Bone>; rest: Record<string, THREE.Quaternion>; morphs: THREE.Mesh[] };

// Rotate a bone by `angle` about a WORLD axis (model space, Y up, model faces +Z), on top of what its parents did.
const rot = (rig: Rig, name: string, axis: [number, number, number], angle: number) => {
  const b = rig.bones[name];
  if (!b || !angle) return;
  b.parent!.updateWorldMatrix(true, false);
  b.parent!.getWorldQuaternion(_pq);
  rig.root.getWorldQuaternion(_q);
  _ax.set(...axis).applyQuaternion(_q).normalize(); // model axis -> world
  const w = new THREE.Quaternion().setFromAxisAngle(_ax, angle);
  // local' = parentWorld^-1 * w * parentWorld * local
  const inv = _pq.clone().invert();
  b.quaternion.premultiply(_pq).premultiply(w).premultiply(inv);
};

const setMorph = (rig: Rig, name: string, v: number) => {
  for (const m of rig.morphs) {
    const i = m.morphTargetDictionary?.[name];
    if (i !== undefined && m.morphTargetInfluences) m.morphTargetInfluences[i] = v;
  }
};

// ---- dancing (owner 2026-12-18: "que baile el muñequillo" during the final punchline) ----
// 120 bpm. Angles are added on top of the relaxed pose (arms down = upperarm z ∓0.74).
// style 0 "raise the roof", 1 "twist", 2 "disco point", 3 "robot". Returns a vertical lift (model units).
export const DANCE_STYLES = 4;
const applyDance = (rig: Rig, k: number, t: number, style: number): number => {
  const b = t * Math.PI * 2 * 2; // beat phase, 2 beats/s
  const s1 = Math.sin(b), s2 = Math.sin(b / 2);
  const bounce = Math.abs(Math.sin(b / 2 + Math.PI / 2));
  const r = (n: string, ax: [number, number, number], a: number) => rot(rig, n, ax, a * k);
  // shared groove: knees, hips, head nod
  r("thigh_l", [1, 0, 0], -0.12 - bounce * 0.1); r("thigh_r", [1, 0, 0], -0.12 - bounce * 0.1);
  r("calf_l", [1, 0, 0], 0.24 + bounce * 0.2); r("calf_r", [1, 0, 0], 0.24 + bounce * 0.2);
  r("head", [1, 0, 0], Math.sin(b) * 0.09);
  switch (((style % DANCE_STYLES) + DANCE_STYLES) % DANCE_STYLES) {
    case 0: { // raise the roof: both arms up, palms pumping
      const pump = 0.5 + 0.5 * s1;
      r("upperarm_r", [0, 0, 1], -2.05 - pump * 0.2); r("upperarm_l", [0, 0, 1], 2.05 + pump * 0.2);
      r("lowerarm_r", [0, 0, 1], -1.1 + pump * 0.9); r("lowerarm_l", [0, 0, 1], 1.1 - pump * 0.9);
      r("pelvis", [0, 0, 1], s2 * 0.08); r("spine_02", [0, 0, 1], -s2 * 0.12);
      break;
    }
    case 1: { // twist: torso yaw, elbows bent forward swinging opposite
      r("spine_01", [0, 1, 0], s2 * 0.3); r("spine_03", [0, 1, 0], s2 * 0.2); r("head", [0, 1, 0], -s2 * 0.3);
      r("upperarm_r", [1, 0, 0], -0.5 - s2 * 0.35); r("upperarm_l", [1, 0, 0], -0.5 + s2 * 0.35);
      r("upperarm_r", [0, 0, 1], -0.35); r("upperarm_l", [0, 0, 1], 0.35);
      r("lowerarm_r", [1, 0, 0], -1.3); r("lowerarm_l", [1, 0, 0], -1.3);
      r("pelvis", [0, 1, 0], -s2 * 0.25);
      break;
    }
    case 2: { // disco: right arm points up-out then down-across, left hand on hip, hip pops
      const up = s2 > 0 ? 1 : 0;
      const a = up ? -2.35 : 0.45;
      r("upperarm_r", [0, 0, 1], a); r("lowerarm_r", [0, 0, 1], up ? -0.15 : 0.1);
      r("upperarm_r", [1, 0, 0], up ? 0 : -0.5);
      r("upperarm_l", [0, 0, 1], 0.35); r("lowerarm_l", [0, 0, 1], -1.3);
      r("pelvis", [0, 0, 1], (up ? 1 : -1) * 0.1); r("spine_02", [0, 0, 1], (up ? -1 : 1) * 0.14);
      r("head", [0, 0, 1], (up ? -1 : 1) * 0.12);
      break;
    }
    default: { // robot: stiff angles snapping every beat
      const step = Math.floor(t * 4) % 4;
      const rUp = step % 2 === 0;
      r("upperarm_r", [0, 0, 1], -1.5); r("upperarm_l", [0, 0, 1], 1.5);
      r("lowerarm_r", [0, 0, 1], rUp ? -1.5 : 1.45); r("lowerarm_l", [0, 0, 1], rUp ? -1.45 : 1.5);
      r("spine_02", [0, 1, 0], [0.25, -0.25, 0, 0][step]);
      r("head", [0, 1, 0], [-0.35, 0.35, 0, 0][step]);
      return 0;
    }
  }
  return (style % DANCE_STYLES === 0 ? Math.max(0, s1) * 0.012 : 0) * k - (0.02 + bounce * 0.015) * k;
};

export const RealPerson: React.FC<PersonProps> = ({ blink = 0, look = [0, 0], brows = 0, mouth = 0, headYaw = 0, walk, wave = 0, dance }) => {
  const g = usePepe();
  const rig = useMemo<Rig | null>(() => {
    if (!g) return null;
    const root = SkeletonUtils.clone(g.scene);
    const bones: Record<string, THREE.Bone> = {};
    const rest: Record<string, THREE.Quaternion> = {};
    const morphs: THREE.Mesh[] = [];
    root.traverse((o: any) => {
      if (o.isBone) { bones[o.name] = o; rest[o.name] = o.quaternion.clone(); }
      if (o.isMesh && o.morphTargetDictionary) morphs.push(o);
    });
    return { root, bones, rest, morphs };
  }, [g]);
  if (!rig) return null;

  // --- pose (recomputed from rest every frame) ---
  for (const [n, q] of Object.entries(rig.rest)) rig.bones[n].quaternion.copy(q);
  rig.root.updateMatrixWorld(true);
  const sw = walk === undefined ? 0 : Math.sin(walk);
  const breathe = 0;
  // relaxed arms: from MakeHuman's A-pose down to the sides, elbows slightly bent
  rot(rig, "upperarm_l", [0, 0, 1], -0.74);
  rot(rig, "upperarm_r", [0, 0, 1], 0.74);
  rot(rig, "lowerarm_l", [1, 0, 0], -0.18);
  rot(rig, "lowerarm_r", [1, 0, 0], -0.18);
  // walking: legs and opposite arms swing
  if (walk !== undefined) {
    rot(rig, "thigh_l", [1, 0, 0], -sw * 0.45);
    rot(rig, "thigh_r", [1, 0, 0], sw * 0.45);
    rot(rig, "calf_l", [1, 0, 0], Math.max(0, sw) * 0.6);
    rot(rig, "calf_r", [1, 0, 0], Math.max(0, -sw) * 0.6);
    rot(rig, "upperarm_l", [1, 0, 0], sw * 0.35);
    rot(rig, "upperarm_r", [1, 0, 0], -sw * 0.35);
  }
  // wave / arm up (right arm)
  if (wave) {
    rot(rig, "upperarm_r", [0, 0, 1], -wave * 1.95);
    rot(rig, "lowerarm_r", [0, 0, 1], -wave * 1.0 + Math.sin(wave * 20) * 0.22 * wave);
  }
  rot(rig, "spine_03", [1, 0, 0], breathe);
  let lift = 0;
  if (dance && dance.k > 0) lift = applyDance(rig, dance.k, dance.t, dance.style);
  rot(rig, "head", [0, 1, 0], headYaw);
  rot(rig, "eye_l", [0, 1, 0], look[0] * 0.35);
  rot(rig, "eye_r", [0, 1, 0], look[0] * 0.35);
  rot(rig, "eye_l", [1, 0, 0], -look[1] * 0.25);
  rot(rig, "eye_r", [1, 0, 0], -look[1] * 0.25);

  // --- face ---
  setMorph(rig, "blink", Math.min(1, blink));
  setMorph(rig, "mouthOpen", Math.min(1, mouth * 0.9));
  setMorph(rig, "browsUp", Math.max(0, brows));
  setMorph(rig, "browsDown", Math.max(0, -brows));
  setMorph(rig, "smile", 0.3);

  return <group position={[0, (FOOT + lift) * SCALE, 0]}><primitive object={rig.root} scale={SCALE} /></group>;
};

// QA still: `npx remotion still src/index.ts PepeTest out.png --gl=swangle --props='{"blink":0,"mouth":0,"brows":0,"wave":0,"cam":"face"}'`
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Cam, Lights } from "./LowPoly";
export const PepeTest: React.FC<{ blink?: number; mouth?: number; brows?: number; wave?: number; walk?: number; cam?: "face" | "body"; look?: [number, number]; dance?: number; danceT?: number }> = ({ blink = 0, mouth = 0, brows = 0, wave = 0, walk, cam = "face", look = [0, 0], dance, danceT = 0 }) => (
  <AbsoluteFill style={{ background: "#9fc7e8" }}>
    <ThreeCanvas width={1080} height={1080}>
      {cam === "face" ? <Cam pos={[0, 2.05, 1.6]} target={[0, 2.0, 0]} fov={30} /> : <Cam pos={[0, 1.3, 6]} target={[0, 1.15, 0]} fov={30} />}
      <Lights />
      <RealPerson blink={blink} mouth={mouth} brows={brows} wave={wave} walk={walk} look={look} dance={dance === undefined ? undefined : { k: 1, t: danceT, style: dance }} />
    </ThreeCanvas>
  </AbsoluteFill>
);
