# Extrait la bouche au marqueur du dessin de Laurent. Ecrit bouche.js (encre + chemin du geste)
import cv2,numpy as np,glob,json,sys
f=sys.argv[1];a=cv2.imread(f).astype(np.float32);k=1932/a.shape[1];a=cv2.resize(a,(1932,round(a.shape[0]*k)),interpolation=cv2.INTER_AREA) if k!=1 else a
al=np.clip((a[...,2]-np.maximum(a[...,1],a[...,0])-10)/232,0,1);al[:1120]=0;h=al.shape[0];print(a.shape)
G,D,B=110,140,140;A=cv2.copyMakeBorder(al,0,B,G,D,cv2.BORDER_CONSTANT)
def poly(p):                       # bouts coupes par le bord de la photo, prolonges de quelques millimetres
    m=np.zeros_like(A);cv2.fillPoly(m,[np.array([(x+G,y) for x,y in p],np.int32)],1.);return cv2.GaussianBlur(m,(0,0),2)
def bord_v(x):                     # portion encree sur un bord vertical
    y=np.nonzero(al[:,x]>.4)[0];return y.min(),y.max()
y0,y1=bord_v(2);z0,z1=bord_v(1929);x=np.nonzero(al[-3]>.4)[0];s=np.split(x,np.nonzero(np.diff(x)>40)[0]+1);print('bords',(y0,y1),(z0,z1),[(q[0],q[-1]) for q in s])
E1=[[(4,y0),(-10,y0+10),(-16,(y0+y1)//2),(4,y1)],[(1928,z0),(1955,z0+22),(1972,z0+75),(1966,z0+130),(1928,z1)]]
for q in s:
    if len(q)<30:continue
    l,r=q[0],q[-1]
    E1.append([(l,h-3),(r,h-3),(int(l+.73*(r-l)),h+int(.57*(r-l)))] if l>900 else [(l,h-3),(r,h-3),(int(l+.25*(r-l)),h+int(.22*(r-l)))])
for p in E1:A=np.maximum(A,poly(p)*.97)
# chemin du geste, releve sur le dessin
C=np.array([(222,1950),(165,1680),(95,1385),(170,1352),(350,1545),(565,1800),(585,1500),(640,1262),(730,1290),(850,1540),(985,1800),(1080,1540),(1210,1240),(1330,1290),(1330,1500),(1345,1745),(1520,1510),(1750,1290),(1880,1350),(1800,1660),(1680,1990)],float)
# courbure : le dessin est enroule sur un arc de rayon RA, les bouts descendent
RA,XC,YC=2400.,981.,1560.;A=cv2.copyMakeBorder(A,0,330,0,0,cv2.BORDER_CONSTANT);B+=330
yy,xx=np.mgrid[0:A.shape[0],0:A.shape[1]].astype(np.float32);xx-=G+XC;yy=YC+RA-yy
A=cv2.remap(A,(np.arctan2(xx,yy)*RA+G+XC).astype(np.float32),(YC+RA-np.hypot(xx,yy)).astype(np.float32),cv2.INTER_CUBIC,borderValue=0).clip(0,1)
th=(C[:,0]-XC)/RA;rr=RA-C[:,1]+YC;C=np.c_[XC+np.sin(th)*rr,YC+RA-np.cos(th)*rr]
l=np.nonzero(A.max(1)>.02)[0];B=l[-1]+20-h;A=A[:h+B];print('encre',l[0],l[-1],np.nonzero(A.max(0)>.02)[0][[0,-1]]-G)
Y0=l[0]-20;A=A[Y0:];w=1120;S=(w,round(A.shape[0]*w/A.shape[1]));A=cv2.resize(A,S,interpolation=cv2.INTER_AREA)
import base64;ok,b=cv2.imencode('.png',(A*255).round().astype('uint8'),[cv2.IMWRITE_PNG_COMPRESSION,9])
json.dump(d:=dict(x0=-G,x1=1932+D,y0=int(Y0),y1=int(h+B),chemin=C.astype(int).tolist(),img='data:image/png;base64,'+base64.b64encode(b).decode()),open('/tmp/b.json','w'))
open('bouche.js','w').write('export default '+json.dumps(d,separators=(',',':'))+';\n');print(S,len(b))
