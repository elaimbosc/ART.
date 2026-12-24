# Animation de veille : l'oeil regarde autour de lui. Boucle de 12 s, 30 images/s, 466 x 466 px
import cv2,json,numpy as np,subprocess,sys
S=466;FPS=30;DUR=12.0
rd=lambda n:cv2.imread('/home/claude/oeil/'+n,cv2.IMREAD_UNCHANGED).astype(np.float32)/255
I,L=rd('iris_466.png'),rd('paupiere_466.png')
for a in(I,L):a[...,:3]*=a[...,3:]
# Paupiere prolongee vers le haut : le calque d'origine est coupe en rond, il ne suffit pas pour fermer l'oeil
H=300;c0=S/2;X=(np.arange(S)+.5-c0)/(c0/21.88);bord=c0-(.75-.9*(np.abs(X)/21)**2)*(c0/21.88)
Y=np.arange(-H,S)[:,None]+.5;al=np.clip(bord[None]-Y+.5,0,1).astype(np.float32)
t0=L[60:200,130:336,:3];t0=np.hstack([t0,t0[:,::-1]]);t0=np.vstack([t0,t0[::-1]]);tx=np.tile(t0,(4,3,1))[:S+H,:S]
P=np.zeros((S+H,S,4),np.float32);P[...,:3]=tx;prox=np.clip(1-(bord[None]-Y)/22,0,1)[...,None]
o=np.pad(L,((H,0),(0,0),(0,0)));ok=np.clip((o[...,3:]-.98)*50,0,1)*np.minimum(1,prox*4)
P[...,:3]=P[...,:3]*(1-ok)+o[...,:3]*ok;P[...,3]=1;P*=al[...,None]
# (debut s, duree s, x px, y px) : regard, x vers la droite, y vers le bas
G=[(0.9,.16,-78,4),(2.1,.10,-62,10),(3.2,.22,80,-4),(4.3,.10,66,4),(5.3,.20,40,-34),(6.5,.12,52,-30),(7.4,.24,-46,30),(8.5,.10,-34,34),(9.6,.22,0,0)]
B=[(3.16,.26),(7.36,.28),(10.6,.55)]  # clignements : debut, duree
ease=lambda u:(lambda u:u*u*(3-2*u))(min(max(u,0),1))
def gaze(t):
    x=y=0.
    for s,d,gx,gy in G:
        k=ease((t-s)/d);x+=(gx-x)*k;y+=(gy-y)*k
    w=2*np.pi*t/DUR;return x+1.6*np.sin(3*w),y+1.2*np.sin(4*w)
def blink(t):
    v=0
    for s,d in B:
        u=(t-s)/d
        if 0<u<1:v=max(v,ease(u/.38) if u<.38 else 1-ease((u-.38)/.62))
    return v
yy,xx=np.mgrid[:S,:S];disc=np.clip(S/2-np.hypot(xx-S/2+.5,yy-S/2+.5)+.5,0,1)[...,None].astype(np.float32)
def frame(t):
    x,y=gaze(t);b=blink(t);c=S/2
    kx=1-.10*(abs(x)/80)**2;ky=1-.10*(abs(y)/80)**2;cy=c+28
    M=np.float32([[kx,0,c-kx*c+x],[0,ky,cy-ky*cy+y]])
    im=np.ones((S,S,3),np.float32)
    i=cv2.warpAffine(I,M,(S,S),flags=cv2.INTER_LINEAR);im=im*(1-i[...,3:])+i[...,:3]
    dy=(1-b)*(.55*y)+b*250
    l=cv2.warpAffine(P,np.float32([[1,0,0],[0,1,dy-H]]),(S,S),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    return im*(1-l[...,3:])+l[...,:3]
if __name__=='__main__':
    n=int(FPS*DUR);O='/home/claude/oeil/veille_466.mp4'
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{S}x{S}','-r',str(FPS),'-i','-','-c:v','libx264','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',O],stdin=subprocess.PIPE)
    for k in range(n):
        f=frame(k/FPS)*disc;p.stdin.write((np.clip(f[...,::-1],0,1)*255+.5).astype('uint8').tobytes())
    p.stdin.close();p.wait()
    k=P[H-280:].copy();k[...,:3]/=np.maximum(k[...,3:],1e-4);cv2.imwrite('/home/claude/oeil/paupiere_longue.png',(np.clip(k,0,1)*255+.5).astype('uint8'))
    json.dump({'duree_s':DUR,'images_par_s':FPS,'regard':[dict(debut_s=a,duree_s=b,x_px=c,y_px=d) for a,b,c,d in G],'clignements':[dict(debut_s=a,duree_s=b) for a,b in B],'paupiere_suit_le_regard':.55},open('/home/claude/oeil/veille.json','w'),indent=1)
    d=np.abs(frame(0)-frame(DUR)).max();print('ecart debut/fin',float(d))
    T=[0,1.5,3.26,3.8,5.8,8,9,10.81];w=np.hstack([frame(t)*disc+(1-disc)*.6 for t in T[:4]]),np.hstack([frame(t)*disc+(1-disc)*.6 for t in T[4:]])
    cv2.imwrite('/home/claude/x/v.png',cv2.resize((np.clip(np.vstack(w),0,1)*255).astype('uint8'),None,fx=.75,fy=.75,interpolation=cv2.INTER_AREA))
