#!/usr/bin/env python3
"""Import a vidIQ voiceover (vidiq_voiceover_generate with scriptLines) into episodes.

Usage: python3 scripts/vidiq_voice_import.py result.json <episode-id> [<episode-id> ...]
  result.json = the tool's "result" object ({"lines": [{"index", "audioUrl"}, ...]}).
The lines must be in episode order, scene by scene (all scenes of the first id, then the next...).
Writes public/episodes/<id>/s<i>.wav (44.1 kHz mono, trimmed silence at both ends) and sets "voice": "vidiq"
in episodes/<id>.json. Needs assets.vidiq.com reachable.
"""
import json, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
res = json.loads(Path(sys.argv[1]).read_text())
lines = sorted(res["lines"], key=lambda l: l["index"])
k = 0
for eid in sys.argv[2:]:
    ep_path = ROOT / "episodes" / f"{eid}.json"
    ep = json.loads(ep_path.read_text())
    adir = ROOT / "public" / "episodes" / eid
    adir.mkdir(parents=True, exist_ok=True)
    for i, sc in enumerate(ep["scenes"]):
        url = lines[k]["audioUrl"]; k += 1
        mp3 = adir / f"s{i}.vidiq.mp3"
        subprocess.run(["curl", "-sSfL", "-o", str(mp3), url], check=True)
        trim = "silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mp3), "-af", trim, "-ar", "44100", "-ac", "1",
                        "-sample_fmt", "s16", str(adir / f"s{i}.wav")], check=True)
        mp3.unlink()
        print(eid, i, sc["narration"][:50])
    ep["voice"] = "vidiq"
    ep_path.write_text(json.dumps(ep, ensure_ascii=False, indent=2))
if k != len(lines):
    sys.exit(f"WARNING: used {k} of {len(lines)} lines")
