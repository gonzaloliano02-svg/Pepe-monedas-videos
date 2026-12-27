import json
exec(open('scripts/gen/gen23.py').read().split("helado=ep(")[0])
zan=ep('2026-12-28-a','¿Y si comes MUCHAS ZANAHORIAS? 🥕',
 '¿Y si comes muchas zanahorias? 🥕\n\nDato real: las zanahorias tienen mucho betacaroteno, el pigmento naranja. Si alguien come muchísima cantidad durante semanas, la piel se le puede poner algo anaranjada, sobre todo en las palmas de las manos. Se llama carotenemia, no suele ser peligrosa y se va al comer menos. Y no, las zanahorias no te dan visión nocturna de superhéroe. Lo de pelar las uvas da igual.\n\nVídeo creado con ayuda de IA.',
 ['zanahorias','betacaroteno','comida','curiosidades','humor','datos','shorts'],[
  sc('¿Sabías que si pelas siempre las uvas antes de comértelas,',['pelas','uvas','comértelas,'],'kitchen','morning',[pepe(brows=-1,look=[0.3,-0.5])],[tag('PELAR LAS UVAS',0.9,1400,'#ff5e8a')],M),
  sc('y un martes por la mañana, en un mercado de Sevilla,',['martes','mañana','Sevilla,'],'supermarket','day',[pepe(brows=-0.4)],[tag('MARTES 10:00',0.3,1300,'#ffd23f'),tag('SEVILLA',2.2,1470,'#4cc3ff',3)],TWO),
  sc('te comes un kilo de zanahorias cada día durante semanas,',['kilo','zanahorias','semanas,'],'supermarket','day',[pepe(brows=0.4,look=[0.3,-0.3])],[tag('1 KG AL DÍA 🥕',0.7,1430,'#ff9f43')],SIDE),
  sc('que tienen mucho betacaroteno, el pigmento naranja,',['betacaroteno','pigmento','naranja,'],'street','golden',[pepe(look=[0.4,-0.3])],[tag('BETACAROTENO',0.9,1430,'#ff9f43',3)],M),
  sc('y la piel se te puede poner un poco naranja, sobre todo en las palmas,',['piel','naranja,','palmas,'],'park','golden',[pepe(scared=0.6,brows=0.8,look=[0,-0.5])],[tag('MANOS NARANJAS 🖐️',1.2,1450,'#ff9f43',-3)],W),
  sc('lo más probable es que tus amigos te llamen Pepe Zanahoria?',['probable','amigos','Zanahoria?'],'living','dusk',[pepe(brows=-1,look=[0.2,0.2])],[tag('PEPE ZANAHORIA',1.2,1430,'#ff5e8a',-4)],W),
  sc('Sígueme para más datos.',['Sígueme','datos.'],'living','dusk',[pepe(brows=-1,look=[0.3,0.2])],[],END),
 ])
oid=ep('2026-12-28-b','¿Y si se te TAPONAN los OÍDOS? 👂',
 '¿Y si se te taponan los oídos? 👂\n\nDato real: cuando subes o bajas rápido una montaña, en avión o en un ascensor muy alto, la presión del aire de fuera cambia más rápido que la de dentro del oído, y notas los oídos taponados. Tragar saliva, bostezar o masticar abre un pequeño conducto (la trompa de Eustaquio) que iguala la presión, y por eso hacen ese «pop». Lo del jersey del revés da igual.\n\nVídeo creado con ayuda de IA.',
 ['oídos','presión','montaña','curiosidades','humor','datos','shorts'],[
  sc('¿Sabías que si te pones siempre el jersey del revés,',['jersey','del','revés,'],'room','morning',[pepe(brows=-1,look=[0.3,-0.5])],[tag('JERSEY DEL REVÉS',0.9,1400,'#ff5e8a')],M),
  sc('y un sábado por la mañana, subiendo en coche a Sierra Nevada,',['sábado','coche','Nevada,'],'street','morning',[pepe(brows=-0.4)],[tag('SÁBADO 9:00',0.3,1300,'#ffd23f'),tag('SIERRA NEVADA',2.2,1470,'#4cc3ff',3)],TWO),
  sc('se te taponan los oídos,',['taponan','oídos,'],'snow','day',[pepe(scared=0.6,brows=0.8,look=[0.3,0])],[tag('¿QUÉ? 👂',0.6,1430,'#ff9f43')],SIDE),
  sc('que la presión del aire de fuera cambia más rápido que la de dentro del oído,',['presión','fuera','dentro'],'snow','golden',[pepe(look=[0.4,0.3])],[tag('FUERA ≠ DENTRO',1.0,1430,'#4cc3ff',3)],M),
  sc('y tragar saliva o bostezar iguala la presión y hace pop,',['tragar','bostezar','pop,'],'rooftop','golden',[pepe(brows=0.5)],[tag('¡POP!',1.4,1450,'#7ee07e',-3)],W),
  sc('lo más probable es que te pases el viaje bostezando como un león?',['probable','bostezando','león?'],'city','dusk',[pepe(brows=-1,look=[0.2,0.2])],[tag('🦁 BOSTEZO',1.2,1430,'#ffd23f',-4)],W),
  sc('Sígueme para más datos.',['Sígueme','datos.'],'city','dusk',[pepe(brows=-1,look=[0.3,0.2])],[],END),
 ])
r=json.load(open(P+'2026-12-24-reto.json'))
r.pop('voice',None)
r['id']='2026-12-28-reto'
r['title']='¿Salvas la ENSALADA antes de que toque el suelo? 🥗⏸️ TE RETO'
r['description']=r['description'].replace('la botella','la ensalada')
r['tags']=['reto','reflejos','pon pausa','juego','ensalada','shorts']
r['scenes'][0]['narration']='Pepe se lleva la ensalada al sofá y se le escapa el plato. ¿Lo salvas antes de que toque el suelo?'
r['scenes'][0]['keys']=['ensalada','escapa','salvas','suelo?']
r['scenes'][2]['narration']='¿A cuántos centímetros del suelo lo has salvado? Dímelo en comentarios.'
for i,s in enumerate(r['scenes']):
    s['lp']['set']='living'; s['lp']['time']='night'
    for o in s['lp']['objects']:
        o['kind']='plate'; o['scale']=0.6; o['color']='#3f9b3a'; o['rotZ']=0.25 if i<2 else 0
r['scenes'][2]['lp']['cast'][0]['danceStyle']=2
m=json.loads(json.dumps(r))
m['id']='2026-12-28-reto2'
m['title']='TE RETO a salvar el MÓVIL antes de que toque el suelo 📱⏸️'
m['description']=r['description'].replace('la ensalada','el móvil').replace('la has salvado','lo has salvado').replace('×2 ','×2,5 ')
m['tags']=['reto','reflejos','pon pausa','juego','móvil','shorts']
m['scenes'][0]['narration']='Pepe hace una foto en la azotea y se le escapa el móvil. ¿Lo salvas antes de que toque el suelo?'
m['scenes'][0]['keys']=['foto','azotea','móvil.','salvas']
for i,s_ in enumerate(m['scenes']):
    s_['lp']['set']='rooftop'; s_['lp']['time']='golden'
    for o in s_['lp']['objects']:
        o['kind']='phone'; o['scale']=0.5; o['color']='#222'; o['rotZ']=0.4 if i<2 else 1.5
m['scenes'][1]['lp']['overlays'][1]['slow']=2.5
m['scenes'][2]['lp']['cast'][0]['danceStyle']=1
oid=m
def emo(e,at,**k):
    d={'kind':'emoji','e':e,'at':at}; d.update(k); return d
EM=[[emo('🍇',0.3)],[emo('🛒',0.5,x=300)],[emo('🥕',0.3,size=340),emo('🥕',0.9,x=290,y=760,size=220,tilt=-10)],
    [emo('🟠',0.4,size=240)],[emo('🖐️',0.8,size=300)],[emo('🥕',0.9,x=540,y=420,size=200),emo('😂',1.6,x=290,size=240)],[]]
for sc_,em in zip(zan['scenes'],EM): sc_['lp']['overlays']+=em
m['scenes'][0]['lp']['overlays'].append(emo('📸',0.2,x=300,end=0.95,size=230))
SH0=[{'at':0,'from':[1.6,2.4,10.5],'to':[1.2,2.2,9.6],'look':[-0.5,1.1,0],'fov':50}]
f1=ep('2026-12-28-f1','¿Tienes REFLEJOS de piloto de F1? 🏎️🔴 Pausa cuando se apaguen las luces',
 'Pon pausa justo cuando se apaguen las cinco luces rojas. ¿Qué tiempo has sacado? 👇\n\nDato real: en una salida de Fórmula 1 las cinco luces rojas se encienden una a una y se apagan todas a la vez tras una espera que varía, para que nadie pueda adivinarla. Un piloto suele reaccionar en unas dos décimas de segundo; una persona normal tarda alrededor de un cuarto de segundo. Si pausas antes de que se apaguen, es salida nula: no has reaccionado, has adivinado.\n\nVídeo creado con ayuda de IA.',
 ['reto','reflejos','pon pausa','f1','fórmula 1','juego','shorts'],[
  sc('¿Tienes reflejos de piloto de Fórmula 1? Pon pausa justo cuando se apaguen las cinco luces.',['reflejos','Fórmula','pausa','luces.'],'street','day',
     [pepe(pos=[-1.5,1.6],look=[0.4,0.2],brows=-0.6)],[tag('¿REFLEJOS DE F1?',0.4,1300,'#ffd23f',3),tag('PAUSA AL APAGARSE',2.6,1470,'#ff4d5e')],SH0,[{'kind':'f1','color':'#e10600','from':[0.6,0,0]}]),
  sc('Prepárate.',['Prepárate.'],'street','day',[pepe(pos=[-1.5,1.6],look=[0.5,0.4],scared=0.4)],
     [{'kind':'pause','at':0.2,'end':'E+0.4'},{'kind':'lights','at':'E+0.6','out':'E+6.0'}],
     [{'at':0,'from':[1.2,2.2,9.6],'to':[0.8,2.0,8.4],'look':[-0.5,1.1,0],'fov':50}],[{'kind':'f1','color':'#e10600','from':[0.6,0,0]}]),
  sc('Un piloto de Fórmula 1 reacciona en unas dos décimas de segundo. ¿Qué tiempo has sacado? Dímelo en comentarios.',['piloto','décimas','tiempo','comentarios.'],'street','day',
     [pepe(pos=[0,0],look=[0,0.4],brows=-1,dance=[0.6,99],danceStyle=2)],[{'kind':'ranks','at':0.4,'f1':True}],
     [{'at':0,'from':[0,1.2,9],'to':[0,1.3,8.6],'look':[0,4.6,0],'fov':50}],[{'kind':'f1','color':'#e10600','from':[1.6,0,-1.5]}]),
 ])
f1['scenes'][1]['hold']=7.6; f1['scenes'][2]['hold']=0.6
r['id']='2026-12-29-reto'
for e in (zan,oid,r,f1):
    json.dump(e,open(P+e['id']+'.json','w'),ensure_ascii=False,indent=1)
L=[s['narration'] for e in (zan,oid,f1) for s in e['scenes']]
print(json.dumps(L,ensure_ascii=False)); print(sum(map(len,L)))
