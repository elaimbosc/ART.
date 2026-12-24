import json,base64,numpy as np,cv2,triangle,trimesh
from PIL import Image
SRC='/tmp/claude-tool-results/1e35fa82-f426-529c-8beb-25375bf4a270/mcp-Google_Drive-blob-1798145009422-ee7kb2-d81b44c3.png'
W=14.0;CZ=20.0;DEP=0.6
# surface exterieure arriere, ajustee sur le maillage
d=json.load(open('x/built_v4.json'));b=[b for b in d['bodies'] if b['id'].endswith('#tete')][0];s=d['shapes'][b['shape']]
f=lambda k:np.frombuffer(base64.b64decode(s[k]),'<f4').reshape(-1,3).astype(float)
P,N=f('positions'),f('normals');k=(N[:,1]>.6)&(P[:,1]>28)&(abs(P[:,0])<20)&(P[:,2]>10)&(P[:,2]<28);P=P[k]
B=lambda x,z:np.stack([(x/20)**i*((z-19)/9)**j for i in range(0,7,2) for j in range(5)],1)
w=np.ones(len(P),bool)
for _ in range(8):
    c=np.linalg.lstsq(B(P[w,0],P[w,2]),P[w,1],rcond=None)[0];r=P[:,1]-B(P[:,0],P[:,2])@c;w=abs(r)<max(.04,2.5*r[w].std())
print('ajustement',w.sum(),len(P),abs(r[w]).max())
surf=lambda x,z:B(x,z)@c
# trace du logo
a=np.asarray(Image.open(SRC).convert('RGBA')).astype(np.float32);ink=a[...,3]/255*(1-a[...,:3].max(-1)/255)
m=cv2.resize(ink,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC);m=(m>.5).astype('uint8')
cs,h=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
ys,xs=np.nonzero(m);x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max();sc=W/(x1-x0);cx,cy=(x0+x1)/2,(y0+y1)/2
print('taille',W,(y1-y0)*sc,'contours',len(cs))
V=[];S=[];H=[];n=0;holes=[]
for i,q in enumerate(cs):
    A=cv2.contourArea(q)
    if A*sc*sc<.02:print('ignore',A*sc*sc);continue
    q=cv2.approxPolyDP(q,1.3,True)[:,0].astype(float);q=np.stack([-(q[:,0]-cx)*sc,CZ-(q[:,1]-cy)*sc],1)
    if h[0][i][3]>=0:
        import shapely.geometry as g;H.append(g.Polygon(q).representative_point().coords[0]);print('trou mm2',round(A*sc*sc,2))
    V.append(q);S.append(np.stack([np.arange(len(q)),(np.arange(len(q))+1)%len(q)],1)+n);n+=len(q)
V=np.vstack(V);S=np.vstack(S)
t=triangle.triangulate(dict(vertices=V,segments=S,holes=np.array(H)),'pq25a0.25')
X=t['vertices'];T=t['triangles'];M=len(X)
lo=np.c_[X[:,0],surf(X[:,0],X[:,1])-DEP,X[:,1]];hi=np.c_[X[:,0],np.full(M,46.),X[:,1]]
e=np.vstack([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]);es={tuple(x) for x in e};bd=[x for x in es if (x[1],x[0]) not in es]
F=[T,T[:,::-1]+M]+[np.array([[y,x,x+M],[y,x+M,y+M]]) for x,y in bd]
me=trimesh.Trimesh(np.vstack([lo,hi]),np.vstack(F),process=False)
if me.volume<0:me.invert()
print(me.is_watertight,me.is_winding_consistent,len(me.faces),me.bounds)
open('cad-6160/project/logo_bosc.stl.txt','w').write(base64.b64encode(me.export(file_type='stl')).decode())
import shapely.geometry as g
from shapely.ops import unary_union
p=unary_union([g.Polygon(X[q]) for q in T]);z=g.box(*p.buffer(1).bounds).difference(p)
for nm,o in(('trait',p),('relief',z)):print(nm,'perdu sous 0,4 mm:',round(o.area-o.buffer(-.2).buffer(.2).area,2),'mm2 sur',round(o.area,1))
