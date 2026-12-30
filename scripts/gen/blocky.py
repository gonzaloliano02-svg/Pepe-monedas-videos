# Blocky animated characters (owner 2026-12-29): everyone (Pepe too) is a box-shaped character and
# the story is told WHILE they move: walk-and-talk, run, jump, fly. Use after exec'ing gen26.py:
#   exec(open('scripts/gen/blocky.py').read())
# Then build scenes with sc(...) as usual and wrap the episode with bstory(...) instead of story(...).
# bstory sets lp.blocky on every scene and, if nobody in a scene moves, makes the first actor walk
# towards the camera while talking, with a tracking camera and a cut halfway (a cut every ~2 s).

MOTION_KEYS = ('path', 'to', 'fly', 'jumps', 'jump', 'dance', 'cheer', 'wave', 'scared', 'fall', 'spin', 'lie', 'squash')

def est_dur(n):
    return max(1.6, len(n) / 14.5)

def walk(w, a, b, t0=0.0, t1=None, **k):
    """Walk from a=[x,z] through b (one waypoint [x,z] or a list of them) between t0..t1 s."""
    pts = b if isinstance(b[0], (list, tuple)) else [b]
    d = {'who': w, 'pos': list(a), 'path': [list(p) for p in pts], 'move': [t0, t1 if t1 is not None else t0 + 2.6], 'talk': True}
    d.update(k); return d

def run(w, a, b, t0=0.0, t1=None, **k):
    return walk(w, a, b, t0, t1 if t1 is not None else t0 + 1.6, run=True, **k)

def fly(w, a, b=None, t0=0.0, t1=3.0, h=2.2, **k):
    """Take off at t0, land at t1; with b it flies forward (superhero pose), else it hovers."""
    d = {'who': w, 'pos': list(a), 'fly': [t0, t1], 'flyH': h, 'talk': True}
    if b is not None:
        pts = b if isinstance(b[0], (list, tuple)) else [b]
        d['path'] = [list(p) for p in pts]; d['move'] = [t0 + 0.3, t1 - 0.3]
    d.update(k); return d

def hop(w, x, z=2, times=(0.4,), **k):
    d = {'who': w, 'pos': [x, z], 'jumps': list(times), 'talk': True}; d.update(k); return d

def FOLLOW(i=0, dur=3.0):
    """Tracking camera on actor i: front three-quarter, then a side cut halfway."""
    return [{'at': 0, 'from': [1.0, 2.3, 8.2], 'to': [0.8, 2.2, 7.4], 'look': [0, 1.3, 0], 'fov': 46, 'follow': i},
            {'at': round(dur * 0.5, 2), 'from': [6.2, 2.1, 2.6], 'to': [5.8, 2.0, 2.3], 'look': [0, 1.25, 0], 'fov': 44, 'follow': i}]

def FOLLOW_UP(i=0):
    """For flying: camera below and ahead, looking up at the actor."""
    return [{'at': 0, 'from': [1.6, 0.4, 8.0], 'to': [1.3, 0.6, 7.2], 'look': [0, 1.8, 0], 'fov': 50, 'follow': i}]

def moves(c):
    return any(k in c for k in MOTION_KEYS)

def animate(scene):
    lp = scene['lp']; lp['blocky'] = True
    cast = lp.get('cast') or []
    if not cast or any(moves(c) for c in cast):
        return scene
    if len(cast) > 2:  # crowd: everyone reacts (staggered hops / cheers / waves), gestures while talking
        d = est_dur(scene['narration'])
        for j, c in enumerate(cast):
            r = j % 3
            if r == 0: c['jumps'] = [round(0.3 + j * 0.25, 2), round(d * 0.6 + j * 0.2, 2)]
            elif r == 1: c['cheer'] = [round(0.2 + j * 0.2, 2), round(min(d, 0.2 + j * 0.2 + 1.6), 2)]
            else: c['wave'] = [round(0.4 + j * 0.15, 2), round(min(d, 2.0 + j * 0.15), 2)]
        return scene
    d = est_dur(scene['narration'])
    c = cast[0]; x, z = c.get('pos', [0, 2])
    c['pos'] = [x - 0.4, z - 2.6]; c['path'] = [[x + 0.3, z]]; c['move'] = [0, d]; c.setdefault('talk', True)
    c.pop('rot', None)
    for o in cast[1:]:  # the other one walks alongside
        ox, oz = o.get('pos', [x + 1.4, z])
        o['pos'] = [ox - 0.4, oz - 2.6]; o['path'] = [[ox + 0.3, oz]]; o['move'] = [0, d]; o.pop('rot', None)
    lp['shots'] = FOLLOW(0, d)
    # objects placed around the actor would be left behind: keep them only when static props are wanted
    return scene

def bstory(id_, title, desc, tags, scenes):
    e = story(id_, title, desc, tags, [animate(s) for s in scenes]); return e
