import React from "react";
import * as THREE from "three";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { RealPerson } from "./RealPerson";
import { Blocky } from "./Blocky";
import { Studio } from "./Studio";
import { Badge, Cam, Gauge, Ground, Lights, Person, Stamp, Track, Train, Trees, blinkAt, flat } from "./LowPoly";
import { FONT_DISPLAY } from "../theme";
import { emojiUrl } from "../story/emoji";
import { CafeSet, CitySet, ClassroomSet, DEFAULT_TIME, ForestSet, GymSet, INDOOR, LivingSet, MountainSet, PALETTES, ParkSet, RooftopSet, SnowSet, SupermarketSet, TimeLights, TimeOfDay } from "./Sets";
import { Hippo, Plate, Balance, BigNum, CafeTable, Chair, CoastSet, Lighthouse, MundoLights, ShadowAll, SignBoard, Tag, Tape, useMundo } from "./Mundo";

// Scene type "lp" (2026-11-23, owner: "me gusta… mucho mejor"): data-driven low-poly 3D.
// All times are in SECONDS from the scene start. Positions are [x, z] on the floor (y up),
// the camera looks at the stage around the origin. See PIPELINE.md "LOW-POLY 3D".

type V3 = [number, number, number];
export type LpCast = {
  who?: "pepe" | "novia" | "man" | "woman" | "kid" | "boss" | "granny";
  pos?: [number, number];
  to?: [number, number]; // walk here between move[0]..move[1]
  move?: [number, number];
  rot?: number; // facing, radians (0 = towards camera)
  talk?: boolean | [number, number][]; // true = while the narration speaks; or time ranges
  wave?: [number, number];
  dance?: [number, number]; // dance between these times (Pepe only)
  danceStyle?: number; // 0 raise-the-roof, 1 twist, 2 disco, 3 robot
  armUp?: number; // 0..1 right arm held forward/up (no waving), e.g. holding a coin
  look?: [number, number];
  brows?: number;
  scared?: number; // time when he jumps back scared
  squash?: number; // time when he is flattened (cartoon pancake)
  jump?: number; // time of a jump
  lie?: "left" | "right"; // lying in bed (set "bed")
  scale?: number;
  color?: string; // shirt
  // blocky motion (2026-12-29): walk along waypoints during `move`, run, fly, several jumps…
  path?: [number, number][]; // waypoints after pos, walked in order during move
  run?: boolean;
  fly?: [number, number]; // airborne between these times
  flyH?: number; // flying height (default 2.2)
  jumps?: number[]; // several jump times
  cheer?: [number, number]; // both arms up
  fall?: number; // falls on the back at this time
  spin?: number; // full turn at this time
  dancer?: boolean; // allow dance on any blocky character
};
export type LpObject = {
  kind: "train" | "car" | "box" | "coin" | "ball" | "rock" | "pizza" | "burger" | "cake" | "phone" | "money" | "bottle" | "tv" | "bag" | "tree" | "house" | "meteor" | "cube" | "moon" | "earth" | "bolt" | "balance" | "tape" | "sign" | "table" | "chair" | "lighthouse" | "hippo" | "plate" | "f1" | "calc";
  mouth?: [number, number]; // hippo: open between these times
  run?: [number, number]; // hippo: gallop between these times
  land?: number; // bounce + dust when it hits the ground at this time
  left?: string; right?: string; // balance: object kinds on the pans (mini)
  leftN?: number; rightN?: number;
  rotZ?: number;
  tilt?: [number, number, number, number]; // balance: from, to, at, end (seconds)
  len?: number; // tape length (m)
  unroll?: [number, number]; // tape unroll window
  rotY?: number;
  vanish?: number;
  from: V3;
  to?: V3;
  move?: [number, number];
  scale?: number;
  grow?: [number, number, number]; // start scale factor, at, end
  spin?: number;
  color?: string;
  appear?: number;
  count?: number; // money: number of notes in the stack (default 5)
  drop?: [number, number, number]; // free fall: [start s, slow-motion factor, real height cm]; y follows 0.5·g·t² to the floor
};
export type LpOverlay =
  | { kind: "badge"; text: string; at: number; y?: number; color?: string }
  | { kind: "gauge"; from: number; to: number; at: number; end: number; unit: string; y?: number }
  | { kind: "stamp"; text: string; at: number }
  | { kind: "counter"; text: string; at?: number }
  | { kind: "choice"; a: string; b: string; at: number; pick?: "a" | "b"; pickAt?: number; y?: number }
  | { kind: "label"; text: string; at: number; y?: number }
  | { kind: "tag"; text: string; at: number; x?: number; y?: number; color?: string; tilt?: number }
  | { kind: "num"; value: number; unit: string; at: number; x?: number; y?: number; color?: string; decimals?: number; dur?: number }
  | { kind: "drop"; at: number; slow?: number; h0: number; y?: number; from?: number }
  | { kind: "pause"; at: number; end?: number }
  | { kind: "ranks"; at: number; h0?: number; f1?: boolean }
  | { kind: "lights"; at: number; out: number; y?: number }
  | { kind: "emoji"; e: string; at: number; end?: number; x?: number; y?: number; size?: number; tilt?: number; to?: [number, number]; move?: [number, number] };
export type LpSpec = {
  set?: "coast" | "tracks" | "bed" | "room" | "street" | "field" | "desert" | "kitchen" | "beach" | "space" | "office" | "night"
    | "park" | "city" | "snow" | "forest" | "mountain" | "rooftop" | "supermarket" | "classroom" | "gym" | "living" | "cafe";
  time?: TimeOfDay; // mundo look: sky + light palette (default per set, see Sets.tsx DEFAULT_TIME)
  cam?: { from?: V3; to?: V3; look?: V3; fov?: number; shake?: [number, number, number] };
  // hard cuts inside one narration line: each shot holds from `at` (s) until the next one
  shots?: { at: number; from: V3; to?: V3; look?: V3; fov?: number; follow?: number }[]; // follow: cast index, from/look become offsets from that actor
  cast?: LpCast[];
  objects?: LpObject[];
  overlays?: LpOverlay[];
  moon?: boolean;
  blocky?: boolean; // everyone (Pepe too) as blocky animated characters
};

const LOOKS: Record<string, { skin: string; shirt: string; pants: string; glasses: boolean; hair: string | null }> = {
  pepe: { skin: "#e9b48f", shirt: "#2f7fd6", pants: "#2b2f3a", glasses: true, hair: null },
  novia: { skin: "#f0c09e", shirt: "#e05d7b", pants: "#33415c", glasses: false, hair: "#5a3420" },
  man: { skin: "#c98f68", shirt: "#3a9d5d", pants: "#3b3b46", glasses: false, hair: "#2b2018" },
  woman: { skin: "#d9a07c", shirt: "#f2a541", pants: "#2e3a59", glasses: false, hair: "#1d1410" },
  kid: { skin: "#f1c6a3", shirt: "#ff6b35", pants: "#1f6feb", glasses: false, hair: "#a0522d" },
  boss: { skin: "#e3a985", shirt: "#20242c", pants: "#20242c", glasses: false, hair: "#8a8a8a" },
  granny: { skin: "#efc3a4", shirt: "#8e6bb5", pants: "#5b4b6b", glasses: true, hair: "#e6e6e6" },
};

const ease = (f: number, a: number, b: number) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (t) => t * t * (3 - 2 * t) });
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// ---------- sets ----------
const Box: React.FC<{ p: V3; s: V3; c: string; r?: number }> = ({ p, s, c, r = 0 }) => (
  <mesh position={p} rotation={[0, r, 0]}><boxGeometry args={s} /><meshStandardMaterial color={c} {...flat} /></mesh>
);

const Buildings: React.FC = () => (
  <>
    {Array.from({ length: 16 }).map((_, i) => {
      const r = (k: number) => Math.abs(Math.sin(i * 51.3 + k * 7.1));
      const side = i % 2 ? 1 : -1;
      const h = 4 + r(1) * 10;
      const cols = ["#e8d5b7", "#c9d6df", "#f2b5a7", "#b8c6a8", "#d8c3e0"];
      return <Box key={i} p={[side * (7 + r(2) * 3), h / 2, -4 - Math.floor(i / 2) * 7]} s={[5, h, 5]} c={cols[i % 5]} />;
    })}
  </>
);

const Set: React.FC<{ set: LpSpec["set"]; moon?: boolean; night?: boolean }> = ({ set, moon = true, night }) => {
  switch (set) {
    case "park": return <ParkSet night={night} />;
    case "city": return <CitySet night={night} />;
    case "snow": return <SnowSet />;
    case "forest": return <ForestSet />;
    case "mountain": return <MountainSet />;
    case "rooftop": return <RooftopSet />;
    case "supermarket": return <SupermarketSet />;
    case "classroom": return <ClassroomSet />;
    case "gym": return <GymSet />;
    case "living": return <LivingSet />;
    case "cafe": return <CafeSet />;
    case "coast":
      return <CoastSet />;
    case "tracks":
      return (<><Ground /><Trees /><Track /></>);
    case "street":
      return (
        <>
          <Ground color="#9aa0a6" />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -40]}><planeGeometry args={[6, 200]} /><meshStandardMaterial color="#44474d" {...flat} /></mesh>
          {Array.from({ length: 20 }).map((_, i) => <Box key={i} p={[0, 0.02, 4 - i * 5]} s={[0.15, 0.01, 2]} c="#f5f5f5" />)}
          {[-1, 1].map((s) => <Box key={s} p={[s * 4, 0.1, -40]} s={[2, 0.2, 200]} c="#c7c2b8" />)}
          <Buildings />
        </>
      );
    case "desert":
      return (
        <>
          <Ground color="#e7c27d" />
          {Array.from({ length: 7 }).map((_, i) => (
            <mesh key={i} position={[-40 + i * 14, 0, -60 - (i % 3) * 20]}><coneGeometry args={[10, 6 + (i % 3) * 3, 5]} /><meshStandardMaterial color="#d9a85b" {...flat} /></mesh>
          ))}
          {[-5, 6, -9].map((x, i) => (
            <group key={i} position={[x, 0, -8 - i * 6]}>
              <Box p={[0, 1.2, 0]} s={[0.5, 2.4, 0.5]} c="#4f8a3c" />
              <Box p={[0.5, 1.5, 0]} s={[0.6, 0.35, 0.35]} c="#4f8a3c" />
            </group>
          ))}
        </>
      );
    case "beach":
      return (
        <>
          <Ground color="#f1dca7" />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -60]}><planeGeometry args={[400, 100]} /><meshStandardMaterial color="#3aa6c9" {...flat} /></mesh>
          {[-4, 5].map((x) => (
            <group key={x} position={[x, 0, -3]}>
              <Box p={[0, 2, 0]} s={[0.3, 4, 0.3]} c="#8b5a2b" />
              <mesh position={[0, 4.1, 0]}><coneGeometry args={[1.8, 0.8, 6]} /><meshStandardMaterial color="#3f8f3f" {...flat} /></mesh>
            </group>
          ))}
        </>
      );
    case "room":
    case "office":
    case "kitchen":
    case "bed": {
      const wall = set === "office" ? "#d7dde4" : set === "kitchen" ? "#f3e6c8" : "#e9d8c4";
      return (
        <>
          <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[30, 30]} /><meshStandardMaterial color={set === "kitchen" ? "#cfc6b8" : "#a8784f"} {...flat} /></mesh>
          <Box p={[0, 4, -4]} s={[30, 8, 0.2]} c={wall} />
          <Box p={[-7, 4, 0]} s={[0.2, 8, 30]} c={wall} />
          <Box p={[7, 4, 0]} s={[0.2, 8, 30]} c={wall} />
          {set === "room" && (
            <group position={[0, 0, -2.8]}>
              <Box p={[0, 0.45, 0]} s={[3.6, 0.5, 1.1]} c="#5c7aa8" />
              <Box p={[0, 1.0, -0.45]} s={[3.6, 0.9, 0.25]} c="#5c7aa8" />
              <Box p={[2.2, 1.6, 0.2]} s={[0.6, 0.06, 0.6]} c="#333" />
            </group>
          )}
          {set === "room" && <Box p={[-3.4, 2.6, -3.85]} s={[1.6, 1.1, 0.05]} c="#86c5da" />}
          {set === "office" && (
            <>
              <Box p={[0, 0.75, -1.2]} s={[3, 0.1, 1.2]} c="#8a6a4a" />
              <Box p={[0.4, 1.15, -1.4]} s={[0.9, 0.6, 0.05]} c="#222" />
            </>
          )}
          {set === "kitchen" && (
            <>
              <Box p={[0, 0.5, -3.3]} s={[12, 1, 1.2]} c="#f7f7f7" />
              <Box p={[0, 1.02, -3.3]} s={[12, 0.06, 1.25]} c="#6b6b6b" />
              <Box p={[0, 0.5, -0.6]} s={[3.4, 1, 1.2]} c="#c98b54" />
            </>
          )}
          {set === "bed" && (
            <>
              <Box p={[0, 0.9, -1.8]} s={[4.6, 2.0, 0.3]} c="#7a4a2a" />
              <Box p={[0, 0.3, 0.6]} s={[4.4, 0.6, 4.6]} c="#e8e8f0" />
              {[-1, 1].map((s) => <Box key={s} p={[s * 0.62, 0.7, -1.1]} s={[1.15, 0.35, 0.9]} c="#cfd6e6" />)}
              <Box p={[0, 0.72, 1.0]} s={[4.5, 0.3, 3.4]} c="#c9d2ea" />
              {Array.from({ length: 6 }).map((_, i) => <Box key={i} p={[0, 0.88, -0.3 + i * 0.5]} s={[4.52, 0.01, 0.05]} c={i % 2 ? "#e07a5f" : "#5b7bd5"} />)}
            </>
          )}
        </>
      );
    }
    case "space":
      return (
        <>
          {Array.from({ length: 140 }).map((_, i) => {
            const r = (k: number) => Math.sin(i * 12.9898 + k * 78.233) * 0.5 + 0.5;
            return <mesh key={i} position={[(r(1) - 0.5) * 80, (r(2) - 0.3) * 50, -20 - r(3) * 40]}><sphereGeometry args={[0.06 + r(4) * 0.1, 4, 4]} /><meshBasicMaterial color="#fff" /></mesh>;
          })}
          <mesh position={[0, -40, -20]}><icosahedronGeometry args={[40, 2]} /><meshStandardMaterial color="#9a9a9a" {...flat} /></mesh>
        </>
      );
    case "night":
      return (<><Ground color="#2e3b2c" /><Trees />{moon && <mesh position={[8, 14, -60]}><sphereGeometry args={[3, 12, 12]} /><meshBasicMaterial color="#fff6d0" /></mesh>}</>);
    default:
      return (<><Ground color="#8fc46a" /><Trees /></>);
  }
};

const SKY: Record<string, string> = {
  tracks: "linear-gradient(#8fcfff, #e7f5ff 70%)", street: "linear-gradient(#9fd6ff, #eef8ff 70%)",
  desert: "linear-gradient(#ffb86b, #ffe6b0 70%)", beach: "linear-gradient(#6cc6ff, #dff3ff 70%)",
  space: "#05060f", night: "linear-gradient(#0b1430, #24345e 80%)", field: "linear-gradient(#8fcfff, #e7f5ff 70%)",
};

// ---------- objects ----------
const Obj: React.FC<{ o: LpObject; t: number }> = ({ o, t }) => {
  if (o.appear !== undefined && t < o.appear) return null;
  const k = o.to ? ease(t, o.move?.[0] ?? 0, o.move?.[1] ?? 2) : 0;
  let p = o.to ? lerp3(o.from, o.to, k) : o.from;
  let dropRot = 0;
  if (o.drop) {
    const [d0, slow, h0] = o.drop;
    const cm = dropCm(t, d0, slow, h0);
    p = [p[0], p[1] * (cm / h0), p[2]];
    const T = Math.sqrt((2 * h0) / 981);
    const rate = (Math.max(1, Math.round((5 * T) / Math.PI)) * Math.PI) / T; // whole half-turns: lands facing the camera
    dropRot = t > d0 ? Math.min((t - d0) / slow, T) * rate : 0;
  }
  let s = o.scale ?? 1;
  if (o.grow) s *= interpolate(t, [o.grow[1], o.grow[2]], [o.grow[0], 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (o.appear !== undefined) s *= Math.min(1, (t - o.appear) * 6);
  if (o.vanish !== undefined) { if (t > o.vanish + 0.5) return null; if (t > o.vanish) s *= 1 - (t - o.vanish) / 0.5; }
  const c = o.color;
  if (o.kind === "meteor" && o.to && t > (o.move?.[1] ?? 2)) {
    // impact: an expanding fireball that fades, then nothing
    const e = t - (o.move?.[1] ?? 2);
    if (e > 1.2) return null;
    const r = (o.scale ?? 1) * (1 + e * 6);
    return (
      <group position={o.to}>
        <mesh scale={r}><icosahedronGeometry args={[0.7, 1]} /><meshBasicMaterial color="#ffd27a" transparent opacity={Math.max(0, 0.85 - e * 0.7)} /></mesh>
        <mesh scale={r * 1.5}><icosahedronGeometry args={[0.7, 1]} /><meshBasicMaterial color="#ff6a00" transparent opacity={Math.max(0, 0.4 - e * 0.33)} /></mesh>
      </group>
    );
  }
  const body = (() => {
    switch (o.kind) {
      case "train": return <Train z={0} />;
      case "car": return (<><Box p={[0, 0.55, 0]} s={[1.8, 0.7, 3.6]} c={c ?? "#e63946"} /><Box p={[0, 1.15, -0.2]} s={[1.6, 0.6, 1.9]} c={c ?? "#e63946"} /><Box p={[0, 1.15, 0.78]} s={[1.5, 0.5, 0.05]} c="#1d3557" />{[[-0.9, 1.1], [0.9, 1.1], [-0.9, -1.1], [0.9, -1.1]].map(([x, z], i) => (<mesh key={i} position={[x, 0.35, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.35, 0.35, 0.25, 8]} /><meshStandardMaterial color="#222" {...flat} /></mesh>))}</>);
      case "coin": return <mesh position={[0, 0.5, 0]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.5, 0.5, 0.1, 16]} /><meshStandardMaterial color={c ?? "#f2c230"} metalness={0.6} roughness={0.3} {...{ flatShading: true }} /></mesh>;
      case "ball": return <mesh position={[0, 0.5, 0]}><icosahedronGeometry args={[0.5, 1]} /><meshStandardMaterial color={c ?? "#ff6b35"} {...flat} /></mesh>;
      case "meteor": return <Meteor dir={o.to ? [o.to[0] - o.from[0], o.to[1] - o.from[1], o.to[2] - o.from[2]] : [-1, -1, 0]} />;
      case "rock": return <mesh position={[0, 0.6, 0]}><dodecahedronGeometry args={[0.7, 0]} /><meshStandardMaterial color={c ?? "#8d8d8d"} {...flat} /></mesh>;
      case "pizza": return (<><mesh position={[0, 0.06, 0]}><cylinderGeometry args={[0.9, 0.9, 0.1, 12]} /><meshStandardMaterial color="#f3d27a" {...flat} /></mesh>{Array.from({ length: 6 }).map((_, i) => <mesh key={i} position={[Math.cos(i) * 0.5, 0.13, Math.sin(i) * 0.5]}><cylinderGeometry args={[0.12, 0.12, 0.04, 8]} /><meshStandardMaterial color={c ?? "#c0392b"} /></mesh>)}</>);
      case "burger": return (<><mesh position={[0, 0.15, 0]}><cylinderGeometry args={[0.6, 0.55, 0.25, 10]} /><meshStandardMaterial color="#d9a05b" {...flat} /></mesh><mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.62, 0.62, 0.18, 10]} /><meshStandardMaterial color="#5b3a1e" {...flat} /></mesh><mesh position={[0, 0.48, 0]}><cylinderGeometry args={[0.66, 0.66, 0.05, 10]} /><meshStandardMaterial color="#5fbf3f" {...flat} /></mesh><mesh position={[0, 0.65, 0]}><sphereGeometry args={[0.6, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color="#e0a85f" {...flat} /></mesh></>);
      case "cake": return (<><mesh position={[0, 0.4, 0]}><cylinderGeometry args={[0.8, 0.8, 0.8, 12]} /><meshStandardMaterial color={c ?? "#f6c1d0"} {...flat} /></mesh><mesh position={[0, 0.95, 0]}><cylinderGeometry args={[0.04, 0.04, 0.3, 6]} /><meshStandardMaterial color="#fff" /></mesh></>);
      case "phone": return (<><mesh position={[0, 0.8, 0]}><boxGeometry args={[0.45, 0.9, 0.06]} /><meshStandardMaterial color={c ?? "#1b1b1f"} metalness={0.4} roughness={0.35} /></mesh><mesh position={[0, 0.8, 0.032]}><planeGeometry args={[0.4, 0.82]} /><meshStandardMaterial color="#3a86ff" emissive="#2a5cd6" emissiveIntensity={0.6} /></mesh>{[[-0.09, 0.95], [0.09, 0.95], [-0.09, 0.78], [0.09, 0.78]].map(([x, y], i) => <mesh key={i} position={[x, y, 0.034]}><planeGeometry args={[0.11, 0.11]} /><meshBasicMaterial color={["#ffd60a", "#3ddc84", "#ff4d5e", "#ffffff"][i]} /></mesh>)}<mesh position={[0, 1.2, 0.033]}><planeGeometry args={[0.12, 0.025]} /><meshBasicMaterial color="#111" /></mesh></>);
      case "f1": return (<>
        <Box p={[0, 0.35, 0]} s={[0.9, 0.3, 4.2]} c={c ?? "#e10600"} />
        <Box p={[0, 0.3, 2.35]} s={[0.4, 0.18, 0.7]} c={c ?? "#e10600"} />
        <Box p={[0, 0.18, 2.6]} s={[2.0, 0.06, 0.4]} c="#222" />
        <Box p={[0, 1.0, -1.95]} s={[1.7, 0.08, 0.5]} c={c ?? "#e10600"} />
        <Box p={[0, 0.72, -1.95]} s={[0.12, 0.55, 0.3]} c="#222" />
        <Box p={[0, 0.62, -0.1]} s={[0.55, 0.35, 1.0]} c="#1d1d1d" />
        <mesh position={[0, 0.88, 0.05]}><sphereGeometry args={[0.2, 8, 6]} /><meshStandardMaterial color="#ffd23f" {...flat} /></mesh>
        {[[-0.85, 1.45, 0.34], [0.85, 1.45, 0.34], [-0.9, -1.4, 0.4], [0.9, -1.4, 0.4]].map(([x, z, r], i) => (<mesh key={i} position={[x, r, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[r, r, 0.45, 10]} /><meshStandardMaterial color="#151515" {...flat} /></mesh>))}
      </>);
      case "money": return (<>{Array.from({ length: o.count ?? 5 }).map((_, i) => <Box key={i} p={[0, 0.06 + i * 0.12, 0]} s={[1.1, 0.1, 0.55]} c={c ?? "#4caf50"} r={i * 0.2} />)}</>);
      case "bottle": return (<><mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.22, 0.22, 1, 8]} /><meshStandardMaterial color={c ?? "#4fc3f7"} transparent opacity={0.8} {...flat} /></mesh><mesh position={[0, 1.1, 0]}><cylinderGeometry args={[0.08, 0.12, 0.25, 8]} /><meshStandardMaterial color="#1565c0" /></mesh></>);
      case "tv": return (<><Box p={[0, 1.2, 0]} s={[2, 1.2, 0.12]} c="#111" /><Box p={[0, 1.2, 0.07]} s={[1.85, 1.05, 0.01]} c={c ?? "#3a86ff"} /></>);
      case "bag": return <Box p={[0, 0.45, 0]} s={[0.8, 0.9, 0.4]} c={c ?? "#8d6e63"} />;
      case "tree": return (<><mesh position={[0, 0.8, 0]}><cylinderGeometry args={[0.2, 0.25, 1.6, 6]} /><meshStandardMaterial color="#7a5a3a" {...flat} /></mesh><mesh position={[0, 2.3, 0]}><icosahedronGeometry args={[1.2, 0]} /><meshStandardMaterial color={c ?? "#5f9c4a"} {...flat} /></mesh></>);
      case "calc": {
        // Calculator monster (2026-12-27 "En mi pueblo" series): blocky on purpose, ~3.4 m tall at scale 1.
        // color = screen colour (LCD green; red for ERROR). Eyes blink, teeth under the screen.
        const scr = c ?? "#9fe870";
        const blink = blinkAt(Math.round(t * 30), 75) > 0.5 ? 0.15 : 1;
        const btn = ["#d9dce3", "#d9dce3", "#d9dce3", "#ff8c1a"];
        return (<>
          <Box p={[0, 1.75, 0]} s={[1.9, 2.7, 0.7]} c="#2b2f3a" />
          <Box p={[0, 3.12, 0]} s={[1.9, 0.08, 0.72]} c="#1c1f27" />
          <mesh position={[0, 2.62, 0.36]}><planeGeometry args={[1.5, 0.62]} /><meshStandardMaterial color={scr} emissive={scr} emissiveIntensity={0.55} /></mesh>
          {[-0.55, -0.33, -0.11, 0.11, 0.33, 0.55].map((x, i) => (
            <mesh key={i} position={[x, 2.2, 0.38]} rotation={[0, 0, Math.PI]}><coneGeometry args={[0.1, 0.2, 4]} /><meshStandardMaterial color="#f4f4f0" {...flat} /></mesh>
          ))}
          {[0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3].map((k) => (
            <Box key={`${r}-${k}`} p={[-0.6 + k * 0.4, 1.8 - r * 0.3, 0.38]} s={[0.3, 0.2, 0.08]} c={btn[k]} />
          )))}
          {[-0.45, 0.45].map((x, i) => (
            <group key={i} position={[x, 3.42, 0.15]} scale={[1, blink, 1]}>
              <mesh><sphereGeometry args={[0.24, 16, 12]} /><meshStandardMaterial color="#ffffff" /></mesh>
              <mesh position={[0, -0.02, 0.2]}><sphereGeometry args={[0.09, 12, 8]} /><meshStandardMaterial color="#d10f2f" emissive="#d10f2f" emissiveIntensity={0.6} /></mesh>
            </group>
          ))}
          {[-1.15, 1.15].map((x, i) => <Box key={i} p={[x, 2.0, 0]} s={[0.25, 1.4, 0.25]} c="#2b2f3a" />)}
          {[-0.5, 0.5].map((x, i) => <Box key={i} p={[x, 0.2, 0]} s={[0.4, 0.4, 0.45]} c="#1c1f27" />)}
        </>);
      }
      case "house": return (<><Box p={[0, 1.2, 0]} s={[3, 2.4, 3]} c={c ?? "#f2e3c6"} /><mesh position={[0, 3.0, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[2.4, 1.4, 4]} /><meshStandardMaterial color="#b5473a" {...flat} /></mesh></>);
      case "balance": { const tl = o.tilt ?? [0, 0, 0, 0]; const mini = (k?: string, n = 1) => k ? <group scale={k === "hippo" ? 0.3 : 0.22}>{Array.from({ length: n }).map((_, j) => <group key={j} position={[(j - (n - 1) / 2) * 2.0, 0, 0]}><Obj o={{ kind: k as any, from: [0, 0, 0], rotY: Math.PI / 2 }} t={0} /></group>)}</group> : undefined; return <Balance left={mini(o.left, o.leftN)} right={mini(o.right, o.rightN)} tilt={interpolate(t, [tl[2], tl[3] || tl[2] + 0.01], [tl[0], tl[1]], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (x) => 1 - Math.pow(1 - x, 3) }) + (t > (tl[3] || 0) ? Math.sin((t - (tl[3] || 0)) * 9) * 0.04 * Math.exp(-(t - (tl[3] || 0)) * 3) : 0)} />; }
      case "tape": return <Tape len={o.len ?? 10} k={ease(t, o.unroll?.[0] ?? 0, o.unroll?.[1] ?? 1)} />;
      case "sign": return <SignBoard />;
      case "hippo": { const mo = o.mouth ? ease(t, o.mouth[0], o.mouth[0] + 0.35) * (1 - ease(t, o.mouth[1] - 0.3, o.mouth[1])) : 0; const rn = o.run && t > o.run[0] && t < o.run[1] ? t * 11 : undefined; return <Hippo mouth={mo} run={rn} />; }
      case "plate": return <Plate leaves={c} />;
      case "table": return <CafeTable />;
      case "chair": return <Chair color={c} />;
      case "lighthouse": return <Lighthouse />;
      case "bolt": return (<>{[[0, 9, 0, 0.35], [0.5, 6.5, 0, -0.45], [-0.2, 4, 0, 0.4], [0.3, 1.6, 0, -0.35]].map((q, i) => <mesh key={i} position={[q[0], q[1], q[2]]} rotation={[0, 0, q[3]]}><boxGeometry args={[0.22, 2.8, 0.22]} /><meshBasicMaterial color={(Math.floor(t * 20) % 2) ? "#fff7a8" : "#ffffff"} /></mesh>)}<pointLight position={[0, 4, 1]} intensity={40} distance={30} color="#fff7c0" /></>);
      case "moon": return (<><mesh position={[0, 1, 0]}><icosahedronGeometry args={[1, 2]} /><meshStandardMaterial color={c ?? "#d8d4c8"} emissive="#3a3830" {...flat} /></mesh>{[[0.5, 1.4, 0.75], [-0.4, 0.7, 0.85], [0.1, 0.4, 0.95], [-0.6, 1.5, 0.7]].map((q, i) => <mesh key={i} position={[q[0], q[1], q[2]]}><sphereGeometry args={[0.16 + (i % 2) * 0.08, 6, 6]} /><meshStandardMaterial color="#9e998c" {...flat} /></mesh>)}</>);
      case "earth": return (<><mesh position={[0, 1, 0]}><icosahedronGeometry args={[1, 2]} /><meshStandardMaterial color={c ?? "#2f7fd6"} {...flat} /></mesh>{[[0.4, 0.4, 0.8], [-0.5, -0.2, 0.8], [0.2, -0.5, 0.9]].map((q, i) => { const n = Math.hypot(q[0], q[1], q[2]) / 0.86; return <mesh key={i} position={[q[0] / n, 1 + q[1] / n, q[2] / n]}><icosahedronGeometry args={[0.3, 0]} /><meshStandardMaterial color="#4caf50" {...flat} /></mesh>; })}</>);
      default: return <Box p={[0, 0.5, 0]} s={[1, 1, 1]} c={c ?? "#c49a6c"} />;
    }
  })();
  const ld = o.land !== undefined && t > o.land && t < o.land + 0.45 ? Math.sin(((t - o.land) / 0.45) * Math.PI) : 0;
  return (
    <group position={p} scale={[s * (1 + ld * 0.18), s * (1 - ld * 0.25), s * (1 + ld * 0.18)]} rotation={[0, (o.rotY ?? 0) + (o.spin ?? 0) * t + dropRot, o.rotZ ?? 0]}>
      {body}
      {o.land !== undefined && t > o.land && t < o.land + 1.2 ? Array.from({ length: 10 }).map((_, j) => { const e = (t - o.land!) / 1.2; const a = j * 0.63; return <mesh key={j} position={[Math.cos(a) * (2 + e * 3), 0.4 + e * 0.6, Math.sin(a) * (2 + e * 3)]} scale={0.6 + e}><icosahedronGeometry args={[0.5, 0]} /><meshStandardMaterial color="#e9dfcf" transparent opacity={0.9 * (1 - e)} {...flat} /></mesh>; }) : null}
    </group>
  );
};

// Meteor: rock + glowing fireball + a long trail pointing back along its path, so it reads even far away.
const Meteor: React.FC<{ dir: V3 }> = ({ dir }) => {
  const f = useCurrentFrame();
  const v = new THREE.Vector3(...dir);
  if (v.lengthSq() < 1e-6) v.set(-1, -1, 0);
  v.normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().negate());
  const flick = 1 + Math.sin(f * 1.7) * 0.08;
  return (
    <group>
      <mesh><dodecahedronGeometry args={[0.7, 0]} /><meshStandardMaterial color="#5a4636" emissive="#ff5a00" emissiveIntensity={0.6} {...flat} /></mesh>
      <mesh scale={1.6 * flick}><icosahedronGeometry args={[0.7, 1]} /><meshBasicMaterial color="#ffb347" transparent opacity={0.45} /></mesh>
      <mesh scale={2.4 * flick}><icosahedronGeometry args={[0.7, 1]} /><meshBasicMaterial color="#ff6a00" transparent opacity={0.18} /></mesh>
      <group quaternion={q}>
        <mesh position={[0, 4.2, 0]}><coneGeometry args={[1.0, 8, 10, 1, true]} /><meshBasicMaterial color="#ffcf70" transparent opacity={0.55} side={THREE.DoubleSide} /></mesh>
        <mesh position={[0, 6.5, 0]}><coneGeometry args={[1.5, 13, 10, 1, true]} /><meshBasicMaterial color="#ff7a1a" transparent opacity={0.22} side={THREE.DoubleSide} /></mesh>
      </group>
    </group>
  );
};

// ---------- cast ----------
// Where an actor is at time t (shared with the follow camera).
export const actorAt = (c: LpCast, t: number) => {
  const start = c.pos ?? [0, 0];
  const pts: [number, number][] = c.path ? [start, ...c.path] : c.to ? [start, c.to] : [start];
  const m0 = c.move?.[0] ?? 0, m1 = c.move?.[1] ?? 2;
  let x = start[0], z = start[1], dir = 0, moving = false;
  if (pts.length > 1) {
    const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
    const L = segs.reduce((a, b) => a + b, 0) || 1;
    // linear progress (constant walking speed) with soft start/stop only for single segment
    const raw = Math.max(0, Math.min(1, (t - m0) / (m1 - m0)));
    const k = pts.length === 2 ? ease(t, m0, m1) : raw;
    let d = k * L, i = 0;
    while (i < segs.length - 1 && d > segs[i]) { d -= segs[i]; i++; }
    const a = pts[i], b = pts[i + 1], u = segs[i] ? Math.min(1, d / segs[i]) : 1;
    x = a[0] + (b[0] - a[0]) * u; z = a[1] + (b[1] - a[1]) * u;
    dir = Math.atan2(b[0] - a[0], b[1] - a[1]);
    moving = t > m0 && t < m1;
  }
  let y = 0;
  const fl = c.fly ? ease(t, c.fly[0], c.fly[0] + 0.6) * (1 - ease(t, c.fly[1] - 0.6, c.fly[1])) : 0;
  y += fl * (c.flyH ?? 2.2);
  const js = [...(c.jumps ?? []), ...(c.jump !== undefined ? [c.jump] : [])];
  let jumpK = 0;
  for (const j of js) if (t > j && t < j + 0.6) { jumpK = (t - j) / 0.6; y += Math.sin(jumpK * Math.PI) * 0.9; }
  return { x, y, z, dir, moving, fl, jumpK };
};
const inRanges = (t: number, r: [number, number][]) => r.some(([a, b]) => t >= a && t <= b);

const Actor: React.FC<{ c: LpCast; t: number; f: number; speaking: boolean; i: number; blocky?: boolean }> = ({ c, t, f, speaking, i, blocky }) => {
  const look = LOOKS[c.who ?? "pepe"];
  const talking = Array.isArray(c.talk) ? inRanges(t, c.talk) : c.talk ? speaking : false;
  const mouth = talking ? Math.abs(Math.sin(f / 2.6 + i)) * 0.8 : 0;
  const A = actorAt(c, t);
  const walking = A.moving;
  const x = A.x, z = A.z;
  const spinK = c.spin !== undefined ? ease(t, c.spin, c.spin + 0.7) * Math.PI * 2 : 0;
  const rot = (walking ? A.dir : c.rot ?? 0) + spinK;
  const wave = c.wave ? ease(t, c.wave[0], c.wave[0] + 0.3) * (1 - ease(t, c.wave[1] - 0.3, c.wave[1])) : (c.armUp ?? 0);
  const jumpY = A.y;
  const scared = c.scared !== undefined && t > c.scared;
  const scaredK = scared ? Math.min(1, (t - c.scared!) * 5) : 0;
  const lookV: [number, number] = c.look ?? (talking ? [Math.sin(f / 30 + i) * 0.3, 0] : [Math.sin(f / 22 + i * 2) * 0.6, 0]);
  const danceK = c.dance ? ease(t, c.dance[0], c.dance[0] + 0.35) * (1 - ease(t, c.dance[1] - 0.3, c.dance[1])) : 0;
  const dance = danceK > 0 ? { k: danceK, t: t - c.dance![0], style: c.danceStyle ?? 0 } : undefined;
  let p: React.ReactNode;
  if (blocky) {
    const who = c.who ?? "pepe";
    const cheer = c.cheer ? ease(t, c.cheer[0], c.cheer[0] + 0.3) * (1 - ease(t, c.cheer[1] - 0.3, c.cheer[1])) : 0;
    const fall = c.fall !== undefined ? ease(t, c.fall, c.fall + 0.45) : 0;
    p = (
      <Blocky {...look} shirt={c.color ?? look.shirt} blink={blinkAt(f, 50 + i * 13, i * 17)} look={lookV}
        brows={scared ? 1 : c.brows ?? 0.2} mouth={scared ? 0.9 : mouth} headYaw={talking && !dance ? Math.sin(f / 14) * 0.12 : 0}
        bodyless={!!c.lie} longHair={who === "novia" || who === "woman"} bun={who === "granny"}
        pose={{ t, seed: i * 1.9, walk: walking ? t * (c.run ? 15 : 9) : undefined, run: c.run, fly: A.fl, flyMove: A.fl > 0 && walking,
          jump: A.jumpK, cheer, wave: dance ? 0 : c.wave ? wave : 0, armUp: c.wave ? 0 : c.armUp ?? 0, scared: scaredK, talk: talking, dance, fall }} />
    );
  } else {
    const Fig = (c.who ?? "pepe") === "pepe" && !c.lie ? RealPerson : Person;
    p = (
      <Fig {...look} shirt={c.color ?? look.shirt} blink={blinkAt(f, 50 + i * 13, i * 17)} look={lookV}
        brows={scared ? 1 : c.brows ?? 0.2} mouth={scared ? 0.9 : mouth} walk={walking ? t * 9 : undefined}
        wave={dance ? 0 : wave} dance={dance} headYaw={talking && !dance ? Math.sin(f / 14) * 0.12 : 0} bodyless={!!c.lie} />
    );
  }
  if (c.lie) {
    const sx = c.lie === "left" ? -0.52 : 0.52;
    return (
      <group position={[sx, 1.2, -1.0]} rotation={[-1.0, 0, 0]}>
        <group position={[0, -1.95, 0]}>{p}</group>
      </group>
    );
  }
  const sq = c.squash !== undefined && t > c.squash ? Math.min(1, (t - c.squash) * 12) : 0;
  const sc0 = c.scale ?? 1;
  return (
    <group position={[x, jumpY, z - scaredK * 0.5]} rotation={[scaredK * -0.15, rot, 0]} scale={[sc0 * (1 + sq * 0.9), sc0 * (1 - sq * 0.9), sc0 * (1 + sq * 0.9)]}>
      {p}
    </group>
  );
};

// ---------- reflex game ("pon pausa") ----------
// Real free fall in cm: what is left above the floor `t` s into the scene (slow = playback slow-motion).
export const dropCm = (t: number, at: number, slow: number, h0: number) => {
  if (t <= at) return h0;
  const te = (t - at) / slow;
  return Math.max(0, h0 - 0.5 * 981 * te * te);
};
const RANKS: [number, number, string, string][] = [
  [90, 999, "Reflejos de ninja", "#3ddc84"],
  [50, 90, "Salvada", "#b8e04a"],
  [15, 50, "Por los pelos", "#ffd23f"],
  [1, 15, "Rozando el suelo", "#ff9f1c"],
  [0, 1, "Debajo del sofá", "#ff4d5e"],
];
const rankOf = (cm: number) => RANKS.find(([a, b]) => cm >= a && cm < b) ?? RANKS[RANKS.length - 1];

const DropHud: React.FC<{ at: number; slow?: number; h0: number; y?: number; from?: number }> = ({ at, slow = 1, h0, y = 1290, from = 0 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  if (t < from) return null;
  const cm = dropCm(t, at, slow, h0);
  const T = Math.sqrt((2 * h0) / 981);
  const secs = t <= at ? 0 : Math.min((t - at) / slow, T);
  const [, , label, color] = rankOf(Math.round(cm));
  const barTop = 430, barH = 900;
  const mark = barTop + barH * (1 - cm / h0);
  return (
    <>
      <div style={{ position: "absolute", left: 46, top: barTop, width: 16, height: barH, borderRadius: 8, background: "rgba(20,22,36,0.55)" }} />
      <div style={{ position: "absolute", left: 46, top: mark, width: 16, height: barTop + barH - mark, borderRadius: 8, background: color }} />
      <div style={{ position: "absolute", left: 26, top: mark - 4, width: 56, height: 8, borderRadius: 4, background: "#fff" }} />
      <div style={{ position: "absolute", left: 540, top: y, transform: "translate(-50%,-50%)" }}>
        <div style={{ padding: "8px 34px 14px", borderRadius: 24, background: "rgba(20,22,36,0.92)", border: `7px solid ${color}`, boxShadow: `0 0 28px ${color}88`, minWidth: 420 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 14, justifyContent: "center" }}>
            <span style={{ fontFamily: FONT_DISPLAY, fontSize: 120, color: "#fff", lineHeight: 1 }}>{Math.round(cm)}</span>
            <span style={{ fontFamily: FONT_DISPLAY, fontSize: 52, color: "#fff" }}>cm</span>
            <span style={{ fontFamily: FONT_DISPLAY, fontSize: 44, color: "#aab", marginLeft: 16, whiteSpace: "nowrap" }}>{secs.toFixed(2).replace(".", ",")} s</span>
          </div>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 56, color, textAlign: "center", marginTop: 2 }}>{label}</div>
        </div>
      </div>
    </>
  );
};

const PauseIcon: React.FC<{ at: number; end?: number }> = ({ at, end = 999 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  if (t < at || t > end) return null;
  const pulse = 1 + 0.08 * Math.sin((t - at) * 7);
  const s = Math.min(1, (t - at) * 6) * pulse;
  return (
    <div style={{ position: "absolute", left: 780, top: 760, width: 190, height: 190, borderRadius: 95, background: "rgba(255,255,255,0.95)",
      transform: `translate(-50%,-50%) scale(${s})`, display: "flex", alignItems: "center", justifyContent: "center", gap: 26, boxShadow: "0 10px 30px rgba(0,0,0,0.35)" }}>
      <div style={{ width: 34, height: 92, borderRadius: 8, background: "#151726" }} />
      <div style={{ width: 34, height: 92, borderRadius: 8, background: "#151726" }} />
    </div>
  );
};

const RankTable: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  if (t < at) return null;
  const rows = [...RANKS];
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
      {rows.map(([a, b, label, color], i) => {
        const k = Math.max(0, Math.min(1, (t - at - i * 0.12) * 5));
        const range = a === 0 ? "0 cm" : b > 200 ? `+${a} cm` : `${a}–${b} cm`;
        return (
          <div key={i} style={{ opacity: k, transform: `translateX(${(1 - k) * -60}px)`, display: "flex", gap: 30, alignItems: "center", width: 960, whiteSpace: "nowrap",
            padding: "14px 34px", borderRadius: 22, background: "rgba(20,22,36,0.9)", border: `6px solid ${color}` }}>
            <span style={{ fontFamily: FONT_DISPLAY, fontSize: 58, color: "#fff", width: 270 }}>{range}</span>
            <span style={{ fontFamily: FONT_DISPLAY, fontSize: 58, color }}>{label}</span>
          </div>
        );
      })}
    </div>
  );
};

// Big Twemoji illustration of what the narration talks about (2026-12-27: the topic must be ON screen, not only in text).
// Pops in with a spring, bobs gently, can slide to `to` during `move` [start, end] s, and pops out at `end`.
const EmojiPop: React.FC<{ e: string; at: number; end?: number; x?: number; y?: number; size?: number; tilt?: number; to?: [number, number]; move?: [number, number] }> = ({ e, at, end = 999, x = 790, y = 700, size = 300, tilt = 8, to, move }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  if (t < at || t > end + 0.3) return null;
  const sIn = spring({ frame: f - at * fps, fps, config: { damping: 9, stiffness: 140 } });
  const sOut = t > end ? Math.max(0, 1 - (t - end) / 0.25) : 1;
  const k = move && to ? interpolate(t, move, [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: (v) => v * v * (3 - 2 * v) }) : 0;
  const px = to ? x + (to[0] - x) * k : x;
  const py = (to ? y + (to[1] - y) * k : y) + Math.sin((t - at) * 2.6) * 14;
  const rot = Math.sin((t - at) * 1.9) * tilt;
  return (
    <img src={emojiUrl(e)} style={{ position: "absolute", left: px, top: py, width: size, height: size,
      transform: `translate(-50%,-50%) scale(${sIn * sOut}) rotate(${rot}deg)`, filter: "drop-shadow(0 18px 18px rgba(0,0,0,0.35))" }} />
  );
};

// F1 start: 5 red lights come on one per second, then all go out; the timer counts the viewer's reaction from lights-out.
const F1_TIERS: [number, number, string, string][] = [
  [0, 0.1, "ADIVINASTE", "#ff4d5e"],
  [0.1, 0.22, "PILOTO DE F1", "#3ddc84"],
  [0.22, 0.3, "NORMAL", "#ffd23f"],
  [0.3, 0.5, "LENTO", "#ff9f1c"],
  [0.5, 99, "¿TE DORMISTE?", "#ff4d5e"],
];
const LightsHud: React.FC<{ at: number; out: number; y?: number }> = ({ at, out, y = 1290 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  if (t < at - 0.3) return null;
  const on = t >= out ? 0 : Math.max(0, Math.min(5, Math.floor(t - at) + 1));
  const rt = t < out ? 0 : Math.min(t - out, 1.5);
  const tier = F1_TIERS.find(([a, b]) => rt >= a && rt < b) ?? F1_TIERS[4];
  const label = t < out ? "SALIDA NULA" : tier[2];
  const color = t < out ? "#ff4d5e" : tier[3];
  return (
    <>
      <div style={{ position: "absolute", left: 540, top: 470, transform: "translate(-50%,-50%)", display: "flex", gap: 22, padding: "26px 34px", borderRadius: 30, background: "#111", border: "8px solid #333", boxShadow: "0 12px 30px rgba(0,0,0,0.5)" }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} style={{ width: 140, height: 140, borderRadius: 70, background: i < on ? "#ff1e2d" : "#3a1416", boxShadow: i < on ? "0 0 46px #ff1e2dcc, inset 0 -10px 0 #b3001a" : "inset 0 6px 12px #000" }} />
        ))}
      </div>
      <div style={{ position: "absolute", left: 540, top: y, transform: "translate(-50%,-50%)" }}>
        <div style={{ padding: "8px 34px 14px", borderRadius: 24, background: "rgba(20,22,36,0.92)", border: `7px solid ${color}`, boxShadow: `0 0 28px ${color}88`, minWidth: 460, textAlign: "center" }}>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 120, color: "#fff", lineHeight: 1 }}>{rt.toFixed(3).replace(".", ",")} s</div>
          <div style={{ fontFamily: FONT_DISPLAY, fontSize: 60, color, marginTop: 2, whiteSpace: "nowrap" }}>{label}</div>
        </div>
      </div>
    </>
  );
};
const F1Ranks: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  if (t < at) return null;
  const rows: [string, string, string][] = [["Antes de 0", "SALIDA NULA", "#ff4d5e"], ...F1_TIERS.map(([a, b, l, c]) => [b > 50 ? `+${a.toFixed(1).replace(".", ",")} s` : `${a.toFixed(2).replace(".", ",")}–${b.toFixed(2).replace(".", ",")}`, l, c] as [string, string, string])];
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 520, display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
      {rows.map(([range, label, color], i) => {
        const k = Math.max(0, Math.min(1, (t - at - i * 0.12) * 5));
        return (
          <div key={i} style={{ opacity: k, transform: `translateX(${(1 - k) * -60}px)`, display: "flex", gap: 30, alignItems: "center", width: 980, whiteSpace: "nowrap",
            padding: "12px 30px", borderRadius: 22, background: "rgba(20,22,36,0.9)", border: `6px solid ${color}` }}>
            <span style={{ fontFamily: FONT_DISPLAY, fontSize: 54, color: "#fff", width: 330 }}>{range}</span>
            <span style={{ fontFamily: FONT_DISPLAY, fontSize: 54, color }}>{label}</span>
          </div>
        );
      })}
    </div>
  );
};

// ---------- 2D overlays ----------
const Counter: React.FC<{ text: string; at: number }> = ({ text, at }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at * fps, fps, config: { damping: 11 } });
  return (
    <div style={{ position: "absolute", top: 230, left: 0, right: 0, textAlign: "center", transform: `scale(${s})` }}>
      <span style={{ fontFamily: FONT_DISPLAY, fontSize: 150, color: "#fff", background: "#111", padding: "0 40px", borderRadius: 24, border: "8px solid #ffd60a" }}>{text}</span>
    </div>
  );
};

const Choice: React.FC<{ a: string; b: string; at: number; pick?: "a" | "b"; pickAt?: number; y?: number }> = ({ a, b, at, pick, pickAt, y = 300 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - at * fps, fps, config: { damping: 10 } });
  const picked = pick && pickAt !== undefined && f >= pickAt * fps;
  const btn = (txt: string, k: "a" | "b") => (
    <div style={{ fontFamily: FONT_DISPLAY, fontSize: 110, color: "#fff", padding: "6px 50px", borderRadius: 26,
      background: picked && pick === k ? "#2a9d8f" : "#d62828", border: "7px solid #111", boxShadow: "0 10px 0 #111",
      transform: picked && pick === k ? "scale(1.15)" : picked ? "scale(0.85)" : "none", opacity: picked && pick !== k ? 0.5 : 1 }}>{txt}</div>
  );
  if (f < at * fps) return null;
  return (
    <div style={{ position: "absolute", top: y, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 40, transform: `scale(${s})` }}>
      {btn(a, "a")}{btn(b, "b")}
    </div>
  );
};

const Overlays: React.FC<{ list: LpOverlay[] }> = ({ list }) => {
  const { fps } = useVideoConfig();
  // Badge/Gauge/Stamp count frames; convert seconds → frames here.
  return (
    <>
      {list.map((o, i) => {
        switch (o.kind) {
          case "badge": return <Badge key={i} text={o.text} at={Math.round(o.at * fps)} y={o.y ?? 360} color={o.color} />;
          case "label": return <Badge key={i} text={o.text} at={Math.round(o.at * fps)} y={o.y ?? 1180} color="#fff" />;
          case "gauge": return <Gauge key={i} from={o.from} to={o.to} start={Math.round(o.at * fps)} end={Math.round(o.end * fps)} unit={o.unit} y={o.y ?? 1100} />;
          case "stamp": return <Stamp key={i} text={o.text} at={Math.round(o.at * fps)} />;
          case "counter": return <Counter key={i} text={o.text} at={o.at ?? 0} />;
          case "choice": return <Choice key={i} {...o} />;
          case "tag": return <Tag key={i} {...o} />;
          case "num": return <BigNum key={i} {...o} />;
          case "drop": return <DropHud key={i} {...o} />;
          case "pause": return <PauseIcon key={i} {...o} />;
          case "ranks": return o.f1 ? <F1Ranks key={i} at={o.at} /> : <RankTable key={i} at={o.at} />;
          case "lights": return <LightsHud key={i} {...o} />;
          case "emoji": return <EmojiPop key={i} {...o} />;
          default: return null;
        }
      })}
    </>
  );
};

// ---------- scene ----------
const DEFAULT_CAM: Record<string, { from: V3; look: V3; fov?: number }> = {
  bed: { from: [0, 4.1, 4.3], look: [0, 1.15, -0.9], fov: 34 },
  room: { from: [0, 2.4, 7], look: [0, 1.5, 0] },
  office: { from: [0, 2.4, 7], look: [0, 1.5, 0] },
  kitchen: { from: [0, 2.4, 7], look: [0, 1.5, 0] },
  supermarket: { from: [0, 2.4, 7], look: [0, 1.5, 0] }, classroom: { from: [0, 2.4, 7], look: [0, 1.5, 0] },
  gym: { from: [0, 2.4, 7], look: [0, 1.5, 0] }, living: { from: [0, 2.4, 7], look: [0, 1.5, 0] }, cafe: { from: [0, 2.4, 7], look: [0, 1.5, 0] },
  rooftop: { from: [0.8, 2.2, 7], look: [0, 1.4, -2] },
  tracks: { from: [0.4, 1.1, 8], look: [0, 2.2, -30], fov: 55 },
  space: { from: [0, 2, 8], look: [0, 1.5, 0] },
};

export const LpSceneView: React.FC<{ spec: LpSpec; words?: { w: string; t: number }[] }> = ({ spec, words }) => {
  const f = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const t = f / fps;
  const set = spec.set ?? "field";
  const dc = DEFAULT_CAM[set] ?? { from: [0.8, 2.0, 6.5] as V3, look: [0, 1.4, 0] as V3 };
  const from = spec.cam?.from ?? dc.from;
  const to = spec.cam?.to ?? (spec.cam?.from ? spec.cam.from : ([from[0] * 0.8, from[1], from[2] * 0.72] as V3));
  let pos = lerp3(from, to, ease(t, 0, durationInFrames / fps));
  let look = spec.cam?.look ?? dc.look;
  let fov = spec.cam?.fov ?? dc.fov ?? 45;
  if (spec.shots?.length) {
    const k = spec.shots.reduce((a, s, i) => (t >= s.at ? i : a), 0);
    const sh = spec.shots[k];
    const end = spec.shots[k + 1]?.at ?? durationInFrames / fps;
    pos = lerp3(sh.from, sh.to ?? sh.from, ease(t, sh.at, end));
    look = sh.look ?? look;
    fov = sh.fov ?? fov;
    const fc = sh.follow !== undefined ? spec.cast?.[sh.follow] : undefined;
    if (fc) {
      const A = actorAt(fc, t);
      const ly = A.y * 0.8;
      pos = [pos[0] + A.x, pos[1] + ly, pos[2] + A.z];
      const lk = sh.look ?? [0, 1.5, 0];
      look = [lk[0] + A.x, lk[1] + ly, lk[2] + A.z];
    }
  }
  const mundo = useMundo();
  const time: TimeOfDay = spec.time ?? DEFAULT_TIME[set] ?? "golden";
  const pal = PALETTES[time];
  const sh = spec.cam?.shake;
  const amp = sh && t > sh[0] && t < sh[1] ? sh[2] : 0;
  const shk: V3 = [Math.sin(f * 2.1) * amp, Math.cos(f * 2.7) * amp, 0];
  const speaking = !words?.length || words.some((w, i) => t >= w.t && t < (words[i + 1]?.t ?? w.t + 0.4) && t < w.t + 0.55);
  return (
    <AbsoluteFill style={{ background: mundo && set !== "space" ? (INDOOR.has(set) ? "#3b2a22" : pal.sky) : SKY[set] ?? "#3b2a22" }}>
      <ThreeCanvas width={width} height={height} shadows>
        <Studio intensity={INDOOR.has(set) ? 0.16 : 0.1} exposure={1.0} />
        <Cam pos={[pos[0] + shk[0], pos[1] + shk[1], pos[2]]} target={look} fov={fov} />
        {mundo && set !== "space" ? <TimeLights p={pal} indoor={INDOOR.has(set)} /> : mundo ? <MundoLights /> : set === "bed" || set === "room" || set === "office" || set === "kitchen" ? (
          <><ambientLight intensity={0.65} /><directionalLight position={[2, 8, 5]} intensity={1.8} color="#fff1dc" /></>
        ) : set === "space" || set === "night" ? (
          <><ambientLight intensity={0.5} /><directionalLight position={[5, 6, 5]} intensity={1.6} color="#cfd8ff" /></>
        ) : <Lights />}
        <Set set={set} moon={spec.moon} night={time === "night" || time === "dusk"} />
        {(spec.objects ?? []).map((o, i) => <Obj key={i} o={o} t={t} />)}
        {(spec.cast ?? []).map((c, i) => <Actor key={i} c={c} t={t} f={f} speaking={speaking} i={i} blocky={spec.blocky} />)}
        {mundo ? <ShadowAll /> : null}
      </ThreeCanvas>
      <Overlays list={spec.overlays ?? []} />
    </AbsoluteFill>
  );
};
