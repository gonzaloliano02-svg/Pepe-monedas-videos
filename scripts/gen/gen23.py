import json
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

helado=ep('2026-12-23-a','¿Y si te comes un HELADO muy RÁPIDO? 🍦',
 '¿Y si te comes un helado muy rápido? 🍦\n\nDato real: el famoso «se me congela el cerebro» es un dolor de cabeza por frío. Pasa cuando algo muy frío toca el paladar: los vasos sanguíneos de esa zona se estrechan y luego se ensanchan de golpe, y el dolor se nota en la frente. Suele durar unos segundos y casi nunca más de un minuto. Lo de los calcetines de colores da igual.\n\nVídeo creado con ayuda de IA.',
 ['helado','cerebro congelado','verano','curiosidades','humor','datos','shorts'],[
  sc('¿Sabías que si te pones un calcetín de cada color,',['calcetín','cada','color,'],'living','morning',[pepe(brows=-1,look=[0.3,-0.5])],[tag('UN CALCETÍN DE CADA COLOR',0.9,1400,'#ff5e8a')],M),
  sc('y un viernes de julio a mediodía, en la playa de Benidorm,',['viernes','julio','Benidorm,'],'beach','day',[pepe(brows=-0.4)],[tag('VIERNES DE JULIO',0.3,1300,'#ffd23f'),tag('BENIDORM',2.2,1470,'#4cc3ff',3)],TWO),
  sc('te comes un helado de un bocado,',['helado','bocado,'],'beach','golden',[pepe(brows=-0.6,look=[0.4,-0.3])],[tag('¡DE UN BOCADO!',0.6,1430,'#ff9f43')],SIDE),
  sc('que el frío en el paladar hace que se te encojan los vasos sanguíneos,',['frío','paladar','vasos'],'street','golden',[pepe(scared=0.5,brows=0.8)],[tag('PALADAR HELADO',0.9,1400,'#4cc3ff'),tag('VASOS ENCOGIDOS',2.6,1550,'#ff5e8a',3)],M),
  sc('y el dolor de cabeza suele durar solo unos segundos,',['dolor','cabeza','segundos,'],'street','golden',[pepe(scared=0.8,brows=1)],[num(20,'SEGUNDOS',0.9,'#7ee07e')],W),
  sc('lo más probable es que te comas otro igual de rápido?',['probable','otro','rápido?'],'beach','dusk',[pepe(brows=-1,look=[0.2,0.2])],[tag('Y OTRO 🍦',1.0,1430,'#ffd23f',-4)],W),
  sc('Sígueme para más datos.',['Sígueme','datos.'],'beach','dusk',[pepe(brows=-1,look=[0.3,0.2])],[],END),
 ])
bost=ep('2026-12-23-b','¿Y si BOSTEZAS delante de alguien? 🥱',
 '¿Y si bostezas delante de alguien? 🥱\n\nDato real: el bostezo se contagia. Ver bostezar a otra persona, oírla o incluso leer sobre bostezos hace que mucha gente bostece al poco rato, sobre todo si es alguien cercano. En algunos estudios, a ciertos perros también se les contagiaba el bostezo de sus dueños. Lo del bolígrafo da igual.\n\nVídeo creado con ayuda de IA.',
 ['bostezo','contagioso','cerebro','curiosidades','humor','datos','shorts'],[
  sc('¿Sabías que si muerdes siempre el boli en clase,',['muerdes','boli','clase,'],'classroom','morning',[pepe(brows=-1,look=[0.3,-0.5])],[tag('MORDER EL BOLI',0.9,1400,'#ff5e8a')],M),
  sc('y un lunes a primera hora, en un instituto de Zaragoza,',['lunes','primera','Zaragoza,'],'city','morning',[pepe(brows=-0.4)],[tag('LUNES 8:00',0.3,1300,'#ffd23f'),tag('ZARAGOZA',2.2,1470,'#4cc3ff',3)],TWO),
  sc('bostezas delante de toda la clase,',['bostezas','toda','clase,'],'classroom','morning',[pepe(brows=0.4,look=[0,0.3])],[tag('BOSTEZO 🥱',0.6,1430,'#ff9f43')],W),
  sc('que ver bostezar a alguien hace que tú también bosteces,',['ver','bostezar','también'],'office','day',[pepe(look=[0.4,-0.3])],[tag('SE CONTAGIA',1.0,1430,'#7ee07e',3)],SIDE),
  sc('y a algunos perros se les contagia el bostezo de sus dueños,',['perros','contagia','dueños,'],'park','day',[pepe(brows=0.5)],[tag('TAMBIÉN A ALGUNOS PERROS',1.2,1450,'#4cc3ff',-3)],M),
  sc('lo más probable es que estés bostezando ahora mismo?',['probable','bostezando','ahora','mismo?'],'living','night',[pepe(brows=-1,look=[0,0.1])],[tag('¿A QUE SÍ?',1.4,1430,'#ff5e8a',-4)],W),
  sc('Sígueme para más datos.',['Sígueme','datos.'],'living','night',[pepe(brows=-1,look=[0.3,0.2])],[],END),
 ])
r=json.load(open(P+'2026-12-21-reto.json'))
r.pop('voice',None)
r['id']='2026-12-23-reto'
r['title']='¿Salvas la PIZZA antes de que toque el suelo? 🍕⏸️'
r['description']='Pon pausa justo cuando a Pepe se le escape la pizza de la mano. ¿A cuántos centímetros del suelo la has salvado? 👇\n\nDato real: desde 1,3 m un objeto tarda algo más de medio segundo en llegar al suelo en caída libre (t = √(2h/g) ≈ 0,51 s), y el tiempo de reacción medio de una persona ronda 0,2–0,25 s. La segunda caída va a cámara lenta ×2,5 para que se pueda jugar.\n\nVídeo creado con ayuda de IA.'
r['tags']=['reto','reflejos','pon pausa','juego','pizza','shorts']
r['scenes'][0]['narration']='Es noche de pizza y a Pepe se le escapa de la mano. ¿La salvas antes de que toque el suelo?'
r['scenes'][0]['keys']=['pizza','escapa','salvas','suelo?']
r['scenes'][1]['narration']='Pon pausa justo cuando se le escape de la mano.'
r['scenes'][2]['narration']='¿A cuántos centímetros del suelo la has salvado? Dímelo en comentarios.'
for i,s in enumerate(r['scenes']):
    s['lp']['set']='kitchen'; s['lp']['time']='night'
    for o in s['lp']['objects']:
        o['kind']='pizza'; o['scale']=0.2; o['color']='#c0392b'; o['rotZ']=0.35
        if i<2: o['from']=[-0.74,1.40,2.85]
        if i==0: o['drop'][1]=3.0
        if i==1: o['drop'][1]=2.5
    for o in s['lp']['overlays']:
        if o['kind']=='drop': o['slow']=3.0 if i==0 else 2.5
r['scenes'][2]['lp']['objects'][0]['rotZ']=0
r['scenes'][2]['lp']['cast'][0]['danceStyle']=0
for e in (helado,bost,r):
    json.dump(e,open(P+e['id']+'.json','w'),ensure_ascii=False,indent=1)
L=[s['narration'] for e in (helado,bost,r) for s in e['scenes']]
print(json.dumps(L,ensure_ascii=False)); print(sum(map(len,L)))
