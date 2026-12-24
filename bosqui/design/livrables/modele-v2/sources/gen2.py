import math
P='/home/claude/cad-6160/project/'
DT=14; T=math.radians(DT); c,s=math.cos(T),math.sin(T)
EY,EZ=-28.5,36.0
f=lambda *p:'['+', '.join('%.3f'%v if v%1 else '%d'%v for v in p)+']'
def eye(d): return 'place(origin: %s, z: [0, %.6f, %.6f], x: [1, 0, 0])'%(f(0,EY-d*c,EZ+d*s),-c,s)
def back(d): return 'place(origin: %s, z: [0, %.6f, %.6f], x: [1, 0, 0])'%(f(0,EY-d*c,EZ+d*s),c,-s)
def pt(u,v,d): return (u,EY-d*c+v*s,EZ+d*s+v*c)
REP='  frame repere = place(origin: [0, 0, 0], z: [0, 0, 1], x: [1, 0, 0])'
SCR=[(-20.8,17.2),(20.8,17.2),(-20.8,-17.6),(20.8,-17.6)]
def outl(g): return 'circle(r: %.2f) + circle(r: %.2f, center: [0, -2.2]) + repeat(circle(r: %.2f), at: %s)'%(27.2+g,28.3+g,3.2+g,'[%s]'%', '.join(f(*p) for p in SCR[:2]))
HB=(0,3,37); HD=(82,78,88)
def pad(r,z0,z1,n=''): # disc behind the eye, from z0 to z1 along the eye axis
    m=(z0+z1)/2; o=pt(0,-1.5,m)
    return 'slab(circle(r: %.2f), %.2f, on: xz, at: %s, turn: [%d deg, 0, 0]%s)'%(r,z1-z0,f(*o),-DT,n)
def behind(d): # half space behind plane d
    o=pt(0,0,d-60); return 'slab(rect(260, 260), 120, on: xz, at: %s, turn: [%d deg, 0, 0])'%(f(*o),-DT)
W=2.6
L=['partdown 2','part "Tête" {','  material "PLA"','  color "#f1efeb"','  made by print(walls: 3, infill: 15)','  or made by print(process: "SLS"), material "PA12"','',
'  param vis_d: length = 2.4 in 2.2..2.6 "Trous des vis de l\'œil"','  param fente_h: length = 2 in 1.5..2.5 "Hauteur des fentes du son"','',
"  // Boule douce avec un visage plat autour de l'œil, creusée d'un seul coup",
'  coque = sculpt([','    ball(%s, d: %s),'%(f(*HB),f(*HD)),
'    ball([0, -1, 24], d: [77, 70, 56], blend: 14),',
'    %s,'%pad(32.6,-16,0.4,', round: 7, blend: 9'),
'    cut(group([','      ball(%s, d: %s),'%(f(*HB),f(*[v-2*W for v in HD])),
'      ball([0, -1, 24], d: %s, blend: 14),'%f(77-2*W,70-2*W,56-2*W),
'      %s,'%pad(30,-20,-2,', blend: 6'),
'      keep(%s),'%behind(-4.4),'      keep(slab(rect(200, 200), 100, on: xy, at: [0, 0, 52.8]))','    ], blend: 0), blend: 0)',
'  ], blend: 8, detail: 0.45)',
'  // Base plate, pour tenir debout','  base = cut(below: xy(0))','  // Dessus ouvert, sous le bonnet','  dessus = cut(above: xy(60))',
"  // Logement plat du contour noir",'  frame avant = '+eye(28.8),
'  sketch logement_plan on avant { contour = round(%s, 2) }'%outl(0.25),'  logement = cut(logement_plan, depth: 30)',
'  // Front aplani, caché sous le revers du bonnet','  sketch front_plan on avant { contour = rect(130, 40, center: [0, 30]) }','  front = cut(front_plan, depth: 28.4)',
"  // L'électronique passe ici ; le bord retient le verre",'  frame appui = '+eye(-1.2),
'  sketch passage_plan on appui { contour = circle(d: 47.2) + rect(11, 8, center: [0, 21.6], corner: 1.5) }','  passage = cut(passage_plan, depth: 13)',
"  // Quatre vis M2 x 6 posées de l'intérieur",'  sketch vis_plan on appui { trous = repeat(circle(d: vis_d), at: [%s]) }'%', '.join(f(*p) for p in SCR),'  vis = cut(vis_plan, depth: 6)',
"  // Passages pour un tournevis droit",'  frame tournevis = '+eye(-4.4),'  sketch acces_plan on tournevis { trous = repeat(circle(d: 5.2), at: [%s]) }'%', '.join(f(*p) for p in SCR),'  acces = cut(acces_plan, depth: 90)',
"  // Fentes arrière : le son sort, l'air frais entre",
'  sketch fentes_plan on xz(-18) { fentes = repeat(slot(from: [-11, 0], to: [11, 0], width: fente_h), at: [[0, 13.5], [0, 17], [0, 20.5]]) }','  fentes = cut(fentes_plan, depth: 30)',
'  // Passage du câble USB-C','  sketch cable_plan on xz(-18) { cable = rect(14, 7, center: [0, 7], corner: 3) }','  cable = cut(cable_plan, depth: 30)',
"  // Deux rails tiennent le haut-parleur debout, face aux fentes",
'  sketch rails_plan on xy(2) { rails = rect(31, 1.8, center: [0, 11.1]) + rect(8, 1.8, center: [-11.5, 18.9]) + rect(8, 1.8, center: [11.5, 18.9]) }','  rails = extrude(rails_plan, 6)',
REP,'  frame print_bed = place(origin: [0, 0, 0], z: [0, 0, -1], x: [1, 0, 0])','}']
open(P+'tete.part.txt','w').write('\n'.join(L)+'\n')
M=['partdown 2','part "Contour de l\'œil" {','  material "PLA"','  color "#1d1d1f"','  made by print(walls: 3, infill: 40)','  or made by print(process: "SLS"), material "PA12"','',
'  param epais: length = 4.2 in 4..4.6 "Épaisseur"','  param verre_d: length = 48.96 in 48.5..49.5 "Diamètre du verre"','  param vue_d: length = 44.6 in 44..45.5 "Ouverture sur l\'image"','',
"  // Paupière noire toute ronde, plus épaisse en bas ; les deux pattes du haut se cachent sous le bonnet",
'  frame appui = '+eye(-1.2),'  sketch plan on appui { contour = round(%s, 2) }'%outl(0),'  corps = extrude(plan, epais)',
'  // Bord bombé, doux au toucher','  bord = fillet(edges(corps.end, corps.sides), 1.8)',
"  // Logement du verre, par l'arrière",'  frame dos = '+back(-1.2),'  sketch verre_dos on dos { contour = circle(d: verre_d + 0.4) }','  verre = cut(verre_dos, depth: 1.3)',
'  // Fenêtre biseautée','  frame face = '+eye(3.4),'  sketch vue_plan on face { contour = circle(d: vue_d) }','  vue = cut(vue_plan, depth: 6)',
'  sketch biseau_plan on face { contour = circle(d: vue_d + 4) }','  biseau = cut(biseau_plan, depth: 2, draft: 44 deg)',
'  // Les trois cernes du dessin, devenus des plis doux','  sketch plis_plan on face { plis = stroke([-14.2, -21.2], arc([14.2, -21.2], through: [0, -26]), width: 0.9) + stroke([-11, -25.4], arc([11, -25.4], through: [0, -28.1]), width: 0.9) }','  plis = cut(plis_plan, depth: 1)',
'  // Avant-trous des vis M2, borgnes','  sketch vis_plan on dos { trous = repeat(circle(d: 1.7), at: [%s]) }'%', '.join(f(u,-v) for u,v in SCR),'  vis = cut(vis_plan, depth: 3)',
REP,'  frame print_bed = '+eye(3),'}']
open(P+'masque.part.txt','w').write('\n'.join(M)+'\n')
E=['partdown 2','part "Écran rond 1,75 pouce" {','  // why: le module dont l\'image remplit le mieux un verre rond (44 mm sur 49), avec deux micros et une prise pour haut-parleur','  // rough: volumes simplifiés d\'après le plan coté du fabricant, masse estimée','  bought','  designation "Waveshare ESP32-S3-Touch-AMOLED-1.75"','  mass 30 g','  color "#eeece8"',
'  frame dos_verre = '+eye(-1.1),'  sketch verre_plan on dos_verre { contour = circle(d: 48.96) }','  verre = extrude(verre_plan, 1.1)',
'  sketch corps_plan on dos_verre { contour = circle(d: 46) }','  corps = extrude(corps_plan, 5.8, down: true)',
'  frame carte = '+eye(-6.8),'  sketch puces_plan on carte { contour = rect(26, 22) }','  puces = extrude(puces_plan, 2, down: true)',
'  sketch pieds_plan on carte { contour = repeat(circle(d: 3.4), at: [[-20.5, 0], [14.7, 13.75], [14.7, -13.75]]) }','  pieds = extrude(pieds_plan, 3.6, down: true)',
'  sketch usb_plan on carte { contour = rect(9, 7.5, center: [0, 20.05]) }','  usb = extrude(usb_plan, 3.3, down: true)',"  // L'image : un blanc d'œil uni",'  frame dessus_verre = '+eye(-0.05),'  sketch image_plan on dessus_verre { contour = circle(d: 43.76) }','  image = extrude(image_plan, 0.1)','  color corps.sides "#24272c"','  color puces.end "#1f4a3a"',REP,'}']
open(P+'ecran.part.txt','w').write('\n'.join(E)+'\n')
STEPS=[(1,'#d9d8d7'),(.965,'#c3c4c6'),(.93,'#a6a9ae'),(.895,'#888d95'),(.86,'#6c727c'),(.82,'#535a66'),(.775,'#3f4653'),(.72,'#2f3643'),(.65,'#222935'),(.55,'#181d27'),(.4,'#10141b')]
I=['partdown 2','part "Iris affiché" {',"  // rough: c'est l'image de l'écran, pas une pièce à fabriquer ; le flou de l'iris est rendu par des anneaux de plus en plus foncés",'  bought','  designation ""','  mass 0.1 g','  color "#10141b"',"  // Iris large et sans éclat, repris de l'avatar",'  frame image = '+eye(0.05)]
for n,(k,col) in enumerate(STEPS):
    I+=['  sketch anneau_%d_plan on image { contour = ellipse(%.2f, %.2f, center: [0, -7.2]) }'%(n,28.8*k,26*k),'  anneau_%d = extrude(anneau_%d_plan, %.3f)'%(n,n,.03+.03*n),'  color anneau_%d.end "%s"'%(n,col)]
I+=[REP,'}']
open(P+'regard.part.txt','w').write('\n'.join(I)+'\n')
Q=['partdown 2','part "Paupière affichée" {',"  // rough: c'est l'image de l'écran, pas une pièce : noire comme le contour, elle peut s'ouvrir et laisse l'écran tactile",'  bought','  designation ""','  mass 0.1 g','  color "#1d1d1f"','  // Paupière lourde, presque plate','  frame image = '+eye(0.42),
'  sketch lourde_plan on image { contour = circle(d: 44.5) & path([-26, -10.4], arc([26, -10.4], through: [0, -7.8]), line([26, 26]), line([-26, 26])) }','  lourde = extrude(lourde_plan, 0.6)',
'  // Deux plis de fatigue','  frame dessus = '+eye(1.2),'  sketch plis_plan on dessus { plis = stroke([-20.2, -7.6], arc([20.2, -7.6], through: [0, -5.3]), width: 0.45) + stroke([-20, -5.9], arc([20, -5.9], through: [0, -3.5]), width: 0.45) }','  plis = cut(plis_plan, depth: 0.5)',"  color plis.floor \"#0a0a0b\"",REP,'}']
open(P+'paupiere.part.txt','w').write('\n'.join(Q)+'\n')
# bonnet
TH=16; th=math.radians(TH); CY,CZ=2.8,46.0  # centre du revers
A,B=42.2,41; N=2.15
def se(t,a,b):
    g=lambda v:math.copysign(abs(v)**(2/N),v); return a*g(math.cos(t)),b*g(math.sin(t))
ts=[2*math.pi*i/6000 for i in range(6001)]; ps=[se(t,A,B) for t in ts]; d=[0]
for p,q in zip(ps,ps[1:]): d.append(d[-1]+math.dist(p,q))
K=16; ribs=[]
for i in range(K):
    u=(d[4500]+d[-1]*(i+.5)/K)%d[-1]; j=min(range(6001),key=lambda k:abs(d[k]-u)); p=ps[j]; q=ps[(j+8)%6000]; r=ps[(j-8)%6000]
    ribs.append((p[0],p[1],math.degrees(math.atan2(q[1]-r[1],q[0]-r[0]))))
w=d[-1]/K; H=9.4
G=['partdown 2','part "Bonnet" {','  material "PLA"','  color "#c4172c"','  made by print(walls: 3, infill: 10)','  or made by print(process: "SLS"), material "PA12"','',
'  // why: neuf boudins choisis par l\'utilisateur, dont un centré devant pour ne pas mettre de couture au-dessus de l\'œil','  param cotes: count = 9 in 7..24 "Nombre de boudins du revers"','',
'  // Revers côtelé, calotte ronde et oreilles souples qui remontent',
'  let demi = 180 deg / cotes - 5.6 deg','  let sur = formula(k, is: [41.4 * sin(k * demi), -41.4 * cos(k * demi), 0])',
'  let cote = formula(is: limb([sur(-1), sur(-0.5), sur(0), sur(0.5), sur(1)], d: [[10.5, 9.6, 20]], spin: cotes))',
'  forme = sculpt([','    ball([0, 3, 44], d: [88, 85, 74]),',
'    limb([[24, 5, 60], [32.5, 5, 68.5], [36.5, 5, 75], [38.2, 5, 80.2]], d: [[24, 20, 20], [14, 13, 13], [8.6, 8.6, 8.6], [4.4, 4.4, 4.4]], pair: true, blend: 7),']
def dome(phi,el): # point near the dome
    return (44*math.cos(el)*math.cos(phi),3+42.5*math.cos(el)*math.sin(phi),44+37*math.sin(el))
cuts=[]
for i in range(44):
    ph=2*math.pi*(i+.5)/44; hi=[72,52,64,52][i%4]
    cuts.append('limb([%s], d: 0.9)'%', '.join(f(*dome(ph,math.radians(e))) for e in (8,20,32,(32+hi)/2,hi)))
G.append('    // Mailles de la calotte'); G.append('    cut([%s], on_surface: 0, blend: 0.8),'%', '.join(cuts))
G+=['    group([','      slab(circle(r: 41.6), %.1f, on: xy, round: 2),'%(2*H-1.4),'      cote()']
G+=['    ], at: %s, turn: [-%d deg, 0, 0], blend: 0.7),'%(f(0,CY,CZ),TH),
'    // Creux qui coiffe la tête, avec 0,5 mm de jeu',
'    cut(group([','      group([ball([0, 3, 44], d: [80, 77, 67]), keep(slab(rect(200, 200), 60, on: xy, at: [0, 0, 91]))], blend: 0),',
'      group([','        limb([[0, 3, 37], [0, 3, -30]], d: [%s, %s]),'%((f(*[v+1 for v in HD]),)*2),
'        limb([[0, -1, 24], [0, -1, -30]], d: [%s, %s], blend: 14),'%((f(78,71,57),)*2),
'        %s,'%pad(33.1,-16,1.5,', blend: 9'),
'        keep(%s),'%behind(2),'        keep(slab(rect(200, 200), 120, on: xy, at: [0, 0, 1.6]))','      ], blend: 0)',
'    ], blend: 0), blend: 0)',
'  ], blend: 1, detail: 0.45)',
'  // Dégagement pour le contour noir','  frame devant = '+eye(24),'  sketch masque_plan on devant { contour = circle(r: 28) }' ,
'']
G=[g for g in G if g]
G=G[:-2]
o=pt(0,0,0)
G+=['  frame devant = '+eye(3.7),'  sketch masque_plan on devant { contour = round(%s, 2) + rect(57.6, 60, center: [0, -30]) + rect(49, 14, center: [0, 17], corner: 3) + rect(59.5, 10, center: [0, 7], corner: 2) }'%outl(0.7),'  masque = cut(masque_plan, depth: 20)',
"  // Sortie d'air chaud, à l'arrière de la calotte",'  sketch air_plan on xz(-20) { fentes = repeat(slot(from: [0, 62], to: [0, 68], width: 2.2), at: [[-9, 0], [-3, 0], [3, 0], [9, 0]]) }','  air = cut(air_plan, depth: 40)',
'  // Dessous plat, pour poser sur le plateau']
lz=-(H-0.7); by,bz=CY+lz*math.sin(th),CZ+lz*math.cos(th)
G+=['  frame dessous = place(origin: %s, z: [0, %.6f, %.6f], x: [1, 0, 0])'%(f(0,by,bz),math.sin(th),math.cos(th)),'  sketch dessous_plan on dessous { tout = rect(200, 200) }','  coupe = cut(dessous_plan, depth: 60)',REP,
'  frame print_bed = place(origin: %s, z: [0, %.6f, %.6f], x: [1, 0, 0])'%(f(0,by,bz),-math.sin(th),-math.cos(th)),'}']
open(P+'bonnet.part.txt','w').write('\n'.join(G)+'\n')

open(P+'main.asm.txt','w').write("""partdown 2
assembly "Bosqui" {
  use tete = part("tete.part")
  use masque = part("masque.part")
  use ecran = part("ecran.part")
  use bonnet = part("bonnet.part")
  use regard = part("regard.part")
  use paupiere = part("paupiere.part")
  joint regard_pose = fixed(tete.repere, regard.repere, same_way: true)
  joint paupiere_pose = fixed(tete.repere, paupiere.repere, same_way: true)
  joint masque_pose = fixed(tete.repere, masque.repere, same_way: true)
  joint ecran_pose = fixed(tete.repere, ecran.repere, same_way: true)
  // Le bonnet se soulève
  joint soulever = prismatic(tete.repere, bonnet.repere, same_way: true, limit: 0..60, at: 0)
}
""")
