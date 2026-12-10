import React from "react";
import { useThree } from "@react-three/fiber";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_DISPLAY, FONT_BODY } from "../theme";
import { flat } from "./LowPoly";

// "MUNDO" look (owner reference 2026-12-10, "quiero que los vídeos sean como este"):
// one coherent 3D world at golden hour with real shadows, wide shots where Pepe is small,
// a hard cut every ~1.5 s, sentence captions at the TOP (two lines, grey -> white as spoken,
// key words in colour), tilted pill labels with a coloured border, big number callouts,
// physical comparison props (balance scale, tape measure, sign board).

export const MundoCtx = React.createContext(false);
export const useMundo = () => React.useContext(MundoCtx);

export const MUNDO_SKY = "linear-gradient(#3d3f6e 0%, #8a6f8f 30%, #f2b07a 62%, #ffe2a8 80%)";
const KEY_COLORS = ["#4cc3ff", "#ff5e8a", "#ffd23f", "#7ee07e"];

// Every mesh casts and receives shadows (Person & co. don't set it themselves).
export const ShadowAll: React.FC = () => {
  const { scene, gl } = useThree();
  gl.shadowMap.enabled = true;
  React.useLayoutEffect(() => {
    scene.traverse((o: any) => {
      if (o.isMesh && !o.material?.transparent && o.material?.type !== "MeshBasicMaterial" && !o.castShadow) {
        o.castShadow = true;
        o.receiveShadow = true;
        if (o.material) o.material.needsUpdate = true;
      }
    });
  });
  return null;
};

export const MundoLights: React.FC = () => (
  <>
    <ambientLight intensity={0.45} color="#ffe9d6" />
    <hemisphereLight args={["#b9b4ff", "#8a7a55", 0.55]} />
    <directionalLight
      position={[-14, 9, -10]}
      intensity={2.6}
      color="#ffc98a"
      castShadow
      shadow-mapSize-width={2048}
      shadow-mapSize-height={2048}
      shadow-camera-left={-25}
      shadow-camera-right={25}
      shadow-camera-top={25}
      shadow-camera-bottom={-25}
      shadow-camera-near={1}
      shadow-camera-far={80}
      shadow-bias={-0.0004}
    />
    <directionalLight position={[6, 5, 8]} intensity={1.1} color="#dfe4ff" />
    <fog attach="fog" args={["#f2c39a", 30, 110]} />
  </>
);

// ---------- top captions ----------
// The whole sentence chunk (max ~2 lines) sits at the top; spoken words turn white,
// words listed in `keys` turn a colour. Chunks break on punctuation or ~7 words.
const norm = (w: string) => w.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ]/g, "");

export const TopCaptions: React.FC<{ text: string; words?: { w: string; t: number }[]; keys?: string[] }> = ({ text, words: timed, keys = [] }) => {
  const frame = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const words = timed?.length ? timed.map((x) => x.w) : text.split(/\s+/).filter(Boolean);
  const weights = words.map((w) => w.length + 2);
  const total = weights.reduce((a, b) => a + b, 0);
  const speechEnd = durationInFrames - Math.round(0.35 * fps);
  let acc = 0;
  const starts = timed?.length ? timed.map((x) => x.t * fps) : weights.map((w) => { const s = (acc / total) * speechEnd; acc += w; return s; });
  // chunking
  const chunks: number[][] = [];
  let cur: number[] = [];
  let len = 0;
  words.forEach((w, i) => {
    cur.push(i);
    len += w.length + 1;
    const end = /[.,;:?!…]$/.test(w);
    if ((end && cur.length >= 3) || len > 38) { chunks.push(cur); cur = []; len = 0; }
  });
  if (cur.length) chunks.push(cur);
  let ci = 0;
  chunks.forEach((c, i) => { if (frame >= starts[c[0]] - 2) ci = i; });
  const keyset = new Set(keys.map(norm));
  let kc = 0;
  const colorOf: Record<number, string> = {};
  words.forEach((w, i) => { if (keyset.has(norm(w))) colorOf[i] = KEY_COLORS[kc++ % KEY_COLORS.length]; });
  const chunk = chunks[ci] ?? [];
  return (
    <div style={{ position: "absolute", top: 205, left: 60, right: 60, textAlign: "center", fontFamily: FONT_DISPLAY, fontSize: 74, lineHeight: 1.12, letterSpacing: -1,
      textShadow: "0 4px 0 rgba(0,0,0,0.55), 0 0 30px rgba(0,0,0,0.45)" }}>
      {chunk.map((idx) => {
        const said = frame >= starts[idx];
        const pop = spring({ frame: frame - starts[idx], fps, config: { damping: 14, stiffness: 260 } });
        const col = said ? colorOf[idx] ?? "#ffffff" : "rgba(255,255,255,0.42)";
        return (
          <React.Fragment key={idx}>
            <span style={{ display: "inline-block", color: col, transform: `translateY(${said ? (1 - pop) * 8 : 0}px)` }}>{words[idx]}</span>{" "}
          </React.Fragment>
        );
      })}
    </div>
  );
};

// ---------- overlays ----------
const useIn = (at: number) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return { f, fps, s: spring({ frame: f - at * fps, fps, config: { damping: 10, stiffness: 170 } }), on: f >= at * fps };
};

// tilted pill label with a coloured border, e.g. "BALLENA AZUL"
export const Tag: React.FC<{ text: string; at: number; x?: number; y?: number; color?: string; tilt?: number }> = ({ text, at, x = 540, y = 1250, color = "#4cc3ff", tilt = -5 }) => {
  const { s, on } = useIn(at);
  if (!on) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s}) rotate(${tilt}deg)` }}>
      <div style={{ fontFamily: FONT_DISPLAY, fontSize: text.length > 14 ? 62 : 76, color: "#fff", whiteSpace: "nowrap", padding: "10px 34px", borderRadius: 22,
        background: "rgba(28,30,48,0.88)", border: `7px solid ${color}`, boxShadow: `0 0 26px ${color}88, 0 10px 0 rgba(0,0,0,0.35)`, letterSpacing: 1,
        textShadow: "0 3px 0 rgba(0,0,0,0.4)" }}>{text}</div>
    </div>
  );
};

// big number + unit, e.g. "147 TONELADAS" (counts up)
export const BigNum: React.FC<{ value: number; unit: string; at: number; x?: number; y?: number; color?: string; dur?: number; decimals?: number }> = ({ value, unit, at, x = 540, y = 1300, color = "#ff5e8a", dur = 0.7, decimals = 0 }) => {
  const { f, fps, s, on } = useIn(at);
  if (!on) return null;
  const v = interpolate(f, [at * fps, (at + dur) * fps], [0, value], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const txt = v.toLocaleString("es-ES", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${s}) rotate(-3deg)` }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 18, padding: "6px 36px 12px", borderRadius: 24, background: "rgba(28,30,48,0.9)", border: `7px solid ${color}`, boxShadow: `0 0 26px ${color}88` }}>
        <span style={{ fontFamily: FONT_DISPLAY, fontSize: 130, color, lineHeight: 1 }}>{txt}</span>
        <span style={{ fontFamily: FONT_BODY, fontSize: 46, color: "#fff", textTransform: "uppercase", letterSpacing: 1 }}>{unit}</span>
      </div>
    </div>
  );
};

// ---------- props ----------
const M: React.FC<{ p: [number, number, number]; s: [number, number, number]; c: string; r?: [number, number, number] }> = ({ p, s, c, r = [0, 0, 0] }) => (
  <mesh position={p} rotation={r}><boxGeometry args={s} /><meshStandardMaterial color={c} {...flat} /></mesh>
);

// golden balance scale; tilt -1..1 (positive = left pan down); left/right items rendered by caller via children slots
export const Balance: React.FC<{ tilt: number; left?: React.ReactNode; right?: React.ReactNode }> = ({ tilt, left, right }) => {
  const a = tilt * 0.35;
  const gold = "#d9a83a";
  const pan = (side: number, item?: React.ReactNode) => {
    const x = side * 2.1 * Math.cos(a);
    const y = 4.2 - side * 2.1 * Math.sin(a);
    return (
      <group position={[x, y, 0]}>
        {[[-0.6, 0], [0.6, 0]].map(([dx], i) => (
          <mesh key={i} position={[dx / 2, -0.75, 0]} rotation={[0, 0, (dx > 0 ? -1 : 1) * 0.38]}><cylinderGeometry args={[0.02, 0.02, 1.6, 4]} /><meshStandardMaterial color="#8a6a2a" /></mesh>
        ))}
        <mesh position={[0, -1.5, 0]}><cylinderGeometry args={[0.95, 0.7, 0.12, 16]} /><meshStandardMaterial color={gold} metalness={0.5} roughness={0.35} /></mesh>
        <group position={[0, -1.44, 0]}>{item}</group>
      </group>
    );
  };
  return (
    <group>
      <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[1.2, 1.4, 0.24, 16]} /><meshStandardMaterial color={gold} metalness={0.5} roughness={0.35} /></mesh>
      <mesh position={[0, 2.2, 0]}><cylinderGeometry args={[0.13, 0.17, 4.2, 10]} /><meshStandardMaterial color={gold} metalness={0.5} roughness={0.35} /></mesh>
      <mesh position={[0, 4.55, 0]}><coneGeometry args={[0.12, 0.6, 6]} /><meshStandardMaterial color="#c0392b" /></mesh>
      <group position={[0, 4.2, 0]} rotation={[0, 0, -a]}>
        <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.09, 0.09, 4.4, 8]} /><meshStandardMaterial color={gold} metalness={0.5} roughness={0.35} /></mesh>
      </group>
      {pan(-1, left)}
      {pan(1, right)}
    </group>
  );
};

// yellow tape measure that unrolls to `len` metres (in world units = metres) with ticks every metre
export const Tape: React.FC<{ len: number; k: number }> = ({ len, k }) => {
  const L = Math.max(0.01, len * k);
  return (
    <group>
      <M p={[-0.35, 0, 0]} s={[0.7, 0.7, 0.5]} c="#d62828" />
      <M p={[L / 2, 0, 0]} s={[L, 0.32, 0.04]} c="#ffd23f" />
      {Array.from({ length: Math.floor(L) + 1 }).map((_, i) => (
        <M key={i} p={[i, 0.08, 0.03]} s={[0.04, i % 5 === 0 ? 0.2 : 0.1, 0.01]} c="#111" />
      ))}
    </group>
  );
};

// chalk sign board on legs ("HOY / JUEVES")
export const SignBoard: React.FC = () => (
  <group>
    <M p={[0, 1.2, 0]} s={[1.5, 2.0, 0.1]} c="#6b3f22" />
    <M p={[0, 1.2, 0.06]} s={[1.3, 1.8, 0.02]} c="#1f2420" />
    <M p={[-0.6, 0.15, -0.3]} s={[0.08, 0.3, 0.6]} c="#6b3f22" />
    <M p={[0.6, 0.15, -0.3]} s={[0.08, 0.3, 0.6]} c="#6b3f22" />
  </group>
);

export const CafeTable: React.FC = () => (
  <group>
    <mesh position={[0, 1.0, 0]}><cylinderGeometry args={[0.8, 0.8, 0.06, 20]} /><meshStandardMaterial color="#f3f0ea" {...flat} /></mesh>
    <mesh position={[0, 0.5, 0]}><cylinderGeometry args={[0.06, 0.06, 1, 8]} /><meshStandardMaterial color="#222" /></mesh>
    <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.45, 0.45, 0.06, 12]} /><meshStandardMaterial color="#222" /></mesh>
  </group>
);

export const Chair: React.FC<{ color?: string }> = ({ color = "#e0b341" }) => (
  <group>
    <M p={[0, 0.6, 0]} s={[0.7, 0.08, 0.7]} c={color} />
    <M p={[0, 1.05, -0.33]} s={[0.7, 0.85, 0.08]} c={color} />
    {[[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]].map(([x, z], i) => <M key={i} p={[x, 0.3, z]} s={[0.06, 0.6, 0.06]} c="#333" />)}
  </group>
);

export const Lighthouse: React.FC = () => (
  <group>
    <mesh position={[0, 4, 0]}><cylinderGeometry args={[1.0, 1.35, 8, 10]} /><meshStandardMaterial color="#b9b2a5" {...flat} /></mesh>
    <mesh position={[0, 8.4, 0]}><cylinderGeometry args={[1.25, 1.25, 0.25, 10]} /><meshStandardMaterial color="#555" /></mesh>
    <mesh position={[0, 9.1, 0]}><cylinderGeometry args={[0.8, 0.8, 1.2, 10]} /><meshStandardMaterial color="#fff6c8" emissive="#ffe28a" emissiveIntensity={0.6} /></mesh>
    <mesh position={[0, 10.0, 0]}><coneGeometry args={[0.95, 0.8, 10]} /><meshStandardMaterial color="#3a3a3a" {...flat} /></mesh>
    <M p={[0, 1.6, 3.2]} s={[7, 3.2, 4]} c="#a59e90" />
    <M p={[0, 3.3, 3.2]} s={[7.2, 0.2, 4.2]} c="#7d776b" />
    {[-2.5, -1.2, 1.2, 2.5].map((x) => <M key={x} p={[x, 1.9, 5.22]} s={[0.6, 1.1, 0.05]} c="#2a2a2a" />)}
  </group>
);

// coast set: grass headland, stone plaza, sea to the horizon
export const CoastSet: React.FC = () => (
  <>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.6, -60]}><planeGeometry args={[600, 400]} /><meshStandardMaterial color="#2e6e8e" roughness={0.3} metalness={0.2} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2]}><circleGeometry args={[24, 20]} /><meshStandardMaterial color="#6f9a4a" {...flat} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 2]}><planeGeometry args={[14, 18]} /><meshStandardMaterial color="#cfc6b4" {...flat} /></mesh>
    {Array.from({ length: 14 }).map((_, i) => {
      const r = (k: number) => Math.abs(Math.sin(i * 33.7 + k * 9.1));
      return <mesh key={i} position={[-20 + r(1) * 40, 0.1, -12 - r(2) * 12]}><dodecahedronGeometry args={[0.5 + r(3) * 1.2, 0]} /><meshStandardMaterial color="#8d8a84" {...flat} /></mesh>;
    })}
  </>
);

// low-poly hippo, ~4.2 m long, ~1.6 m tall; mouth 0..1 opens the jaw ~70°; run = gait phase
export const Hippo: React.FC<{ mouth?: number; run?: number }> = ({ mouth = 0, run }) => {
  const skin = "#8e7f93", belly = "#c8a5a8", pink = "#e58f9d";
  const leg = (x: number, z: number, ph: number) => (
    <mesh position={[x, 0.45, z]} rotation={[run !== undefined ? Math.sin(run + ph) * 0.5 : 0, 0, 0]}>
      <cylinderGeometry args={[0.32, 0.28, 0.9, 7]} /><meshStandardMaterial color={skin} {...flat} />
    </mesh>
  );
  const jaw = mouth * 1.2;
  const bob = run !== undefined ? Math.abs(Math.sin(run)) * 0.12 : 0;
  return (
    <group position={[0, bob, 0]}>
      <mesh position={[0, 1.35, 0]} scale={[1.15, 0.95, 2.0]}><icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color={skin} {...flat} /></mesh>
      <mesh position={[0, 1.0, 0]} scale={[1.0, 0.6, 1.7]}><icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color={belly} {...flat} /></mesh>
      {leg(-0.65, 1.1, 0)}{leg(0.65, 1.1, Math.PI)}{leg(-0.65, -1.1, Math.PI)}{leg(0.65, -1.1, 0)}
      <mesh position={[0, 1.2, -2.05]} rotation={[0.5, 0, 0]}><coneGeometry args={[0.15, 0.6, 5]} /><meshStandardMaterial color={skin} {...flat} /></mesh>
      {/* head */}
      <group position={[0, 1.75, 2.0]}>
        <mesh scale={[0.85, 0.7, 0.8]}><icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color={skin} {...flat} /></mesh>
        {[-0.45, 0.45].map((x) => (
          <group key={x}>
            <mesh position={[x, 0.55, 0.25]}><sphereGeometry args={[0.2, 8, 6]} /><meshStandardMaterial color="#fff" /></mesh>
            <mesh position={[x, 0.57, 0.43]}><sphereGeometry args={[0.09, 6, 6]} /><meshStandardMaterial color="#111" /></mesh>
            <mesh position={[x * 1.15, 0.7, -0.25]}><sphereGeometry args={[0.15, 6, 5]} /><meshStandardMaterial color={pink} {...flat} /></mesh>
          </group>
        ))}
        {/* upper snout rotates up */}
        <group position={[0, -0.05, 0.4]} rotation={[-jaw * 0.6, 0, 0]}>
          <mesh position={[0, 0.05, 0.75]} scale={[0.95, 0.45, 0.85]}><icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color={skin} {...flat} /></mesh>
          {[-0.3, 0.3].map((x) => <mesh key={x} position={[x, 0.42, 1.25]}><sphereGeometry args={[0.07, 5, 5]} /><meshStandardMaterial color="#3a2f3d" /></mesh>)}
          {mouth > 0.05 && [-0.55, 0.55].map((x) => <mesh key={x} position={[x, -0.3, 1.2]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.08, 0.35, 5]} /><meshStandardMaterial color="#fffbe8" /></mesh>)}
        </group>
        {/* lower jaw rotates down */}
        <group position={[0, -0.3, 0.4]} rotation={[jaw * 0.4, 0, 0]}>
          <mesh position={[0, -0.05, 0.7]} scale={[0.9, 0.3, 0.8]}><icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color={skin} {...flat} /></mesh>
          {mouth > 0.05 && <mesh position={[0, 0.2, 0.65]} scale={[0.75, 0.12, 0.65]}><sphereGeometry args={[1, 10, 6]} /><meshStandardMaterial color={pink} /></mesh>}
          {mouth > 0.05 && [-0.55, 0.55].map((x) => <mesh key={x} position={[x, 0.35, 1.2]}><coneGeometry args={[0.1, 0.55, 5]} /><meshStandardMaterial color="#fffbe8" /></mesh>)}
        </group>
      </group>
    </group>
  );
};

// plate with a pile of green leaves (cilantro)
export const Plate: React.FC<{ leaves?: string }> = ({ leaves = "#3f9b3a" }) => (
  <group>
    <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.32, 0.28, 0.04, 16]} /><meshStandardMaterial color="#ffffff" /></mesh>
    {Array.from({ length: 9 }).map((_, i) => (
      <mesh key={i} position={[Math.cos(i * 2.4) * 0.13 * (i % 3), 0.07 + (i % 3) * 0.02, Math.sin(i * 2.4) * 0.13 * (i % 3)]} rotation={[0.5 * i, i, 0]}>
        <tetrahedronGeometry args={[0.07, 0]} /><meshStandardMaterial color={leaves} {...flat} />
      </mesh>
    ))}
  </group>
);
