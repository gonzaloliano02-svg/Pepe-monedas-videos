import json,copy
P='episodes/'
# --- plátanos: vary sets/time, no stamp
e=json.load(open(P+'2026-12-17-c.json'))
for i,s in enumerate(e['scenes']):
    s['lp']['time']='morning'
    for o in s['lp']['overlays']:
        if o['kind']=='stamp':
            o.update(kind='tag',text='TRANQUI',y=1450,color='#7ee07e',tilt=-3)
e['scenes'][1]['lp']['set']='supermarket'
e['scenes'][2]['lp']['set']='supermarket'
e['scenes'][3]['lp']['time']='day'; e['scenes'][4]['lp']['time']='day'
json.dump(e,open(P+'2026-12-17-c.json','w'),ensure_ascii=False,indent=1)

def pepe(**k):
    d={'who':'pepe','pos':[0,2]}; d.update(k); return d
def tag(t,at,y,c,tilt=-3): return {'kind':'tag','text':t,'at':at,'y':y,'color':c,'tilt':tilt}
W=[{'at':0,'from':[0.5,2.4,9.6],'to':[0.5,2.3,8.6],'look':[0,1.7,2]}]
M=[{'at':0,'from':[0.4,2.1,7.2],'to':[0.4,2.0,6.4],'look':[0,1.35,2]},{'at':1.3,'from':[0.3,2.0,5.8],'to':[0.3,2.0,5.4],'look':[0,1.5,2],'fov':42}]
FAR=[{'at':0,'from':[0,6,18],'to':[0,5,15],'look':[0,1.5,-2],'fov':45}]
def sc(n,keys,set_,time,cast,ov,shots,objs=None):
    return {'type':'lp','narration':n,'keys':keys,'lp':{'set':set_,'time':time,'cast':cast,'objects':objs or [],'overlays':ov,'shots':shots}}
snow={'format':'story','vertical':True,'look':'mundo','scenePad':0.1,'id':'2026-12-21-a',
 'title':'¿Y si te pilla una VENTISCA? ❄️',
 'description':'¿Y si te pilla una ventisca? ❄️\n\nDato real: la nieve tiene mucho aire atrapado y aísla muy bien, por eso dentro de un iglú puede hacer bastantes grados más que fuera aunque siga haciendo frío. Y la ropa mojada te enfría mucho más rápido que la seca, porque el agua conduce el calor mucho mejor que el aire. Lo de los calcetines del revés da igual.\n\nVídeo creado con ayuda de IA.',
 'tags':['nieve','ventisca','iglú','curiosidades','humor','datos','shorts'],
 'scenes':[
  sc('¿Sabías que si te pones los calcetines del revés,',['calcetines','revés,'],'living','morning',[pepe(brows=-1,look=[0.3,-0.5])],[tag('CALCETINES DEL REVÉS',0.8,1400,'#ff5e8a')],M),
  sc('y un sábado por la tarde, en Sierra Nevada,',['sábado','tarde,','Sierra','Nevada,'],'mountain','golden',[pepe(brows=-0.4)],[tag('SÁBADO',0.3,1300,'#ffd23f'),tag('SIERRA NEVADA',1.8,1470,'#4cc3ff',3)],[{'at':0,'from':[0.6,2.1,8.5],'to':[0.4,2.0,7.6],'look':[0,1.3,2],'fov':42},FAR[0]|{'at':1.6}]),
  sc('te pilla una ventisca,',['pilla','ventisca,'],'snow','dusk',[pepe(scared=0.3,brows=0.6)],[tag('VENTISCA',0.4,1430,'#4cc3ff')],W),
  sc('que la nieve tiene tanto aire dentro que aísla muy bien,',['nieve','aire','aísla'],'snow','dusk',[pepe(look=[0.4,-0.4])],[tag('LA NIEVE AÍSLA',1.2,1450,'#7ee07e',3)],[{'at':0,'from':[2.4,1.7,8.0],'to':[2.3,1.6,7.4],'look':[0.8,0.9,2.3],'fov':46}]),
  sc('y dentro de un iglú se está mucho mejor que fuera,',['iglú','mejor','fuera,'],'snow','night',[pepe(pos=[0,2],brows=-0.6)],[tag('IGLÚ > FUERA',1.0,1450,'#ffd23f')],W),
  sc('y la ropa mojada te enfría muchísimo más rápido,',['ropa','mojada','enfría','rápido,'],'snow','night',[pepe(scared=0.6,brows=0.8)],[tag('ROPA MOJADA = FRÍO',1.0,1450,'#4cc3ff',-4)],M),
  sc('lo más probable es que acabes en la cafetería pidiendo un chocolate?',['probable','cafetería','chocolate?'],'cafe','dusk',[pepe(brows=-1,look=[0.2,0.2])],[tag('CHOCOLATE CALENTITO',1.2,1430,'#ff9f43',-3)],W),
  sc('Sígueme para más datos.',['Sígueme','datos.'],'cafe','dusk',[pepe(brows=-1,look=[0.3,0.2])],[],[{'at':0,'from':[1,2.2,7],'to':[3,4,11],'look':[0,1.5,2],'fov':45}]),
 ]}
json.dump(snow,open(P+'2026-12-21-a.json','w'),ensure_ascii=False,indent=1)

r=json.load(open(P+'2026-12-20-reto.json'))
r['id']='2026-12-21-reto'
r['title']='¿Salvas la TARTA antes de que toque el suelo? 🎂⏸️'
r['description']='Pon pausa justo cuando a Pepe se le escape la tarta de la mano. ¿A cuántos centímetros del suelo la has salvado? 👇\n\nDato real: desde 1,3 m un objeto tarda algo más de medio segundo en llegar al suelo en caída libre (t = √(2h/g) ≈ 0,51 s), y el tiempo de reacción medio de una persona ronda 0,2–0,25 s. La segunda caída va a cámara lenta ×2 para que se pueda jugar.\n\nVídeo creado con ayuda de IA.'
r['tags']=['reto','reflejos','pon pausa','juego','tarta','cumpleaños','shorts']
r.pop('voice',None)
r['scenes'][0]['narration']='Es el cumpleaños de Pepe y se le escapa la tarta. ¿La salvas antes de que toque el suelo?'
r['scenes'][0]['keys']=['cumpleaños','tarta.','salvas','suelo?']
r['scenes'][1]['narration']='Pon pausa justo cuando se le escape de la mano.'
r['scenes'][2]['narration']='¿A cuántos centímetros del suelo la has salvado? Dímelo en comentarios.'
r['scenes'][2]['keys']=['centímetros','salvado?','comentarios.']
for i,s in enumerate(r['scenes']):
    s['lp']['set']='living'; s['lp']['time']='night'
    for o in s['lp']['objects']:
        o['kind']='cake'; o['scale']=0.2; o['color']='#f6c1d0'
        if i==0: o['from']=[-0.74,1.40,2.85]
        if i==1: o['from']=[-0.74,1.40,2.85]; o['drop'][1]=2.0
    for o in s['lp']['overlays']:
        if o['kind']=='drop' and i==1: o['slow']=2.0
r['scenes'][0]['lp']['objects'][0]['drop'][1]=3.0
r['scenes'][0]['lp']['overlays'][0]['slow']=3.0
r['scenes'][2]['lp']['cast'][0]['danceStyle']=2
json.dump(r,open(P+'2026-12-21-reto.json','w'),ensure_ascii=False,indent=2)
for f in ['2026-12-17-c','2026-12-21-a','2026-12-21-reto']:
    e=json.load(open(P+f+'.json')); print(f,[s['narration'] for s in e['scenes']])
