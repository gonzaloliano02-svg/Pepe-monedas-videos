import React from "react";

// Blocky characters (owner 2026-12-29: "que sean todos igual de forma, cuadrados… con animación,
// que las historias se vayan contando mientras andan, saltan, vuelan"). Original design: box head,
// box torso, box limbs on shoulder/hip pivots. Every pose is procedural.
// Same height as Person (~2.4 units, feet at y=0, facing +z).

export type BlockyPose = {
  walk?: number; // phase (radians) while walking
  run?: boolean; // bigger, faster swing + lean
  fly?: number; // 0..1 flying pose blend
  flyMove?: boolean; // flying forward (superhero lean) vs hovering
  jump?: number; // 0..1 inside a jump (0 = takeoff/landing)
  cheer?: number; // 0..1 both arms up
  wave?: number; // 0..1 right arm raised waving
  armUp?: number; // 0..1 right arm held forward
  scared?: number; // 0..1 arms up in fright
  talk?: boolean; // hand gestures while speaking
  dance?: { k: number; t: number; style: number };
  fall?: number; // 0..1 fallen on the back
  t: number; // seconds (idle motion)
  seed: number;
};

export type BlockyProps = {
  skin?: string; shirt?: string; pants?: string; glasses?: boolean; hair?: string | null;
  blink?: number; look?: [number, number]; brows?: number; mouth?: number; headYaw?: number;
  pose: BlockyPose; bodyless?: boolean; longHair?: boolean; bun?: boolean;
};

const mat = (c: string) => <meshStandardMaterial color={c} roughness={0.75} />;
const Box: React.FC<{ s: [number, number, number]; p?: [number, number, number]; c: string; r?: [number, number, number] }> = ({ s, p = [0, 0, 0], c, r }) => (
  <mesh position={p} rotation={r} castShadow receiveShadow>
    <boxGeometry args={s} />
    {mat(c)}
  </mesh>
);

const H = 0.56; // head cube
const darker = (hex: string, k = 0.72) => {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => ch(v).toString(16).padStart(2, "0")).join("")}`;
};

const Head: React.FC<BlockyProps> = ({ skin = "#e9b48f", hair = null, glasses = false, blink = 0, look = [0, 0], brows = 0, mouth = 0, longHair, bun }) => {
  const z = H / 2 + 0.003;
  const ex = look[0] * 0.035, ey = 0.05 + look[1] * 0.03;
  const eyeH = 0.12 * (1 - blink * 0.9);
  return (
    <group>
      <Box s={[H, H, H]} c={skin} />
      {/* eyes */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 0.12 + ex, ey, z]}>
          <mesh><planeGeometry args={[0.085, eyeH]} /><meshBasicMaterial color="#141414" /></mesh>
          {blink < 0.5 && <mesh position={[0.017, 0.025, 0.001]}><planeGeometry args={[0.025, 0.025]} /><meshBasicMaterial color="#ffffff" /></mesh>}
        </group>
      ))}
      {/* brows: -1 angry, 1 surprised */}
      {[-1, 1].map((s) => (
        <mesh key={`b${s}`} position={[s * 0.12, 0.15 + brows * 0.03, z]} rotation={[0, 0, -s * brows * 0.35]}>
          <planeGeometry args={[0.12, 0.028]} /><meshBasicMaterial color={hair ?? "#3a2a20"} />
        </mesh>
      ))}
      {/* mouth: smile when closed, open box when talking */}
      {mouth > 0.08 ? (
        <mesh position={[0, -0.13, z]}><planeGeometry args={[0.15, 0.03 + mouth * 0.1]} /><meshBasicMaterial color="#5a1a1a" /></mesh>
      ) : (
        <group position={[0, -0.12, z]}>
          <mesh><planeGeometry args={[0.13, 0.026]} /><meshBasicMaterial color="#3a1a1a" /></mesh>
          {[-1, 1].map((s) => <mesh key={s} position={[s * 0.072, 0.016, 0]} rotation={[0, 0, s * 0.7]}><planeGeometry args={[0.045, 0.024]} /><meshBasicMaterial color="#3a1a1a" /></mesh>)}
        </group>
      )}
      {/* glasses: square frames */}
      {glasses && (
        <group position={[0, ey, z + 0.012]}>
          {[-1, 1].map((s) => (
            <group key={s} position={[s * 0.12, 0, 0]}>
              {[[0, 0.085, 0.19, 0.025], [0, -0.085, 0.19, 0.025], [-0.085, 0, 0.025, 0.19], [0.085, 0, 0.025, 0.19]].map(([x, y, w, h], i) => (
                <mesh key={i} position={[x, y, 0]}><planeGeometry args={[w, h]} /><meshBasicMaterial color="#111" /></mesh>
              ))}
            </group>
          ))}
          <mesh><planeGeometry args={[0.06, 0.022]} /><meshBasicMaterial color="#111" /></mesh>
        </group>
      )}
      {hair && (
        <>
          <Box s={[H + 0.04, 0.17, H + 0.04]} p={[0, H / 2 - 0.05, 0]} c={hair} />
          <Box s={[H + 0.04, H * 0.62, 0.08]} p={[0, 0.08, -H / 2 - 0.01]} c={hair} />
          {longHair && <Box s={[H + 0.06, 0.62, 0.12]} p={[0, -0.2, -H / 2 - 0.03]} c={hair} />}
          {bun && <Box s={[0.22, 0.22, 0.22]} p={[0, H / 2 + 0.12, -0.12]} c={hair} />}
        </>
      )}
    </group>
  );
};

export const Blocky: React.FC<BlockyProps> = (props) => {
  const { skin = "#e9b48f", shirt = "#2f7fd6", pants = "#2b2f3a", headYaw = 0, pose, bodyless } = props;
  const { t, seed } = pose;
  if (bodyless) return <group position={[0, 2.08, 0]} rotation={[0, headYaw, 0]}><Head {...props} /></group>;

  const fly = pose.fly ?? 0;
  const jump = pose.jump ?? 0;
  const dance = pose.dance;
  const amp = pose.walk === undefined ? 0 : pose.run ? 1.15 : 0.7;
  const sw = pose.walk === undefined ? 0 : Math.sin(pose.walk) * amp;
  // idle: breathing + tiny sway, desynced per character
  const breathe = Math.sin(t * 2.2 + seed) * 0.012;
  const idleArm = Math.sin(t * 1.6 + seed * 1.7) * 0.05;
  // talking gestures (alternating hands)
  const g = pose.talk && !pose.walk ? Math.max(0, Math.sin(t * 3.1 + seed)) : 0;
  const g2 = pose.talk && !pose.walk ? Math.max(0, Math.sin(t * 2.3 + seed + 2)) : 0;

  let armR = { x: -sw + idleArm - g * 0.9, z: -0.06 - g * 0.15 };
  let armL = { x: sw - idleArm - g2 * 0.6, z: 0.06 + g2 * 0.12 };
  let legR = { x: sw, z: 0 };
  let legL = { x: -sw, z: 0 };
  let bodyPitch = pose.run && pose.walk !== undefined ? 0.22 : 0;
  let bodyYaw = 0, bodyRoll = 0, bob = pose.walk !== undefined ? Math.abs(Math.sin(pose.walk)) * (pose.run ? 0.1 : 0.05) : breathe;

  const mix = (a: { x: number; z: number }, b: { x: number; z: number }, k: number) => ({ x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k });

  if (pose.armUp) armR = mix(armR, { x: -1.45, z: -0.1 }, pose.armUp);
  if (pose.wave) armR = mix(armR, { x: -0.2, z: -2.6 + Math.sin(t * 14) * 0.35 }, pose.wave);
  if (pose.cheer) {
    const p = Math.sin(t * 9) * 0.15;
    armR = mix(armR, { x: -0.15, z: -2.75 + p }, pose.cheer);
    armL = mix(armL, { x: -0.15, z: 2.75 - p }, pose.cheer);
  }
  if (pose.scared) {
    armR = mix(armR, { x: -0.6, z: -2.3 }, pose.scared);
    armL = mix(armL, { x: -0.6, z: 2.3 }, pose.scared);
  }
  if (jump > 0) {
    // arms fly up, knees (legs) tuck forward
    const k = Math.sin(jump * Math.PI);
    armR = mix(armR, { x: -0.3, z: -2.5 }, k);
    armL = mix(armL, { x: -0.3, z: 2.5 }, k);
    legR = mix(legR, { x: -0.7, z: 0 }, k);
    legL = mix(legL, { x: -0.4, z: 0 }, k);
  }
  if (fly > 0) {
    const fl = Math.sin(t * 6 + seed) * 0.08;
    if (pose.flyMove) {
      // superhero: lean into the direction, right fist forward, legs trailing
      armR = mix(armR, { x: -2.9, z: -0.05 }, fly);
      armL = mix(armL, { x: 0.35, z: 0.25 }, fly);
      legR = mix(legR, { x: 0.25 + fl, z: 0 }, fly);
      legL = mix(legL, { x: 0.4 - fl, z: 0 }, fly);
      bodyPitch += 1.15 * fly;
    } else {
      // hovering: arms out, legs dangling and kicking softly
      armR = mix(armR, { x: -0.2, z: -1.2 + fl }, fly);
      armL = mix(armL, { x: -0.2, z: 1.2 - fl }, fly);
      legR = mix(legR, { x: 0.15 + fl * 2, z: 0.05 }, fly);
      legL = mix(legL, { x: 0.15 - fl * 2, z: -0.05 }, fly);
    }
  }
  if (dance && dance.k > 0) {
    const d = dance.t, k = dance.k, b = Math.sin(d * 8);
    const st = dance.style % 4;
    const pose4 = [
      { r: { x: -0.1, z: -2.6 - b * 0.3 }, l: { x: -0.1, z: 2.6 + b * 0.3 }, yaw: 0, roll: b * 0.08 }, // raise the roof
      { r: { x: -0.9, z: -0.6 }, l: { x: -0.9, z: 0.6 }, yaw: b * 0.5, roll: 0 }, // twist
      { r: { x: 0, z: b > 0 ? -2.7 : -0.4 }, l: { x: -0.2, z: 0.5 }, yaw: 0, roll: b * 0.12 }, // disco
      { r: { x: Math.round(b) * -1.5, z: 0 }, l: { x: Math.round(-b) * -1.5, z: 0 }, yaw: Math.round(Math.sin(d * 4)) * 0.4, roll: 0 }, // robot
    ][st];
    armR = mix(armR, pose4.r, k); armL = mix(armL, pose4.l, k);
    bodyYaw += pose4.yaw * k; bodyRoll += pose4.roll * k;
    bob += Math.abs(b) * 0.08 * k;
    legR = mix(legR, { x: Math.max(0, b) * -0.5, z: 0 }, k);
    legL = mix(legL, { x: Math.max(0, -b) * -0.5, z: 0 }, k);
  }
  const fall = pose.fall ?? 0;

  const legH = 0.92, torsoH = 0.9, torsoW = 0.84, depth = 0.42, limbW = 0.4;
  const hipY = legH, shY = legH + torsoH - 0.04;
  return (
    <group rotation={[-fall * 1.45, 0, 0]} position={[0, fall * 0.25, -fall * 0.9]}>
      <group position={[0, bob, 0]}>
        {/* legs on hip pivots */}
        {[[1, legR], [-1, legL]].map(([s, l]: any) => (
          <group key={s} position={[s * 0.21, hipY, 0]} rotation={[l.x + bodyPitch * 0.3, 0, l.z]}>
            <Box s={[limbW, legH - 0.12, depth * 0.95]} p={[0, -(legH - 0.12) / 2, 0]} c={pants} />
            <Box s={[limbW + 0.02, 0.13, depth + 0.06]} p={[0, -legH + 0.065, 0.03]} c={darker(pants, 0.55)} />
          </group>
        ))}
        {/* upper body pivots at the hips so leaning keeps the feet planted */}
        <group position={[0, hipY, 0]} rotation={[bodyPitch, bodyYaw, bodyRoll]}>
          <Box s={[torsoW, torsoH, depth]} p={[0, torsoH / 2, 0]} c={shirt} />
          <Box s={[torsoW + 0.01, 0.08, depth + 0.01]} p={[0, 0.04, 0]} c={darker(pants, 0.8)} />
          {[[1, armR], [-1, armL]].map(([s, a]: any) => (
            <group key={s} position={[s * (torsoW / 2 + limbW / 2), shY - hipY, 0]} rotation={[a.x, 0, -a.z]}>
              <Box s={[limbW * 0.92, 0.6, depth * 0.92]} p={[0, -0.28, 0]} c={shirt} />
              <Box s={[limbW * 0.9, 0.3, depth * 0.9]} p={[0, -0.72, 0]} c={skin} />
            </group>
          ))}
          <group position={[0, torsoH + H / 2 + 0.02, 0]} rotation={[0, props.headYaw ?? 0, 0]}>
            <Head {...props} />
          </group>
        </group>
      </group>
    </group>
  );
};

export { darker };
