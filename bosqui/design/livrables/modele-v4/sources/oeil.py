import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf
S=466;K=2;n=S*K;mm=S/43.76*K
y,x=np.mgrid[0:n,0:n].astype(np.float32);x=(x+.5-n/2)/mm;y=-(y+.5-n/2)/mm
R=21.88;rng=np.random.default_rng(4)
stops=[(0,'0b0e14'),(.40,'141a25'),(.56,'222b3b'),(.68,'435069'),(.78,'8591a6'),(.88,'cfd5de'),(1,'ffffff')]
rs=[a for a,_ in stops];cs=np.array([[int(c[i:i+2],16) for i in(0,2,4)] for _,c in stops],float)
# Iris en U large sous la paupiere, d'apres le trace de Laurent
X,Y=x,y+4.5;B=np.where(Y<0,11.4,14.0)
th=np.arctan2(Y/B,X/16.3);r=np.hypot(X/16.3,Y/B)
f=rng.normal(size=720);f=gf(np.r_[f,f,f],2.2)[720:1440];f/=f.std()
fib=np.interp((th+np.pi)/(2*np.pi)*720,np.arange(720),f,period=720)
r2=r*(1+.009*fib*np.clip((r-.45)/.35,0,1))
ir=np.stack([np.interp(r2,rs,cs[:,k]) for k in range(3)],-1)
white=255-6*np.clip((np.hypot(x,y)/R-.6)/.4,0,1)[...,None]*np.array([.8,1,1.3])
img=white*ir/255
g=gf(rng.normal(size=(n,n)),1.3*K);g/=g.std()
edge=-4.0+6*(np.abs(x)/21)**2.5  # paupiere qui pend au milieu
cv=lambda d,s:np.exp(-(((y-edge)-d*(1-.18*(x/20)**2))/s)**2)
L=40+2.2*g+14*cv(.35,.35)-20*cv(1.95,.28)+12*cv(2.55,.35)-17*cv(4.25,.24)+10*cv(4.75,.35)-10*np.clip(((y-edge)-9)/14,0,1)
lid=np.stack([L,L,L*1.04],-1)
m=np.clip((y-edge)*mm+.5,0,1)[...,None]
sh=1-.55*np.exp(-np.clip(edge-y,0,None)/1.1)[...,None]
circ=np.clip((R-np.hypot(x,y))*mm+.5,0,1)[...,None]
def save(a,name,mode='RGB'):Image.fromarray(np.clip(a,0,255).astype(np.uint8),mode).resize((S,S),Image.LANCZOS).save('/home/claude/oeil/'+name)
save((img*sh*(1-m)+lid*m)*circ,'oeil_fatigue_466.png')
save(img*circ,'oeil_ouvert_466.png')
save(np.dstack([lid,(m*circ*255)]),'paupiere_466.png','RGBA')
a=1-np.clip(ir.min(-1)/255,0,1);col=np.where(a[...,None]>.004,(ir-255*(1-a[...,None]))/np.maximum(a[...,None],.004),0)
save(np.dstack([col,a*255]),'iris_466.png','RGBA')
