# usage: python3 scripts/frame_stills_long.py episodes/<id>-L1.json <outdir>  (one framing still per scene, long-form)
import json, sys, subprocess, os
ep = json.load(open(sys.argv[1])); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
base = json.load(open('build/2026-11-29-L1.props.json'))
sc = []
for s in ep['scenes']:
    s = dict(s); s.pop('audio', None); s['durationInFrames'] = 150; sc.append(s)
base['scenes'] = sc
for k in ('title', 'id'):
    if k in ep: base[k] = ep[k]
pf = os.path.abspath(f"{out}/props.json"); json.dump(base, open(pf, 'w'), ensure_ascii=False)
for i in range(len(sc)):
    f = i * 150 + 110
    subprocess.run(["npx", "remotion", "still", "src/index.ts", "Story", f"{out}/s{i:02d}.png", f"--props={pf}",
                    f"--frame={f}", "--gl=swangle", "--scale=0.25", "--log=error"], check=True)
print("done", len(sc))
