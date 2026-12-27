# 2026-12-27: two parallel serialized stories ("En mi pueblo…" format, owner request). Original stories.
import json
exec(open('scripts/gen/gen23.py').read().split("helado=ep(")[0])
def emo(e,at,**k):
    d={'kind':'emoji','e':e,'at':at}; d.update(k); return d
def who(w,x,z=2,**k):
    d={'who':w,'pos':[x,z]}; d.update(k); return d
GRP=[{'at':0,'from':[0,2.3,10.5],'to':[0,2.2,9.6],'look':[0,1.4,1.5],'fov':48},{'at':1.6,'from':[1.2,1.9,7.2],'to':[1.0,1.9,6.8],'look':[0,1.4,2],'fov':44}]
CLOSE=[{'at':0,'from':[0.3,1.9,5.4],'to':[0.25,1.9,4.9],'look':[0,1.55,2],'fov':40}]
def story(id_,title,desc,tags,scenes):
    e=ep(id_,title,desc,tags,scenes); e['danceEnd']=False; return e

AI='Vídeo creado con ayuda de IA.'
# ---------- Serie A: "Me tocó hablar con palomas" ----------
A1=story('2026-12-29-palomas1','En mi pueblo, a los 18 te dan un SUPERPODER… a mí me tocó hablar con PALOMAS 🕊️ (Parte 1)',
 'En mi pueblo, el día que cumples 18, el alcalde te da un superpoder al azar. A mi hermano le tocó volar, a mi prima leer mentes… y a mí, hablar con palomas. Hasta que una paloma me contó para qué sirven de verdad los poderes. 🕊️\n\nHistoria inventada. Parte 1 de 3. ¿Qué poder te habría tocado a ti? 👇\n\n'+AI,
 ['historia','en mi pueblo','superpoderes','palomas','serie','parte 1','shorts'],[
  sc('En mi pueblo, el día que cumples dieciocho, el alcalde te da un superpoder.',['pueblo','dieciocho','superpoder.'],'park','day',
     [pepe(pos=[0.9,2],look=[-0.4,0.1]),who('boss',-0.9,2,rot=0.6,talk=True)],[tag('18 AÑOS = SUPERPODER',0.3,1300,'#ffd23f',3),emo('⚡',1.6,x=540,y=640,size=220)],GRP),
  sc('Lo sacas de una caja, a ciegas, y es tuyo para siempre.',['caja,','ciegas,','siempre.'],'park','day',
     [pepe(pos=[0.9,2],armUp=0.6,look=[-0.3,-0.3]),who('boss',-0.9,2,rot=0.6)],[tag('A CIEGAS 🙈',0.5,1430,'#ff9f43')],M,[{'kind':'box','from':[0,1.0,2.6],'scale':0.45,'color':'#8e5bd6'}]),
  sc('A mi hermano le tocó volar.',['hermano','volar.'],'park','golden',[who('man',0,2,jump=0.6)],[emo('🦸',0.4,x=540,y=760,to=[540,420],move=[0.6,1.6],size=260),tag('VOLAR',0.5,1430,'#4cc3ff')],W),
  sc('A mi prima, leer mentes.',['prima,','leer','mentes.'],'city','golden',[who('woman',0,2,talk=True)],[emo('🧠',0.4,size=260),tag('LEER MENTES',0.6,1430,'#ff5e8a',3)],M),
  sc('Y a mí… hablar con las palomas.',['mí…','hablar','palomas.'],'park','day',[pepe(brows=0.8,look=[0.3,0.4])],[emo('🕊️',0.9,x=820,y=560,to=[700,640],move=[0.9,2.0],size=230),tag('¿PALOMAS? 🤨',1.2,1430,'#b8e04a',-3)],CLOSE),
  sc('Todo el pueblo se rio de mí durante una semana entera.',['pueblo','rio','semana'],'city','day',
     [pepe(pos=[0,2],brows=-1),who('man',-1.4,1.4,talk=True),who('woman',1.4,1.4,talk=True),who('kid',0.8,3.2)],[emo('😂',0.3,x=250,y=600,size=200),emo('😂',0.7,x=830,y=560,size=200),emo('🤣',1.1,x=540,y=470,size=180)],GRP),
  sc('Hasta que una noche, una paloma se posó en mi ventana.',['noche,','paloma','ventana.'],'room','night',[pepe(look=[0.5,0.3])],[emo('🕊️',0.3,x=1000,y=300,to=[790,640],move=[0.3,1.6],size=240,tilt=4)],SIDE),
  sc('Y me dijo: el alcalde no regala los poderes.',['dijo:','alcalde','regala'],'room','night',[pepe(brows=0.6,look=[0.4,0.2])],[emo('🕊️',0,x=790,y=640,size=240),tag('NO LOS REGALA',1.0,1430,'#ff5e8a')],CLOSE),
  sc('Los presta.',['presta.'],'room','night',[pepe(scared=0.3)],[tag('LOS PRESTA',0.2,1300,'#ffd23f',-4)],CLOSE),
  sc('Y mañana, a las doce, se los va a quitar a todos.',['mañana,','doce,','quitar','todos.'],'city','night',[who('boss',0,2,talk=True,brows=-1)],[tag('MAÑANA 12:00 ⏰',0.4,1300,'#ff4d5e',3),emo('😈',1.4,x=800,y=600,size=220)],M),
  sc('A todos menos a uno: al único poder que nadie quiere.',['menos','único','nadie'],'room','night',[pepe(brows=-1,look=[0,0.2])],[tag('EL MÍO',1.6,1430,'#b8e04a')],CLOSE),
  sc('Y las palomas ya tenían un plan.',['palomas','plan.'],'rooftop','night',[pepe(look=[0.2,0.5])],[emo('🕊️',0.2,x=250,y=520,size=170),emo('🕊️',0.4,x=820,y=480,size=190),emo('🕊️',0.6,x=540,y=380,size=150),emo('🕊️',0.8,x=380,y=700,size=160)],W),
  sc('Parte dos, mañana. ¿Qué poder te habría tocado a ti? Dímelo en comentarios.',['Parte','mañana.','poder','comentarios.'],'rooftop','night',[pepe(look=[0,0.3],brows=-1)],[tag('PARTE 2 MAÑANA',0.3,1300,'#ffd23f',3)],END),
 ])
# ---------- Serie B: "El número de la muñeca" ----------
B1=story('2026-12-29-numero1','En mi pueblo todos nacemos con un NÚMERO en la muñeca… y hoy el de TODOS pone 3 ⏳ (Parte 1)',
 'En mi pueblo todos nacemos con un número en la muñeca, y baja uno cada día. Nadie sabe qué pasa cuando llega a cero. El mío ponía 20.000. Esta mañana pone 3. Y el de todo el pueblo también. ⏳\n\nHistoria inventada. Parte 1 de 3. ¿Qué crees que pasa al llegar a cero? 👇\n\n'+AI,
 ['historia','en mi pueblo','misterio','serie','parte 1','shorts'],[
  sc('En mi pueblo, todos nacemos con un número en la muñeca.',['pueblo,','número','muñeca.'],'room','morning',[pepe(armUp=0.6,look=[0.3,-0.2])],[tag('UN NÚMERO EN LA MUÑECA',0.3,1300,'#ffd23f',3),emo('🔢',1.4,x=800,y=640,size=220)],M),
  sc('Y baja uno cada día.',['baja','uno','día.'],'room','morning',[pepe(armUp=0.6,look=[0.3,-0.3])],[num(19999,'',0.3,'#4cc3ff',y=1300,dur=0.8),tag('−1 CADA DÍA',0.9,1470,'#ff9f43')],CLOSE),
  sc('Nadie sabe qué pasa cuando llega a cero.',['Nadie','cero.'],'night','night',[pepe(brows=0.6,look=[0,0.5])],[tag('¿Y EN 0?',0.6,1300,'#ff4d5e',-3)],W),
  sc('Mi abuela tiene nueve mil.',['abuela','nueve','mil.'],'kitchen','day',[who('granny',0,2,talk=True)],[num(9000,'',0.4,'#b8e04a',y=1300,dur=0.9),emo('👵',0.2,x=820,y=600,size=200)],M),
  sc('Mi madre, doce mil.',['madre,','doce','mil.'],'kitchen','day',[who('woman',0,2)],[num(12000,'',0.3,'#b8e04a',y=1300,dur=0.8)],SIDE),
  sc('Yo tenía veinte mil.',['tenía','veinte','mil.'],'room','day',[pepe(armUp=0.6)],[num(20000,'',0.3,'#3ddc84',y=1300,dur=0.8)],M),
  sc('Hasta esta mañana.',['Hasta','mañana.'],'bed','morning',[pepe(lie='left')],[emo('⏰',0.2,x=800,y=560,size=200)],W),
  sc('Me desperté y ponía tres.',['desperté','tres.'],'room','morning',[pepe(scared=0.8,armUp=0.6)],[num(3,'',0.6,'#ff4d5e',y=1300,dur=0.3),tag('😱',0.9,1470,'#ff4d5e')],CLOSE),
  sc('Fui corriendo a ver a mi abuela.',['corriendo','abuela.'],'street','morning',[pepe(pos=[-1.5,3],to=[1.2,0],move=[0.2,2.0])],[],SIDE),
  sc('Y el suyo también ponía tres.',['suyo','también','tres.'],'kitchen','morning',[who('granny',0.8,2,brows=0.8),pepe(pos=[-0.9,2],look=[0.5,0])],[num(3,'',0.7,'#ff4d5e',y=1300,dur=0.3)],TWO),
  sc('Mi madre: tres. El panadero: tres. Todo el pueblo: tres.',['madre:','panadero:','pueblo:','tres.'],'city','overcast',
     [who('woman',-1.4,1.6),who('man',1.4,1.6),who('kid',0,3.0),pepe(pos=[0,1.2])],[tag('3',0.6,1300,'#ff4d5e',-3),tag('3',1.6,1300,'#ff4d5e',3),tag('TODOS: 3',2.6,1470,'#ff4d5e')],GRP),
  sc('Entonces mi abuela me agarró la mano y me dijo:',['abuela','agarró','mano'],'kitchen','dusk',[who('granny',0.7,2,talk=True),pepe(pos=[-0.7,2],look=[0.5,0.1])],[],TWO),
  sc('esto ya pasó una vez, hace cien años.',['pasó','una','cien','años.'],'night','night',[who('granny',0,2,talk=True,brows=-1)],[tag('HACE 100 AÑOS',0.6,1300,'#ffd23f',3)],CLOSE),
  sc('Y del pueblo solo quedó una persona.',['pueblo','solo','una','persona.'],'park','night',[pepe(brows=0.8,look=[0,0.4])],[tag('SOLO QUEDÓ 1',0.8,1300,'#ff4d5e',-3)],W),
  sc('Parte dos, mañana. ¿Qué crees que pasa al llegar a cero? Dímelo en comentarios.',['Parte','mañana.','cero?','comentarios.'],'park','night',[pepe(look=[0,0.3],brows=-1)],[tag('PARTE 2 MAÑANA',0.3,1300,'#ffd23f',3)],END),
 ])
for e in (A1,B1):
    json.dump(e,open(P+e['id']+'.json','w'),ensure_ascii=False,indent=1)
L=[s['narration'] for e in (A1,B1) for s in e['scenes']]
print(json.dumps(L,ensure_ascii=False)); print(len(L),sum(map(len,L)))
