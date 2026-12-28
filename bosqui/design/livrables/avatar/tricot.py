# Texture de tricot répétable (3 mailles x 4 rangs) : R,V = pente du relief, B = hauteur. Écrit tricot.jpg
import numpy as np,cv2
W,H=384,512;C,R=3,4;S=2;w,h=W*S,H*S
rng=np.random.default_rng(4)
def bruit(sx,sy):   # bruit doux qui se répète
    f=np.fft.fft2(rng.standard_normal((h,w)));fx=np.fft.fftfreq(w)[None]*w;fy=np.fft.fftfreq(h)[:,None]*h
    n=np.real(np.fft.ifft2(f*np.exp(-(fx/sx)**2-(fy/sy)**2)));return n/n.std()
Y,X=np.mgrid[0:h,0:w].astype(float);x=X/w*C+.012*bruit(9,14);y=(h-1-Y)/h*R+.015*bruit(9,14)
Z=np.zeros((h,w))-.6
fib=bruit(190,190);fin=bruit(420,420)
for c in range(-1,C+1):
    for r in range(-3,R+3):
        for s in(-1,1):
            # une jambe du V : part du bas au centre, monte en s'écartant
            t=np.clip((y-r)/1.3,0,1);cx=c+.5+s*(.10+.27*t);dy=(y-r)-1.3*t
            lar=.205*(.62+.38*np.sin(np.pi*np.clip(t*.92+.04,0,1)))
            d=np.hypot((x-cx)*(.94),dy*.8)/lar;k=np.sqrt(np.clip(1-d*d,0,None))
            tors=.5+.5*np.cos((t*8.5+s*(x-cx)/lar*1.25)*np.pi)           # torsion du fil
            z=k*(.62+.12*tors)+.42*(1-t)+.05*fib*k+.035*fin*k;z[k<=0]=-9;Z=np.maximum(Z,z)
Z=cv2.GaussianBlur(np.tile(Z,(3,3)),(0,0),1.8)[h:2*h,w:2*w]
dx=(np.roll(Z,-1,1)-np.roll(Z,1,1))*w/C/2;dy=(np.roll(Z,1,0)-np.roll(Z,-1,0))*h/R/2
g=lambda a:np.clip(.5-a*.085,0,1)
b=np.clip((Z-np.percentile(Z,1))/(np.percentile(Z,99)-np.percentile(Z,1)),0,1)
im=np.dstack([b,g(dy),g(dx)]);im=cv2.resize((im*255).astype('uint8'),(W,H),interpolation=cv2.INTER_AREA)
cv2.imwrite('tricot.jpg',im,[cv2.IMWRITE_JPEG_QUALITY,88,cv2.IMWRITE_JPEG_SAMPLING_FACTOR,cv2.IMWRITE_JPEG_SAMPLING_FACTOR_444])
cv2.imwrite('tricot_vue.png',np.hstack([np.tile(im,(1,2,1)),np.tile(cv2.cvtColor(im[...,0],cv2.COLOR_GRAY2BGR),(1,2,1))]))
