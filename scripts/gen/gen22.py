import json,copy
P='episodes/'
def pepe(**k):
    d={'who':'pepe','pos':[0,2]}; d.update(k); return d
def tag(t,at,y,c,tilt=-3): return {'kind':'tag','text':t,'at':at,'y':y,'color':c,'tilt':tilt}
def num(v,u,at,c,y=1450,dur=1.0): return {'kind':'num','value':v,'unit':u,'at':at,'dur':dur,'y':y,'color':c}
W=[{'at':0,'from':[0.5,2.4,9.6],'to':[0.5,2.3,8.6],'look':[0,1.7,2]}]
M=[{'at':0,'from':[0.4,2.1,7.2],'to':[0.4,2.0,6.4],'look':[0,1.35,2]},{'at':1.3,'from':[0.3,2.0,5.8],'to':[0.3,2.0,5.4],'look':[0,1.5,2],'fov':42}]
TWO=[{'at':0,'from':[0.6,2.1,8.5],'to':[0.4,2.0,7.6],'look':[0,1.3,2],'fov':42},{'at':1.7,'from':[0,6,18],'to':[0,5,15],'look':[0,1.5,-2],'fov':45}]
SIDE=[{'at':0,'from':[2.4,1.7,8.0],'to':[2.3,1.6,7.4],'look':[0.8,0.9,2.3],'fov':46}]
END=[{'at':0,'from':[1,2.2,7],'to':[3,4,11],'look':[0,1.5,2],'fov':45}]
def sc(n,keys,set_,time,cast,ov,shots,objs=None):
    return {'type':'lp','narration':n,'keys':keys,'lp':{'set':set_,'time':time,'cast':cast,'objects':objs or [],'overlays':ov,'shots':shots}}
def ep(id_,title,desc,tags,scenes):
    return {'format':'story','vertical':True,'look':'mundo','scenePad':0.1,'id':id_,'title':title,'description':desc,'tags':tags,'scenes':scenes}

cafe=ep('2026-12-22-a','¿Y si te tomas un CAFÉ por la NOCHE? ☕',
 '¿Y si te tomas un café por la noche? ☕\n\nDato real: la cafeína se empieza a notar más o menos a la media hora, y el cuerpo tarda de media unas cinco horas en eliminar la mitad (varía mucho de una persona a otra). Por eso un café doble a las diez de la noche puede quitarte el sueño. Lo de remover hacia la izquierda da igual.\n\nVídeo creado con ayuda de IA.',
 ['café','cafeína','dormir','curiosidades','humor','datos','shorts'],[
  sc('¿Sabías que si remueves el café siempre hacia la izquierda,',['remueves','café','izquierda,'],'kitchen','morning',[pepe(brows=-1,look=[0.3,-0.5])],[tag('HACIA LA IZQUIERDA',0.9,1400,'#ff5e8a')],M),
  sc('y un domingo a las diez de la noche, en una terraza de Sevilla,',['domingo','diez','noche,','Sevilla,'],'street','night',[pepe(brows=-0.4)],[tag('DOMINGO 22:00',0.3,1300,'#ffd23f'),tag('SEVILLA',2.2,1470,'#4cc3ff',3)],TWO),
  sc('te tomas un café doble,',['tomas','café','doble,'],'cafe','night',[pepe(look=[0.4,-0.4],brows=-0.6)],[num(2,'CAFÉS',0.4,'#ff9f43')],SIDE,[{'kind':'table','from':[0.95,0,2.5]}]),
  sc('que la cafeína se empieza a notar a la media hora,',['cafeína','notar','media','hora,'],'cafe','night',[pepe(brows=0.5)],[num(30,'MIN',0.8,'#7ee07e')],W),
  sc('y tu cuerpo tarda unas cinco horas en eliminar solo la mitad,',['cinco','horas','mitad,'],'office','night',[pepe(scared=0.3,brows=0.7)],[num(5,'HORAS',0.9,'#4cc3ff'),tag('SOLO LA MITAD',2.4,1600,'#ffd23f',3)],M),
  sc('lo más probable es que te quedes mirando el techo hasta las tantas?',['probable','techo','tantas?'],'bed','night',[pepe(brows=0.6,look=[0,0.5])],[tag('MIRANDO EL TECHO',1.1,1430,'#ff5e8a',-4)],W),
  sc('Sígueme para más datos.',['Sígueme','datos.'],'bed','night',[pepe(brows=-1,look=[0.3,0.2])],[],END),
 ])
mosq=ep('2026-12-22-b','¿Y si te pica un MOSQUITO? 🦟',
 '¿Y si te pica un mosquito? 🦟\n\nDato real: solo pican las hembras, porque necesitan la sangre para poder poner huevos; los machos se alimentan de néctar. Para encontrarte se guían sobre todo por el dióxido de carbono que sueltas al respirar y por el calor y el olor del cuerpo. Lo de dormir con un calcetín da igual.\n\nVídeo creado con ayuda de IA.',
 ['mosquito','picadura','verano','curiosidades','humor','datos','shorts'],[
  sc('¿Sabías que si duermes con un calcetín puesto y el otro no,',['duermes','calcetín','otro','no,'],'room','night',[pepe(brows=-1,look=[0.3,-0.5])],[tag('UN CALCETÍN SÍ, OTRO NO',0.9,1400,'#ff5e8a')],M),
  sc('y un miércoles de agosto por la noche, en Valencia,',['miércoles','agosto','noche,','Valencia,'],'city','dusk',[pepe(brows=-0.4)],[tag('MIÉRCOLES',0.3,1300,'#ffd23f'),tag('VALENCIA',2.0,1470,'#4cc3ff',3)],TWO),
  sc('te pica un mosquito,',['pica','mosquito,'],'room','night',[pepe(scared=0.5,brows=0.8)],[tag('¡ZZZZZ! MOSQUITO',0.3,1430,'#ff5e8a')],W),
  sc('que solo pican las hembras, porque necesitan sangre para sus huevos,',['hembras,','sangre','huevos,'],'park','dusk',[pepe(look=[0.4,-0.3])],[tag('SOLO LAS HEMBRAS',0.9,1430,'#ff5e8a',3)],SIDE),
  sc('y te encuentran por el aire que sueltas al respirar y por tu calor,',['encuentran','respirar','calor,'],'park','dusk',[pepe(brows=0.4)],[tag('CO₂',0.9,1350,'#7ee07e'),tag('+ CALOR',2.6,1500,'#ff9f43',3)],M),
  sc('lo más probable es que te pases la noche dando manotazos a oscuras?',['probable','noche','manotazos','oscuras?'],'room','night',[pepe(brows=0.8,wave=[0.6,3.2])],[tag('MANOTAZOS',1.6,1430,'#ffd23f',-4)],W),
  sc('Sígueme para más datos.',['Sígueme','datos.'],'room','night',[pepe(brows=-1,look=[0.3,0.2])],[],END),
 ])
# RETO: which lands first
r=json.load(open(P+'2026-12-21-reto.json'))
r.pop('voice',None)
r['id']='2026-12-22-reto'
r['title']='¿Qué llega ANTES al suelo: la BOLA o la PELOTA? 🎳⏸️'
r['description']='Pepe suelta a la vez una bola de bolos y una pelota de tenis desde 1,3 m. ¿Cuál llega antes? Contesta en comentarios antes de ver la respuesta 👇\n\nDato real: sin aire, todos los objetos caen con la misma aceleración (lo comprobó Galileo y lo repitieron en la Luna con un martillo y una pluma). Desde 1,3 m el aire apenas frena a una bola de bolos o a una pelota de tenis, así que llegan prácticamente a la vez, en algo más de medio segundo. La caída va a cámara lenta ×3.\n\nVídeo creado con ayuda de IA.'
r['tags']=['reto','física','galileo','juego','caída libre','shorts']
BOLA=lambda d=None: {'kind':'ball','color':'#1d1d3a','from':[-0.74,1.40,2.85],'scale':0.32,**({'drop':d} if d else {})}
PELO=lambda d=None: {'kind':'ball','color':'#d4f53a','from':[0.74,1.40,2.85],'scale':0.14,**({'drop':d} if d else {})}
cam=r['scenes'][0]['lp']['shots']
cam=[{'at':0,'from':[0,1.75,7.6],'to':[0,1.7,7.1],'look':[0,1.3,2.2],'fov':48}]
r['scenes']=[
 {'type':'lp','narration':'Pepe suelta a la vez una bola de bolos y una pelota de tenis. ¿Cuál llega antes al suelo?','keys':['bola','pelota','antes','suelo?'],
  'lp':{'set':'gym','time':'day','cast':[pepe(armUp=0.55,look=[0,-0.3],brows=-0.6)],'objects':[BOLA(),PELO()],
        'overlays':[tag('BOLA DE BOLOS',0.9,1350,'#ff5e8a',-3),tag('PELOTA DE TENIS',2.2,1500,'#d4f53a',3),{'kind':'choice','a':'BOLA','b':'PELOTA','at':3.6,'y':335}],'shots':cam}},
 {'type':'lp','narration':'Elige ya: bola o pelota. Y pon pausa si quieres mirar bien.','keys':['Elige','bola','pelota.','pausa'],'hold':2.8,
  'lp':{'set':'gym','time':'day','cast':[pepe(armUp=0.55,look=[0,-0.3])],'objects':[BOLA(['E+0.8',3.0,130]),PELO(['E+0.8',3.0,130])],
        'overlays':[{'kind':'pause','at':2.0,'end':'E+0.3'},{'kind':'drop','at':'E+0.8','slow':3.0,'h0':130,'y':1610}],'shots':cam}},
 {'type':'lp','narration':'¡Llegan prácticamente a la vez! Desde esta altura el aire casi no las frena. ¿Tú qué habías dicho? Dímelo en comentarios.','keys':['vez!','aire','frena.','comentarios.'],'hold':0.6,
  'lp':{'set':'gym','time':'day','cast':[pepe(pos=[0,0],look=[0,0.4],brows=-1,dance=[2.5,99],danceStyle=1)],
        'objects':[{'kind':'ball','color':'#1d1d3a','from':[-0.9,0.16,1.2],'scale':0.32},{'kind':'ball','color':'#d4f53a','from':[0.9,0.07,1.2],'scale':0.14}],
        'overlays':[tag('¡A LA VEZ!',0.5,1350,'#7ee07e',-3)],'shots':[{'at':0,'from':[0,1.6,7],'to':[0,1.7,6.4],'look':[0,1.0,0],'fov':50}]}},
]
r['danceEnd']=False
for e in (cafe,mosq,r):
    json.dump(e,open(P+e['id']+'.json','w'),ensure_ascii=False,indent=1)
L=[s['narration'] for e in (cafe,mosq,r) for s in e['scenes']]
json.dump(L,open('/tmp/claude-0/s/288573121590/scratchpad/lines22.json','w'),ensure_ascii=False)
print(json.dumps(L,ensure_ascii=False)); print(sum(map(len,L)))
