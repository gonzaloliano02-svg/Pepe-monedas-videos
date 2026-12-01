# usage: python3 scripts/frame_stills_short.py episodes/<id>.json <outdir>  (one framing still per scene, vertical Short)
import json, sys, subprocess, os
ep = json.load(open(sys.argv[1])); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
base = json.load(open('build/2026-11-28-b.props.json'))
sc = []
for s in ep['scenes']:
    s = dict(s); s.pop('audio', None); s['durationInFrames'] = 96; sc.append(s)
base['scenes'] = sc
for k in ('title', 'id'):
    if k in ep: base[k] = ep[k]
pf = os.path.abspath(f"{out}/props.json"); json.dump(base, open(pf, 'w'), ensure_ascii=False)
for i in range(len(sc)):
    f = i * 96 + 70
    subprocess.run(["npx", "remotion", "still", "src/index.ts", "StoryV", f"{out}/s{i:02d}.png", f"--props={pf}",
                    f"--frame={f}", "--gl=swangle", "--scale=0.25", "--log=error"], check=True)
print("done", len(sc))
