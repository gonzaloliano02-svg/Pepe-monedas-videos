import json
exec(open('scripts/gen/gen23.py').read().split("helado=ep(")[0])
arco=ep('2026-12-24-a','¿Y si ves un ARCOÍRIS? 🌈',
 '¿Y si ves un arcoíris? 🌈\n\nDato real: para ver un arcoíris tienes que tener el sol a la espalda y la lluvia (o las gotas de agua) delante. La luz del sol se separa en colores al entrar y salir de cada gota, como en un prisma, y cada persona ve su propio arcoíris desde su sitio. Lo del paraguas en casa da igual.\n\nVídeo creado con ayuda de IA.',
 ['arcoíris','lluvia','luz','curiosidades','humor','datos','shorts'],[
  sc('¿Sabías que si siempre abres el paraguas dentro de casa,',['paraguas','dentro','casa,'],'room','morning',[pepe(brows=-1,look=[0.3,-0.5])],[tag('PARAGUAS EN CASA',0.9,1400,'#ff5e8a')],M),
  sc('y un domingo por la tarde, en la Gran Vía de Madrid,',['domingo','tarde','Madrid,'],'street','overcast',[pepe(brows=-0.4)],[tag('DOMINGO TARDE',0.3,1300,'#ffd23f'),tag('GRAN VÍA',2.2,1470,'#4cc3ff',3)],TWO),
  sc('te aparece un arcoíris enorme,',['aparece','arcoíris','enorme,'],'rooftop','golden',[pepe(brows=0.6,look=[0.2,0.5])],[tag('¡ARCOÍRIS! 🌈',0.6,1430,'#ff9f43')],SIDE),
  sc('que solo lo ves si tienes el sol a la espalda y la lluvia delante,',['sol','espalda','lluvia'],'rooftop','golden',[pepe(look=[0.4,0.3])],[tag('SOL DETRÁS',0.9,1400,'#ffd23f'),tag('LLUVIA DELANTE',2.6,1550,'#4cc3ff',3)],M),
  sc('y la luz se separa en colores al atravesar las gotas de agua,',['luz','colores','gotas'],'mountain','golden',[pepe(brows=0.5)],[tag('CADA GOTA = UN PRISMA',1.0,1450,'#7ee07e',-3)],W),
  sc('lo más probable es que le hagas una foto y salga peor que en la realidad?',['probable','foto','peor','realidad?'],'mountain','dusk',[pepe(brows=-1,look=[0.2,0.2])],[tag('📸 MEH',1.2,1430,'#ff5e8a',-4)],W),
  sc('Sígueme para más datos.',['Sígueme','datos.'],'mountain','dusk',[pepe(brows=-1,look=[0.3,0.2])],[],END),
 ])
unas=ep('2026-12-24-b','¿Y si NO te cortas las UÑAS? 💅',
 '¿Y si no te cortas las uñas? 💅\n\nDato real: las uñas de las manos crecen de media unos 3 milímetros al mes, y las de los pies bastante más despacio, así que se notan mucho menos. Por eso hay que cortar más a menudo las de las manos. Lo de dormir con calcetines da igual.\n\nVídeo creado con ayuda de IA.',
 ['uñas','cuerpo humano','curiosidades','humor','datos','shorts'],[
  sc('¿Sabías que si duermes siempre con calcetines,',['duermes','siempre','calcetines,'],'bed','night',[pepe(brows=-1,look=[0.3,-0.5])],[tag('DORMIR CON CALCETINES',0.9,1400,'#ff5e8a')],M),
  sc('y un miércoles a la hora de comer, en una oficina de Valencia,',['miércoles','comer','Valencia,'],'office','day',[pepe(brows=-0.4)],[tag('MIÉRCOLES 14:00',0.3,1300,'#ffd23f'),tag('VALENCIA',2.2,1470,'#4cc3ff',3)],TWO),
  sc('te das cuenta de que no te cortas las uñas desde hace un mes,',['uñas','desde','mes,'],'office','day',[pepe(scared=0.6,brows=0.8,look=[0.2,-0.5])],[tag('UN MES SIN CORTAR',0.8,1430,'#ff9f43')],SIDE),
  sc('que las de las manos crecen unos tres milímetros al mes,',['manos','tres','milímetros'],'city','golden',[pepe(look=[0.4,-0.3])],[num(3,'MM AL MES',0.9,'#7ee07e')],M),
  sc('y las de los pies crecen todavía más despacio,',['pies','más','despacio,'],'park','golden',[pepe(brows=0.4)],[tag('PIES = MODO LENTO 🐢',1.0,1450,'#4cc3ff',-3)],W),
  sc('lo más probable es que se te olvide cortarte las de los pies?',['probable','olvide','pies?'],'living','dusk',[pepe(brows=-1,look=[0,-0.4])],[tag('¿A QUE SÍ?',1.2,1430,'#ff5e8a',-4)],W),
  sc('Sígueme para más datos.',['Sígueme','datos.'],'living','dusk',[pepe(brows=-1,look=[0.3,0.2])],[],END),
 ])
r=json.load(open(P+'2026-12-23-reto.json'))
r.pop('voice',None)
r['id']='2026-12-24-reto'
r['title']='¿Salvas la BOTELLA antes de que se estampe? 🍾⏸️'
r['description']=r['description'].replace('la pizza','la botella').replace('la has salvado','la has salvado').replace('×2,5','×2')
r['tags']=['reto','reflejos','pon pausa','juego','botella','shorts']
r['scenes'][0]['narration']='Pepe va a servir agua en la cafetería y se le escapa la botella. ¿La salvas antes de que se estampe?'
r['scenes'][0]['keys']=['botella','escapa','salvas','estampe?']
for i,s in enumerate(r['scenes']):
    s['lp']['set']='cafe'; s['lp']['time']='dusk'
    for o in s['lp']['objects']:
        o['kind']='bottle'; o['scale']=0.22; o['color']='#58c27d'; o['rotZ']=0.3 if i<2 else 1.4
        if i==1: o['drop'][1]=2.0
    for o in s['lp']['overlays']:
        if o['kind']=='drop' and i==1: o['slow']=2.0
r['scenes'][2]['lp']['cast'][0]['danceStyle']=3
for e in (arco,unas,r):
    json.dump(e,open(P+e['id']+'.json','w'),ensure_ascii=False,indent=1)
L=[s['narration'] for e in (arco,unas,r) for s in e['scenes']]
print(json.dumps(L,ensure_ascii=False)); print(sum(map(len,L)))
