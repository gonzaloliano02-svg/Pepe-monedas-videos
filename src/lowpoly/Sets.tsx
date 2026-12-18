import React from "react";
import { flat } from "./LowPoly";

// Extra "mundo" sets + time-of-day palettes (owner 2026-12-18: "vete cambiando de fondos, que parece siempre el mismo").
// Every set is built around the origin (Pepe stands at ~[0,0,0], camera looks from +z), with depth to the horizon.

type V3 = [number, number, number];
const M: React.FC<{ p: V3; s: V3; c: string; r?: number; e?: string }> = ({ p, s, c, r = 0, e }) => (
  <mesh position={p} rotation={[0, r, 0]}>
    <boxGeometry args={s} />
    <meshStandardMaterial color={c} {...flat} emissive={e ?? "#000"} emissiveIntensity={e ? 0.9 : 0} />
  </mesh>
);
const rnd = (i: number, k: number) => Math.abs(Math.sin(i * 37.13 + k * 11.7));
const Floor: React.FC<{ c: string; size?: number; y?: number; z?: number }> = ({ c, size = 400, y = 0, z = -40 }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, y, z]}><planeGeometry args={[size, size]} /><meshStandardMaterial color={c} {...flat} /></mesh>
);

// ---------- time of day ----------
export type TimeOfDay = "day" | "golden" | "dusk" | "night" | "overcast" | "morning";
export type Palette = {
  sky: string; fog: string; amb: [string, number]; hemi: [string, string, number];
  sun: { p: V3; c: string; i: number }; fill: [string, number];
};
export const PALETTES: Record<TimeOfDay, Palette> = {
  golden: { sky: "linear-gradient(#3d3f6e 0%, #8a6f8f 30%, #f2b07a 62%, #ffe2a8 80%)", fog: "#f2c39a",
    amb: ["#ffe9d6", 0.45], hemi: ["#b9b4ff", "#8a7a55", 0.55], sun: { p: [-14, 9, -10], c: "#ffc98a", i: 2.6 }, fill: ["#dfe4ff", 1.1] },
  day: { sky: "linear-gradient(#3f8fe0 0%, #7cc0f5 40%, #d6efff 80%)", fog: "#cfe8fb",
    amb: ["#ffffff", 0.55], hemi: ["#d8ecff", "#8a8f6a", 0.7], sun: { p: [8, 16, 6], c: "#fff6e6", i: 2.8 }, fill: ["#e6f0ff", 0.6] },
  morning: { sky: "linear-gradient(#8fb8e8 0%, #f4c9d6 55%, #fff0d8 85%)", fog: "#f6dfe0",
    amb: ["#fff0f0", 0.5], hemi: ["#dfe6ff", "#9a8f7a", 0.6], sun: { p: [16, 6, -4], c: "#ffd9b8", i: 2.4 }, fill: ["#e8e4ff", 0.8] },
  overcast: { sky: "linear-gradient(#8e98a6 0%, #b9c1cb 50%, #dde2e8 85%)", fog: "#c9ced6",
    amb: ["#eef2f6", 0.8], hemi: ["#dfe5ee", "#7d7f80", 0.8], sun: { p: [4, 14, 8], c: "#f2f4f8", i: 1.2 }, fill: ["#e8ecf2", 0.5] },
  dusk: { sky: "linear-gradient(#1d2350 0%, #5a3d78 35%, #d8647a 65%, #ffb36b 85%)", fog: "#8e5a78",
    amb: ["#ffd6e6", 0.4], hemi: ["#7f6fd8", "#4a3a3a", 0.5], sun: { p: [-16, 4, -12], c: "#ff8a5c", i: 2.0 }, fill: ["#8fa0ff", 0.9] },
  night: { sky: "linear-gradient(#050816 0%, #0f1a3d 55%, #23355f 90%)", fog: "#101a33",
    amb: ["#b8c6ff", 0.35], hemi: ["#5a6fb8", "#1a1a22", 0.45], sun: { p: [10, 14, 6], c: "#aebfff", i: 1.1 }, fill: ["#ffd9a8", 0.5] },
};

export const TimeLights: React.FC<{ p: Palette; indoor?: boolean }> = ({ p, indoor }) => (
  <>
    <ambientLight intensity={indoor ? 0.6 : p.amb[1]} color={indoor ? "#fff4e8" : p.amb[0]} />
    <hemisphereLight args={indoor ? ["#fff8ef", "#9a8a70", 0.55] : p.hemi} />
    <directionalLight
      position={indoor ? [3, 9, 6] : p.sun.p} intensity={indoor ? 2.0 : p.sun.i} color={indoor ? "#fff1dc" : p.sun.c}
      castShadow shadow-mapSize-width={2048} shadow-mapSize-height={2048}
      shadow-camera-left={-25} shadow-camera-right={25} shadow-camera-top={25} shadow-camera-bottom={-25}
      shadow-camera-near={1} shadow-camera-far={80} shadow-bias={-0.0004}
    />
    <directionalLight position={[6, 5, 8]} intensity={indoor ? 0.7 : p.fill[1]} color={indoor ? "#e8eeff" : p.fill[0]} />
    {!indoor && <fog attach="fog" args={[p.fog, 30, 120]} />}
  </>
);

// ---------- shared pieces ----------
const Pine: React.FC<{ p: V3; h?: number; snow?: boolean }> = ({ p, h = 1, snow }) => (
  <group position={p} scale={h}>
    <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.18, 0.24, 1, 6]} /><meshStandardMaterial color="#6b4a2e" {...flat} /></mesh>
    {[0, 1, 2].map((k) => (
      <mesh key={k} position={[0, 1.4 + k * 0.9, 0]}><coneGeometry args={[1.5 - k * 0.4, 1.6, 7]} /><meshStandardMaterial color={snow && k === 2 ? "#f4f8fb" : "#2f6b46"} {...flat} /></mesh>
    ))}
  </group>
);
const Leafy: React.FC<{ p: V3; h?: number; c?: string }> = ({ p, h = 1, c = "#5f9c4a" }) => (
  <group position={p} scale={h}>
    <mesh position={[0, 0.9, 0]}><cylinderGeometry args={[0.16, 0.22, 1.8, 6]} /><meshStandardMaterial color="#7a5a3a" {...flat} /></mesh>
    <mesh position={[0, 2.5, 0]}><icosahedronGeometry args={[1.3, 0]} /><meshStandardMaterial color={c} {...flat} /></mesh>
    <mesh position={[0.6, 2.1, 0.3]}><icosahedronGeometry args={[0.8, 0]} /><meshStandardMaterial color={c} {...flat} /></mesh>
  </group>
);
const Lamp: React.FC<{ p: V3; on?: boolean }> = ({ p, on }) => (
  <group position={p}>
    <mesh position={[0, 1.8, 0]}><cylinderGeometry args={[0.06, 0.09, 3.6, 6]} /><meshStandardMaterial color="#2c2f36" /></mesh>
    <mesh position={[0, 3.7, 0]}><sphereGeometry args={[0.22, 10, 8]} /><meshStandardMaterial color="#fff3c4" emissive="#ffd977" emissiveIntensity={on ? 1.6 : 0.2} /></mesh>
    {on && <pointLight position={[0, 3.4, 0]} intensity={14} distance={9} color="#ffd38a" />}
  </group>
);
const Bench: React.FC<{ p: V3; r?: number }> = ({ p, r = 0 }) => (
  <group position={p} rotation={[0, r, 0]}>
    <M p={[0, 0.45, 0]} s={[1.8, 0.08, 0.5]} c="#9b6a3c" />
    <M p={[0, 0.8, -0.22]} s={[1.8, 0.4, 0.06]} c="#9b6a3c" />
    {[-0.75, 0.75].map((x) => <M key={x} p={[x, 0.22, 0]} s={[0.08, 0.45, 0.45]} c="#2c2f36" />)}
  </group>
);
const Car: React.FC<{ p: V3; c: string; r?: number }> = ({ p, c, r = 0 }) => (
  <group position={p} rotation={[0, r, 0]}>
    <M p={[0, 0.55, 0]} s={[1.8, 0.7, 3.8]} c={c} />
    <M p={[0, 1.15, -0.2]} s={[1.6, 0.6, 2.0]} c={c} />
    <M p={[0, 1.15, 0.82]} s={[1.5, 0.5, 0.05]} c="#1d2d44" />
    {[[-0.9, 1.2], [0.9, 1.2], [-0.9, -1.2], [0.9, -1.2]].map(([x, z], i) => (
      <mesh key={i} position={[x, 0.35, z]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.35, 0.35, 0.25, 10]} /><meshStandardMaterial color="#1c1c1c" /></mesh>
    ))}
  </group>
);
const Block: React.FC<{ p: V3; s: V3; c: string; lit?: boolean; seed: number }> = ({ p, s, c, lit, seed }) => {
  const cols = Math.max(2, Math.floor(s[0] / 1.4)), rows = Math.max(2, Math.floor(s[1] / 1.6));
  return (
    <group position={p}>
      <M p={[0, s[1] / 2, 0]} s={s} c={c} />
      {Array.from({ length: cols * rows }).map((_, k) => {
        const cx = k % cols, ry = Math.floor(k / cols);
        const on = lit && rnd(seed + k, 3) > 0.45;
        return <M key={k} p={[(cx - (cols - 1) / 2) * (s[0] / cols), 1.2 + ry * (s[1] - 1.6) / Math.max(1, rows - 1) * 0.92, s[2] / 2 + 0.03]} s={[0.6, 0.8, 0.04]} c={on ? "#ffe6a0" : "#33415c"} e={on ? "#ffcf6b" : undefined} />;
      })}
    </group>
  );
};

// ---------- sets ----------
export const ParkSet: React.FC<{ night?: boolean }> = ({ night }) => (
  <>
    <Floor c="#79b257" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -20]}><planeGeometry args={[3, 80]} /><meshStandardMaterial color="#d8c8a2" {...flat} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-9, 0.02, -14]}><circleGeometry args={[4, 18]} /><meshStandardMaterial color="#4aa3c9" roughness={0.2} /></mesh>
    <Bench p={[-2.6, 0, -1.5]} r={0.3} /><Bench p={[2.8, 0, -4]} r={-0.4} />
    <Lamp p={[2.3, 0, 0.5]} on={night} /><Lamp p={[-2.3, 0, -8]} on={night} />
    {Array.from({ length: 16 }).map((_, i) => (
      <Leafy key={i} p={[(i % 2 ? 1 : -1) * (5 + rnd(i, 1) * 18), 0, -6 - rnd(i, 2) * 50]} h={0.9 + rnd(i, 3) * 0.7} c={["#5f9c4a", "#6fae4c", "#4e8a3e"][i % 3]} />
    ))}
    {Array.from({ length: 10 }).map((_, i) => (
      <mesh key={i} position={[(i % 2 ? 1 : -1) * (2 + rnd(i, 5) * 6), 0.3, -2 - rnd(i, 6) * 14]}><icosahedronGeometry args={[0.45, 0]} /><meshStandardMaterial color="#4f8d3c" {...flat} /></mesh>
    ))}
  </>
);

export const CitySet: React.FC<{ night?: boolean }> = ({ night }) => (
  <>
    <Floor c="#b9b3a8" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -6]}><planeGeometry args={[200, 7]} /><meshStandardMaterial color="#3c3f45" {...flat} /></mesh>
    {Array.from({ length: 7 }).map((_, i) => <M key={i} p={[-3 + i * 1, 0.02, -3.3]} s={[0.55, 0.01, 1.6]} c="#f2f2f2" />)}
    {Array.from({ length: 12 }).map((_, i) => <M key={"l" + i} p={[-30 + i * 5.5, 0.02, -6]} s={[2, 0.01, 0.15]} c="#f2d25c" />)}
    <Car p={[-7, 0, -7.2]} c="#e63946" r={Math.PI / 2} /><Car p={[9, 0, -4.8]} c="#2a9d8f" r={-Math.PI / 2} />
    {Array.from({ length: 12 }).map((_, i) => {
      const h = 7 + rnd(i, 1) * 16, w = 5 + rnd(i, 2) * 3;
      return <Block key={i} seed={i * 13} lit={night} p={[-27 + i * 5 + (i % 2) * 0.5, 0, -14 - (i % 3) * 7]} s={[w, h, 5]} c={["#d9c7a7", "#b7c4cf", "#c98f78", "#9fb0a2", "#e2d8c8"][i % 5]} />;
    })}
    <Lamp p={[-3.5, 0, -2]} on={night} /><Lamp p={[3.5, 0, -2]} on={night} />
    <Leafy p={[-6, 0, -1.5]} h={0.8} /><Leafy p={[6.5, 0, -1.8]} h={0.8} />
  </>
);

export const SnowSet: React.FC = () => (
  <>
    <Floor c="#eef3f7" />
    {Array.from({ length: 6 }).map((_, i) => (
      <mesh key={i} position={[-50 + i * 20, 0, -75 - (i % 2) * 15]}><coneGeometry args={[16, 18 + (i % 3) * 8, 6]} /><meshStandardMaterial color={i % 2 ? "#dfe7ef" : "#c9d5e2"} {...flat} /></mesh>
    ))}
    {Array.from({ length: 22 }).map((_, i) => (
      <Pine key={i} snow p={[(i % 2 ? 1 : -1) * (4 + rnd(i, 1) * 22), 0, -4 - rnd(i, 2) * 45]} h={0.8 + rnd(i, 3) * 0.9} />
    ))}
    <group position={[-2.8, 0, -2.5]}>
      <mesh position={[0, 0.5, 0]}><sphereGeometry args={[0.55, 12, 10]} /><meshStandardMaterial color="#ffffff" /></mesh>
      <mesh position={[0, 1.25, 0]}><sphereGeometry args={[0.38, 12, 10]} /><meshStandardMaterial color="#ffffff" /></mesh>
      <mesh position={[0, 1.8, 0]}><sphereGeometry args={[0.26, 12, 10]} /><meshStandardMaterial color="#ffffff" /></mesh>
      <mesh position={[0, 1.8, 0.28]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.05, 0.25, 6]} /><meshStandardMaterial color="#f28c28" /></mesh>
    </group>
  </>
);

export const ForestSet: React.FC = () => (
  <>
    <Floor c="#4d6b35" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, -20]}><planeGeometry args={[2.2, 80]} /><meshStandardMaterial color="#8a6a45" {...flat} /></mesh>
    {Array.from({ length: 34 }).map((_, i) => {
      const x = (i % 2 ? 1 : -1) * (2.6 + rnd(i, 1) * 20);
      return i % 3 ? <Pine key={i} p={[x, 0, -2 - rnd(i, 2) * 50]} h={1 + rnd(i, 3) * 1.1} /> : <Leafy key={i} p={[x, 0, -2 - rnd(i, 2) * 50]} h={1 + rnd(i, 3)} c="#3f7a3a" />;
    })}
    {Array.from({ length: 8 }).map((_, i) => (
      <mesh key={"r" + i} position={[(i % 2 ? 1 : -1) * (1.8 + rnd(i, 4) * 4), 0.2, -1 - rnd(i, 5) * 12]}><dodecahedronGeometry args={[0.3 + rnd(i, 6) * 0.4, 0]} /><meshStandardMaterial color="#7f7d76" {...flat} /></mesh>
    ))}
  </>
);

export const MountainSet: React.FC = () => (
  <>
    <Floor c="#8aa35e" />
    {Array.from({ length: 7 }).map((_, i) => (
      <group key={i} position={[-60 + i * 20, 0, -70 - (i % 3) * 12]}>
        <mesh position={[0, 0, 0]}><coneGeometry args={[18, 30 + (i % 3) * 10, 5]} /><meshStandardMaterial color={["#6f6a7a", "#7d7486", "#5f6070"][i % 3]} {...flat} /></mesh>
        <mesh position={[0, 10 + (i % 3) * 3.4, 0]}><coneGeometry args={[6.2, 10 + (i % 3) * 3.4, 5]} /><meshStandardMaterial color="#f4f6fa" {...flat} /></mesh>
      </group>
    ))}
    {Array.from({ length: 12 }).map((_, i) => <Pine key={i} p={[(i % 2 ? 1 : -1) * (6 + rnd(i, 1) * 25), 0, -10 - rnd(i, 2) * 35]} h={0.9 + rnd(i, 3)} />)}
    {Array.from({ length: 6 }).map((_, i) => (
      <mesh key={"r" + i} position={[(i % 2 ? 1 : -1) * (2.5 + rnd(i, 4) * 6), 0.3, -2 - rnd(i, 5) * 10]}><dodecahedronGeometry args={[0.5 + rnd(i, 6) * 0.8, 0]} /><meshStandardMaterial color="#8d8a84" {...flat} /></mesh>
    ))}
    <group position={[3.5, 0, -3]}>
      <mesh position={[0, 0.9, 0]}><coneGeometry args={[1.4, 1.8, 4]} /><meshStandardMaterial color="#e76f51" {...flat} /></mesh>
    </group>
  </>
);

export const RooftopSet: React.FC = () => (
  <>
    <Floor c="#1a1f2b" y={-30} />
    <M p={[0, -0.1, 0]} s={[16, 0.2, 14]} c="#6c6f75" />
    {[-8, 8].map((x) => <M key={x} p={[x, 0.5, 0]} s={[0.3, 1, 14]} c="#55585e" />)}
    <M p={[0, 0.5, -7]} s={[16, 1, 0.3]} c="#55585e" />
    <M p={[-5, 1, -4.5]} s={[2, 2, 2]} c="#8c9096" /><M p={[5.2, 1.4, -4]} s={[1.2, 2.8, 1.2]} c="#a3a7ad" />
    {Array.from({ length: 9 }).map((_, i) => <mesh key={"b" + i} position={[-4 + i, 2.4, -7.2]}><sphereGeometry args={[0.08, 6, 6]} /><meshStandardMaterial color="#ffe6a0" emissive="#ffcf6b" emissiveIntensity={1.5} /></mesh>)}
    {Array.from({ length: 18 }).map((_, i) => {
      const h = 18 + rnd(i, 1) * 30, w = 6 + rnd(i, 2) * 5;
      return <Block key={i} seed={i * 7} lit p={[-60 + i * 7, -30, -30 - (i % 3) * 14]} s={[w, h, 6]} c={["#2a3246", "#323a50", "#262c3c"][i % 3]} />;
    })}
  </>
);

const Room: React.FC<{ wall: string; floor: string; children?: React.ReactNode }> = ({ wall, floor, children }) => (
  <>
    <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[30, 30]} /><meshStandardMaterial color={floor} {...flat} /></mesh>
    <M p={[0, 4, -4]} s={[30, 8, 0.2]} c={wall} />
    <M p={[-7, 4, 0]} s={[0.2, 8, 30]} c={wall} />
    <M p={[7, 4, 0]} s={[0.2, 8, 30]} c={wall} />
    {children}
  </>
);

export const SupermarketSet: React.FC = () => (
  <Room wall="#eef1f4" floor="#d9dde2">
    {[-4.5, 0, 4.5].map((x, a) => (
      <group key={x} position={[x, 0, -2.2]}>
        <M p={[0, 1.1, 0]} s={[3, 2.2, 0.9]} c="#c9ced6" />
        {[0, 1, 2].map((r) => Array.from({ length: 8 }).map((_, k) => (
          <M key={r * 10 + k} p={[-1.3 + k * 0.37, 0.45 + r * 0.7, 0.5]} s={[0.28, 0.42, 0.18]} c={["#e63946", "#ffb703", "#2a9d8f", "#3a86ff", "#f4a261", "#8ac926"][(k + r + a) % 6]} />
        )))}
      </group>
    ))}
    <M p={[0, 6.8, -3.85]} s={[6, 0.9, 0.05]} c="#2a9d8f" />
  </Room>
);

export const ClassroomSet: React.FC = () => (
  <Room wall="#f1e6cf" floor="#b98d5f">
    <M p={[0, 2.6, -3.85]} s={[6, 2.2, 0.05]} c="#2f4a3a" />
    <M p={[0, 1.45, -3.8]} s={[6.2, 0.1, 0.2]} c="#8a6a4a" />
    {[[-1.6, 2.9], [0.9, 2.4], [-0.2, 3.1]].map(([x, y], i) => <M key={i} p={[x, y, -3.8]} s={[1.2 - i * 0.3, 0.06, 0.01]} c="#f4f4f4" />)}
    {[-3.5, 3.5].map((x) => (
      <group key={x} position={[x, 0, -0.8]}>
        <M p={[0, 0.75, 0]} s={[1.4, 0.08, 0.8]} c="#c9a173" />
        {[-0.6, 0.6].map((dx) => <M key={dx} p={[dx, 0.37, 0]} s={[0.06, 0.74, 0.7]} c="#555" />)}
      </group>
    ))}
    <mesh position={[5.5, 5.5, -3.85]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.5, 0.5, 0.06, 20]} /><meshStandardMaterial color="#ffffff" /></mesh>
  </Room>
);

export const GymSet: React.FC = () => (
  <Room wall="#dfe6ec" floor="#2b2e33">
    <M p={[0, 0.01, 0]} s={[8, 0.02, 6]} c="#4b5361" />
    <M p={[0, 1.0, -3.85]} s={[30, 0.5, 0.05]} c="#e63946" />
    <M p={[0, 3.4, -3.85]} s={[8, 2.6, 0.04]} c="#b9d3e6" />
    <M p={[0, 0.6, -3.4]} s={[4, 0.08, 0.5]} c="#555" />
    {Array.from({ length: 8 }).map((_, i) => <mesh key={"d" + i} position={[-1.75 + i * 0.5, 0.78, -3.4]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.13, 0.13, 0.36, 10]} /><meshStandardMaterial color={["#222", "#3a86ff", "#ffb703", "#e63946"][i % 4]} /></mesh>)}
    {[-3, 3].map((x) => (
      <group key={x} position={[x, 0, -1.6]}>
        <M p={[0, 0.25, 0]} s={[1.2, 0.5, 2.2]} c="#1f2329" />
        <M p={[0, 1.2, -1]} s={[0.1, 2.4, 0.1]} c="#888" />
        <mesh position={[0, 1.6, -0.6]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.04, 0.04, 2.2, 8]} /><meshStandardMaterial color="#bbb" metalness={0.8} roughness={0.3} /></mesh>
        {[-0.95, 0.95].map((d) => <mesh key={d} position={[d, 1.6, -0.6]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.35, 0.35, 0.12, 16]} /><meshStandardMaterial color="#e63946" /></mesh>)}
      </group>
    ))}
  </Room>
);

export const LivingSet: React.FC = () => (
  <Room wall="#cfe0d8" floor="#9c7650">
    <M p={[0, 0.01, -0.5]} s={[5, 0.02, 3.4]} c="#d98e6b" />
    <group position={[0, 0, -2.9]}>
      <M p={[0, 0.45, 0]} s={[3.8, 0.5, 1.1]} c="#e07a5f" />
      <M p={[0, 1.0, -0.45]} s={[3.8, 0.9, 0.25]} c="#e07a5f" />
      {[-1.95, 1.95].map((x) => <M key={x} p={[x, 0.7, 0]} s={[0.25, 0.7, 1.1]} c="#c96a50" />)}
    </group>
    <M p={[-3.4, 2.8, -3.85]} s={[1.6, 1.1, 0.05]} c="#ffd166" /><M p={[3.2, 2.6, -3.85]} s={[1.2, 1.5, 0.05]} c="#118ab2" />
    <group position={[5.2, 0, -2.6]}>
      <mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.3, 0.25, 0.7, 10]} /><meshStandardMaterial color="#f4f1ea" /></mesh>
      <mesh position={[0, 1.2, 0]}><icosahedronGeometry args={[0.7, 0]} /><meshStandardMaterial color="#3f8f4f" {...flat} /></mesh>
    </group>
    <group position={[-5, 0, -3]}>
      <mesh position={[0, 1.6, 0]}><cylinderGeometry args={[0.04, 0.04, 3.2, 6]} /><meshStandardMaterial color="#333" /></mesh>
      <mesh position={[0, 3.2, 0]}><coneGeometry args={[0.45, 0.5, 12, 1, true]} /><meshStandardMaterial color="#fff2c7" emissive="#ffd977" emissiveIntensity={0.6} side={2} /></mesh>
    </group>
  </Room>
);

export const CafeSet: React.FC = () => (
  <Room wall="#e8d3b9" floor="#6f4e37">
    <M p={[0, 0.55, -3.1]} s={[9, 1.1, 1.0]} c="#3b2a22" />
    <M p={[0, 1.13, -3.1]} s={[9.2, 0.08, 1.1]} c="#c9a173" />
    {Array.from({ length: 6 }).map((_, i) => <M key={i} p={[-4 + i * 1.6, 3.2, -3.85]} s={[1.2, 0.8, 0.04]} c={["#2a9d8f", "#e9c46a", "#f4a261", "#e76f51", "#264653", "#8ab17d"][i]} />)}
    {[-3, 3].map((x) => (
      <group key={x} position={[x, 0, 0.5]}>
        <mesh position={[0, 0.75, 0]}><cylinderGeometry args={[0.6, 0.6, 0.06, 16]} /><meshStandardMaterial color="#f4f1ea" /></mesh>
        <mesh position={[0, 0.37, 0]}><cylinderGeometry args={[0.06, 0.06, 0.74, 8]} /><meshStandardMaterial color="#333" /></mesh>
      </group>
    ))}
    {[-2.5, 0, 2.5].map((x) => <mesh key={"p" + x} position={[x, 4.5, -1]}><sphereGeometry args={[0.25, 10, 8]} /><meshStandardMaterial color="#fff2c7" emissive="#ffcf6b" emissiveIntensity={1.2} /></mesh>)}
  </Room>
);

export const SETS_NEW = ["park", "city", "snow", "forest", "mountain", "rooftop", "supermarket", "classroom", "gym", "living", "cafe"] as const;
export const INDOOR = new Set(["room", "office", "kitchen", "bed", "supermarket", "classroom", "gym", "living", "cafe"]);
// default time of day per set (override per scene with "time")
export const DEFAULT_TIME: Record<string, TimeOfDay> = {
  coast: "golden", park: "day", city: "overcast", snow: "day", forest: "morning", mountain: "golden",
  rooftop: "night", street: "day", field: "day", desert: "golden", beach: "day", tracks: "day", night: "night",
};
