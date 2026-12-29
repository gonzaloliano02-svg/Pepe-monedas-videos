# 2026-12-29 run: two retos for TikTok 12-31 (series P3 wait for votes)
import json, copy
# Reto 1: F1 de noche (sequel of best-commented reto)
f=json.load(open('episodes/2026-12-28-f1.json'))
f['id']='2026-12-31-f1noche'
f['title']='Salida de F1 de NOCHE: ¿tienes reflejos de piloto? 🏎️🌙 Pausa al apagarse'
f['description']=('Nivel 2 del reto de F1, ahora en un Gran Premio de noche. Pon pausa justo cuando se apaguen las cinco luces rojas. ¿Qué tiempo has sacado? 👇\n\n'
 'Dato real: en la Fórmula 1 las luces se apagan tras una espera aleatoria, para que nadie pueda adivinar el momento. Un piloto suele reaccionar en unas dos décimas de segundo. Si pausas antes de que se apaguen: salida nula.\n\nVídeo creado con ayuda de IA.')
f['tags']=['reto','reflejos','pon pausa','f1','formula 1','shorts']
n=["Nivel dos. Gran Premio de noche. Pon pausa justo cuando se apaguen las cinco luces.",
   "Prepárate.",
   "En la Fórmula 1 las luces se apagan tras una espera aleatoria. ¿Qué tiempo has sacado? Dímelo en comentarios."]
k=[["Nivel","noche.","pausa","luces."],["Prepárate."],["aleatoria.","tiempo","comentarios."]]
for i,s in enumerate(f['scenes']):
    s['narration']=n[i]; s['keys']=k[i]
    s['lp']['set']='city'; s['lp']['time']='night'
    for o in s['lp'].get('objects',[]): o['color']='#1e6bff'
f['scenes'][0]['lp']['overlays'][0]['text']='NIVEL 2 · DE NOCHE'
f['scenes'][2]['lp'].pop('time',None); f['scenes'][2]['lp']['time']='night'
json.dump(f,open('episodes/2026-12-31-f1noche.json','w'),ensure_ascii=False,indent=1)
# Reto 2: tarta nivel dificil (best-viewed reto, harder: slow x1.3)
t=json.load(open('episodes/2026-12-21-reto.json'))
t['id']='2026-12-31-tarta2'
t['title']='TARTA nivel DIFÍCIL: ¿la salvas antes de que toque el suelo? 🎂⏸️'
t['description']=('Pon pausa justo cuando a Pepe se le escape la tarta. Esta vez la caída va más rápida. ¿A cuántos centímetros del suelo la has salvado? 👇\n\n'
 'Dato real: desde 1,3 m un objeto tarda algo más de medio segundo en llegar al suelo en caída libre (t = √(2h/g) ≈ 0,51 s), y el tiempo de reacción medio de una persona ronda 0,2–0,25 s. Esta vez la segunda caída va solo a cámara lenta ×1,3.\n\nVídeo creado con ayuda de IA.')
t['tags']=['reto','reflejos','pon pausa','tarta','juego','shorts']
n=["La tarta otra vez, pero en nivel difícil. Esta vez cae más rápido. ¿La salvas?",
   "Pon pausa justo cuando se le escape de la mano.",
   "¿A cuántos centímetros del suelo la has salvado? Dímelo en comentarios."]
k=[["tarta","difícil.","rápido.","salvas?"],["pausa","escape","mano."],["centímetros","salvado?","comentarios."]]
for i,s in enumerate(t['scenes']):
    s['narration']=n[i]; s['keys']=k[i]
    s['lp']['set']='kitchen'; s['lp']['time']='morning'
    for o in s['lp'].get('objects',[]): o['color']='#ff7eb6'; o['scale']=0.28
t['scenes'][1]['lp']['objects'][0]['drop'][1]=1.3
t['scenes'][1]['lp']['overlays'][1]['slow']=1.3
t['scenes'][0]['lp']['overlays'].append({"kind":"tag","text":"NIVEL DIFÍCIL","at":0.2,"y":1300,"color":"#ff4d5e","tilt":-3})
json.dump(t,open('episodes/2026-12-31-tarta2.json','w'),ensure_ascii=False,indent=1)
lines=[s['narration'] for e in (f,t) for s in e['scenes']]
json.dump(lines,open('build/lines28.json','w'),ensure_ascii=False)
print(sum(map(len,lines)),'chars',len(lines),'lines')
# Reto 3: hamburguesa a VELOCIDAD REAL (no slow motion)
b=json.load(open('episodes/2026-12-20-reto.json'))
b['id']='2027-01-01-burger2'
b['title']='Hamburguesa a VELOCIDAD REAL: ¿la pillas antes del suelo? 🍔⏸️ Casi imposible'
b['description']=('Pon pausa justo cuando a Pepe se le escape la hamburguesa. Esta vez SIN cámara lenta: cae a velocidad real. ¿A cuántos centímetros del suelo la has parado? 👇\n\n'
 'Dato real: desde 1,3 m un objeto tarda algo más de medio segundo en llegar al suelo en caída libre (t = √(2h/g) ≈ 0,51 s), y el tiempo de reacción medio de una persona ronda 0,2–0,25 s. Es posible, pero hay que ser rápido.\n\nVídeo creado con ayuda de IA.')
b['tags']=['reto','reflejos','pon pausa','hamburguesa','juego','shorts']
n=["Hamburguesa a velocidad real. Sin cámara lenta. ¿La pillas antes de que toque el suelo?",
   "Pon pausa justo cuando se le escape de la mano.",
   "¿A cuántos centímetros del suelo la has parado? Dímelo en comentarios."]
k=[["velocidad","real.","lenta.","suelo?"],["pausa","escape","mano."],["centímetros","parado?","comentarios."]]
for i,s in enumerate(b['scenes']):
    s['narration']=n[i]; s['keys']=k[i]
    s['lp']['set']='beach'; s['lp']['time']='golden'
b['scenes'][1]['lp']['objects'][0]['drop'][1]=1.0
for o in b['scenes'][1]['lp']['overlays']:
    if o['kind']=='drop': o['slow']=1.0
b['scenes'][0]['lp']['overlays'].append({"kind":"tag","text":"VELOCIDAD REAL","at":0.2,"y":1300,"color":"#ff4d5e","tilt":-3})
json.dump(b,open('episodes/2027-01-01-burger2.json','w'),ensure_ascii=False,indent=1)
lines=[s['narration'] for e in (f,t,b) for s in e['scenes']]
json.dump(lines,open('build/lines28.json','w'),ensure_ascii=False)
print(sum(map(len,lines)),'chars',len(lines),'lines')
