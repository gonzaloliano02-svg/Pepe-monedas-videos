# 2026-12-28: Part 2 of both serialized stories. Ends with a viewer vote (comment A/B) that decides Part 3 (viral research 12-28).
import json
exec(open('scripts/gen/gen26.py').read().split("AI='")[0])
AI='Vídeo creado con ayuda de IA.'
A2=story('2026-12-30-palomas2','Las PALOMAS robaron la caja de los superpoderes… y dentro había ALGO 🕊️ (Parte 2)',
 'Ayer: en mi pueblo te dan un superpoder a los 18 y a mí me tocó hablar con palomas. El alcalde iba a quitarnos los poderes a las doce… pero las palomas tenían un plan. 🕊️\n\nDato real: las palomas mensajeras pueden volver a su casa desde cientos de kilómetros; por eso se usaron durante siglos para llevar mensajes.\n\nHistoria inventada. Parte 2 de 3. TÚ DECIDES la Parte 3: comenta CAJA o ALCALDE 👇\n\n'+AI,
 ['historia','en mi pueblo','superpoderes','palomas','serie','parte 2','tú decides','shorts'],[
  sc('Ayer os conté que en mi pueblo te dan un superpoder a los dieciocho, y a mí me tocó hablar con palomas.',['Ayer','superpoder','palomas.'],'park','day',[pepe(look=[0.2,0.3])],[tag('PARTE 2',0.2,1300,'#ffd23f',3),emo('🕊️',1.8,x=800,y=600,size=220)],M),
  sc('Y que mañana, a las doce, el alcalde nos los iba a quitar a todos.',['doce,','alcalde','todos.'],'city','day',[who('boss',0,2,talk=True,brows=-1)],[tag('12:00 ⏰',0.5,1430,'#ff4d5e',-3),emo('😈',1.4,x=800,y=600,size=200)],CLOSE),
  sc('La paloma me explicó el plan: una paloma mensajera encuentra su casa desde cientos de kilómetros.',['plan:','mensajera','cientos','kilómetros.'],'rooftop','golden',[pepe(look=[0.4,0.4])],[emo('🕊️',0.2,x=820,y=560,size=230),tag('CIENTOS DE KM 🗺️',2.6,1430,'#4cc3ff',3)],W),
  sc('Así que esa noche mandé una paloma a cada casa del pueblo, con una nota.',['noche','cada','casa','nota.'],'rooftop','night',[pepe(armUp=0.8,look=[0.3,0.6])],[emo('🕊️',0.5,x=540,y=800,to=[200,300],move=[0.5,1.8],size=180),emo('🕊️',1.0,x=540,y=800,to=[900,280],move=[1.0,2.3],size=180),emo('✉️',2.2,x=540,y=640,size=200)],W),
  sc('La nota decía: mañana a las doce, no os acerquéis a la caja.',['nota','doce,','caja.'],'room','night',[pepe(look=[0,-0.2])],[tag('NO OS ACERQUÉIS A LA CAJA',0.8,1430,'#ffd23f',-3)],CLOSE),
  sc('A las doce en punto, el alcalde abrió la caja en la plaza.',['doce','alcalde','caja','plaza.'],'park','overcast',[who('boss',0,2,armUp=0.6),who('man',-1.5,1.2),who('woman',1.5,1.2)],[emo('⏰',0.2,x=820,y=520,size=180)],GRP,[{'kind':'box','from':[0,1.0,2.6],'scale':0.45,'color':'#8e5bd6'}]),
  sc('Y los poderes empezaron a salir de la gente, como humo, hacia la caja.',['poderes','humo,','caja.'],'park','overcast',[who('boss',0,2,talk=True),who('man',-1.5,1.2,scared=0.6),who('woman',1.5,1.2,scared=0.6)],[emo('💨',0.4,x=250,y=700,to=[540,820],move=[0.4,2.0],size=200),emo('💨',0.8,x=830,y=700,to=[540,820],move=[0.8,2.4],size=200)],GRP,[{'kind':'box','from':[0,1.0,2.6],'scale':0.45,'color':'#8e5bd6'}]),
  sc('Mi hermano cayó del cielo. Mi prima dejó de oír pensamientos.',['hermano','cielo.','prima','pensamientos.'],'city','overcast',[who('man',-0.8,2,scared=0.8),who('woman',0.9,2,scared=0.6)],[emo('🦸',0.2,x=300,y=360,to=[300,760],move=[0.2,1.0],size=200),emo('🧠',2.0,x=820,y=560,size=200),tag('SIN PODERES',2.6,1430,'#ff4d5e')],TWO),
  sc('Entonces, miles de palomas taparon el sol.',['miles','palomas','sol.'],'park','dusk',[pepe(look=[0,0.7])],[emo('🕊️',0.1,x=150,y=400,size=150),emo('🕊️',0.3,x=420,y=300,size=170),emo('🕊️',0.5,x=700,y=380,size=160),emo('🕊️',0.7,x=900,y=260,size=150),emo('🕊️',0.9,x=300,y=560,size=140),emo('🕊️',1.1,x=820,y=560,size=140)],W),
  sc('Bajaron todas a la vez, y se llevaron la caja volando.',['Bajaron','vez,','caja','volando.'],'park','dusk',[who('boss',0,2,scared=0.9)],[emo('📦',0.6,x=540,y=760,to=[540,200],move=[0.8,2.4],size=220),tag('¡LA CAJA!',1.2,1430,'#ffd23f',3)],CLOSE),
  sc('La dejaron en mi tejado. Y dentro había una foto antigua.',['tejado.','dentro','foto','antigua.'],'rooftop','dusk',[pepe(armUp=0.6,look=[0,-0.3])],[emo('🖼️',2.0,x=540,y=640,size=240)],SIDE,[{'kind':'box','from':[0.3,0.2,2.6],'scale':0.45,'color':'#8e5bd6'}]),
  sc('Era el primer alcalde del pueblo… hablando con palomas.',['primer','alcalde','palomas.'],'rooftop','dusk',[pepe(brows=0.8,look=[0,-0.2])],[tag('EL PRIMER ALCALDE',0.8,1430,'#ffd23f',-3),emo('🕊️',2.0,x=800,y=600,size=200)],CLOSE),
  sc('Igual que yo.',['Igual','yo.'],'rooftop','night',[pepe(brows=-1,look=[0,0.2])],[tag('IGUAL QUE YO',0.3,1300,'#b8e04a',3)],CLOSE),
  sc('Ahora tengo que decidir: ¿abro la caja, o se la devuelvo al alcalde?',['decidir:','abro','caja,','alcalde?'],'rooftop','night',[pepe(look=[0,0.3])],[tag('📦 CAJA',0.8,1300,'#b8e04a',-3),tag('👔 ALCALDE',2.4,1430,'#ff9f43',3)],END),
  sc('Comenta caja o alcalde. Lo que más votéis, pasa en la parte tres.',['Comenta','caja','alcalde.','tres.'],'rooftop','night',[pepe(look=[0,0.3],brows=-1)],[tag('TÚ DECIDES 👇',0.3,1300,'#ffd23f',3)],END),
 ])
B2=story('2026-12-30-numero2','A todo el pueblo le quedan 2 días… pero mi NÚMERO acaba de cambiar ⏳ (Parte 2)',
 'Ayer: en mi pueblo todos nacemos con un número en la muñeca que baja uno cada día, y esta mañana el de todo el pueblo ponía 3. Mi abuela dijo que esto ya pasó hace cien años. ⏳\n\nHistoria inventada. Parte 2 de 3. TÚ DECIDES la Parte 3: comenta ABUELA o SECRETO 👇\n\n'+AI,
 ['historia','en mi pueblo','misterio','serie','parte 2','tú decides','shorts'],[
  sc('Ayer os conté que en mi pueblo todos tenemos un número en la muñeca, y que hoy el de todo el pueblo ponía tres.',['Ayer','número','muñeca,','tres.'],'street','morning',[pepe(armUp=0.6,look=[0.3,-0.2])],[tag('PARTE 2',0.2,1300,'#ffd23f',3),num(3,'',3.0,'#ff4d5e',y=1480,dur=0.3)],M),
  sc('Hoy pone dos.',['Hoy','dos.'],'bed','morning',[pepe(lie='left')],[num(2,'',0.3,'#ff4d5e',y=1480,dur=0.3),emo('😰',0.6,x=800,y=560,size=200)],W),
  sc('Mi abuela me contó lo que pasó hace cien años.',['abuela','cien','años.'],'kitchen','day',[who('granny',0.7,2,talk=True),pepe(pos=[-0.7,2],look=[0.5,0.1])],[tag('HACE 100 AÑOS',1.6,1430,'#ffd23f',-3)],TWO),
  sc('Cuando los números llegaron a cero, todo el pueblo se quedó dormido.',['cero,','pueblo','dormido.'],'bed','night',[who('man',0,2,lie='left'),who('woman',0,2,lie='right')],[num(0,'',0.4,'#ff4d5e',y=1480,dur=0.3),emo('💤',1.8,x=540,y=560,size=220)],W),
  sc('Y al despertar, nadie recordaba nada. Ni sus nombres.',['despertar,','nadie','nombres.'],'city','morning',[who('man',-1.0,2,brows=0.8),who('woman',1.0,2,brows=0.8)],[emo('❓',0.5,x=280,y=560,size=180),emo('❓',0.9,x=800,y=560,size=180),tag('NI SUS NOMBRES',2.2,1430,'#ff4d5e',3)],TWO),
  sc('Nadie, menos una persona.',['Nadie,','menos','una','persona.'],'kitchen','dusk',[who('granny',0,2,talk=True,brows=-1)],[tag('MENOS UNA',0.8,1430,'#ffd23f',-3)],CLOSE),
  sc('Subí al desván a buscar fotos de aquella época.',['desván','fotos','época.'],'room','night',[pepe(look=[0.3,-0.3])],[emo('🔦',0.5,x=800,y=600,size=200)],SIDE,[{'kind':'box','from':[0.9,0.25,2.4],'scale':0.5,'color':'#8a6a4a'}]),
  sc('Y encontré una de hace cien años, con todo el pueblo en la plaza.',['encontré','cien','plaza.'],'room','night',[pepe(armUp=0.6,look=[0,-0.2])],[emo('🖼️',0.6,x=540,y=640,size=260)],CLOSE),
  sc('En el centro había un chico idéntico a mí.',['centro','idéntico','mí.'],'park','overcast',[pepe(look=[0,0]),who('man',-1.5,1.4),who('woman',1.5,1.4),who('granny',-0.8,3.0),who('kid',0.8,3.0)],[tag('IDÉNTICO A MÍ',1.2,1430,'#ff4d5e',3)],GRP),
  sc('Con las mismas gafas. Y en la muñeca, un uno.',['mismas','gafas.','muñeca,','uno.'],'park','overcast',[pepe(armUp=0.6,look=[0,0])],[emo('👓',0.3,x=800,y=520,size=180),num(1,'',2.2,'#ff4d5e',y=1480,dur=0.3)],CLOSE),
  sc('Esta noche, me miré la muñeca.',['noche,','muñeca.'],'bed','night',[pepe(armUp=0.6,look=[0.3,-0.3])],[emo('⌚',0.8,x=800,y=600,size=180)],SIDE),
  sc('El mío ya no pone dos. Pone uno.',['dos.','Pone','uno.'],'bed','night',[pepe(scared=0.8,armUp=0.6)],[num(1,'',1.2,'#ff4d5e',y=1480,dur=0.3),tag('😱',1.6,1300,'#ff4d5e',3)],CLOSE),
  sc('Y el de todos los demás, sigue en dos.',['todos','demás,','dos.'],'street','night',[who('man',-1.2,1.8),who('woman',1.2,1.8),pepe(pos=[0,1.0],look=[0,0.1])],[tag('ELLOS: 2 · YO: 1',0.8,1430,'#ff4d5e',-3)],GRP),
  sc('¿Qué hago? ¿Se lo cuento a mi abuela, o lo guardo en secreto?',['hago?','abuela,','secreto?'],'night','night',[pepe(look=[0,0.3])],[tag('👵 ABUELA',0.8,1300,'#b8e04a',-3),tag('🤫 SECRETO',2.4,1430,'#ff9f43',3)],END),
  sc('Comenta abuela o secreto. Lo que más votéis, pasa en la parte tres.',['Comenta','abuela','secreto.','tres.'],'night','night',[pepe(look=[0,0.3],brows=-1)],[tag('TÚ DECIDES 👇',0.3,1300,'#ffd23f',3)],END),
 ])
for e in (A2,B2):
    json.dump(e,open(P+e['id']+'.json','w'),ensure_ascii=False,indent=1)
r=json.load(open(P+'2026-12-29-reto.json'))
L=[s['narration'] for e in (A2,B2,r) for s in e['scenes']]
json.dump(L,open('/tmp/claude-0/s/288573121590/scratchpad/lines27.json','w'),ensure_ascii=False)
print(len(L),sum(map(len,L)))
