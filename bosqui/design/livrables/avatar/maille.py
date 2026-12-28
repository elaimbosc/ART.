# Allège les pièces du modèle v4 et les écrit dans maille.js (positions int16, normales int8, index uint16)
import trimesh,numpy as np,fast_simplification as fs,base64,json
from scipy.spatial import cKDTree
src=trimesh.load('modele-v4/bosqui-v4.glb',process=False)
C=np.array([0,40,-4.]);out={}
def rond(P,F):
    # Dessous plat du robot -> dessous bombe : la tete flotte, elle n'est plus posee
    bas=(P[F][:,:,1]<-33).any(1);v,f=trimesh.remesh.subdivide_to_size(P,F[bas],2.5);P2=np.vstack([P,v]);F2=np.vstack([F[~bas],f+len(P)])
    c=P[P[:,1]<P[:,1].min()+.3];o=(c.max(0)+c.min(0))/2;h=(c.max(0)-c.min(0))/2;print('base',o.round(1),h.round(1))
    r=np.hypot((P2[:,0]-o[0])/h[0],(P2[:,2]-o[2])/h[2]);k=np.clip((-33-P2[:,1])/7,0,1);k=k*k*(3-2*k)
    P2[:,1]-=k*10.5*np.clip(1-r**2,0,1);return P2,F2
def piece(n,cible,ouvre=35):
    m=src.geometry[n];P=np.asarray(m.vertices)*1000-C;F=np.asarray(m.faces);
    if n=='tete':P,F=rond(P,F)
    w=trimesh.Trimesh(P,F,process=False);w.merge_vertices(merge_norm=True,merge_tex=True);w.update_faces(w.nondegenerate_faces())
    v,f=fs.simplify(w.vertices.astype(np.float32),w.faces.astype(np.int32),target_count=cible) if len(w.faces)>cible else (w.vertices,w.faces)
    s=trimesh.Trimesh(v,f,process=False);s=trimesh.graph.smooth_shade(s,angle=np.radians(ouvre))
    v,f,nn=np.asarray(s.vertices),np.asarray(s.faces),np.asarray(s.vertex_normals)
    assert len(v)<65536
    k=250.
    b=lambda a,t:base64.b64encode(a.astype(t).tobytes()).decode()
    out[n]=dict(p=b(np.round(v*k),'<i2'),n=b(np.round(nn*127),'i1'),i=b(f.ravel(),'<u2'));print(n,len(v),len(f),v.min(0).round(1),v.max(0).round(1))

HF=-1.
def coque():
    # Coque lisse : rayon mesure sur la vraie tete par lancer de rayons, puis lisse. Pas de prise ni de fentes, dessous rond.
    m=src.geometry['tete'];t=trimesh.Trimesh(np.asarray(m.vertices)*1000-C,m.faces)
    s=trimesh.creation.icosphere(5);D=s.vertices/np.linalg.norm(s.vertices,axis=1)[:,None]
    A,B,E,cy,cz,e=41.45,38.,40.96,-8.,3.67,2.15
    lo,hi=np.zeros(len(D)),np.full(len(D),80.)
    for _ in range(40):
        r=(lo+hi)/2;q=D*r[:,None];g=np.abs(q[:,0]/A)**e+np.abs((q[:,1]-cy)/B)**e+np.abs((q[:,2]-cz)/E)**e;lo=np.where(g<1,r,lo);hi=np.where(g<1,hi,r)
    loc,ir,_=t.ray.intersects_location(D*150,-D,multiple_hits=False);d=D[ir];ax=np.array([0,.2419,.9703])
    ok=(loc[:,1]>-34)&(d@ax<.74)&(loc[:,1]<12);res=np.zeros(len(D));w=np.where(D[:,1]<-.7,.6,.05);res[ir[ok]]=np.linalg.norm(loc[ok],axis=1)-r[ir[ok]];w[ir[ok]]=1
    M=np.stack([D[:,0]**(2*a)*D[:,1]**b*D[:,2]**c for a in range(3) for b in range(5) for c in range(5) if 2*a+b+c<=5],1)
    for _ in range(4):
        k=np.linalg.lstsq(np.vstack([M*w[:,None],np.eye(M.shape[1])*.5]),np.r_[res*w,np.zeros(M.shape[1])],rcond=None)[0];z=res-M@k;w=np.where((w==.05)|(D[:,1]<-.7),w,1/(1+(z/1.)**2))
    print('ecart mm',np.percentile(np.abs(z[ir[ok]]),[50,90]).round(2));R=r+M@k;v=D*R[:,None]
    v[:,1]=np.where(v[:,1]>16,16+(v[:,1]-16)*.35,v[:,1])          # le haut reste sous le bonnet
    o=np.array([0,-3.95,32.7]);h=(v-o)@ax;h2=-3*np.log(np.exp(-h/3)+np.exp(-HF/3));v=v+(h2-h)[:,None]*ax;h=h2   # devant aplati derriere le contour de l'oeil
    rr=np.linalg.norm((v-o)-h[:,None]*ax,axis=1)
    f=s.faces[~((rr<25.8)&(h>-14))[s.faces].any(1)]                    # ouverture de l'oeil, cachee par le contour
    n=np.asarray(trimesh.Trimesh(v,s.faces,process=False).vertex_normals);u=np.unique(f);ix=np.zeros(len(v),int);ix[u]=np.arange(len(u))
    b=lambda a,t:base64.b64encode(a.astype(t).tobytes()).decode()
    out['tete']=dict(p=b(np.round(v[u]*250),'<i2'),n=b(np.round(n[u]*127),'i1'),i=b(ix[f].ravel(),'<u2'));print('tete',len(u),len(f),v.min(0).round(1),v.max(0).round(1))
    # logo BOSC, pose sur la coque a l'arriere
    from scipy.interpolate import RBFInterpolator
    from PIL import Image
    import io
    a=np.asarray(Image.open(LOGO).convert('RGBA')).astype(float);ink=a[...,3]/255*(1-a[...,:3].max(-1)/255);ys,xs=np.nonzero(ink>.5);ink=ink[ys.min():ys.max()+1,xs.min():xs.max()+1]
    W=26.;H=W*ink.shape[0]/ink.shape[1];im=np.zeros(ink.shape+(4,),'uint8');im[...,3]=ink*255;im=Image.fromarray(im).resize((512,round(512*H/W)),Image.LANCZOS);f=io.BytesIO();im.save(f,'PNG',optimize=True)
    X,Y=np.meshgrid(np.linspace(-1,1,25),np.linspace(-1,1,9));x,y=-X*W/2,Y*H/2-23.5;ar=v[:,2]<-5;z=RBFInterpolator(v[ar][:,:2],v[ar][:,2],neighbors=24)(np.c_[x.ravel(),y.ravel()])
    G=np.c_[x.ravel(),y.ravel(),z-.25];q=np.arange(24*8);q=q//24*25+q%24;T=np.vstack([np.c_[q,q+1,q+26],np.c_[q,q+26,q+25]])
    out['logo']=dict(p=b(np.round(G*250),'<i2'),uv=[round(float(c),4) for c in np.c_[(X.ravel()+1)/2,(Y.ravel()+1)/2].ravel()],i=b(T.ravel(),'<u2'),img='data:image/png;base64,'+base64.b64encode(f.getvalue()).decode());print('logo',W,round(H,1),len(f.getvalue()))
LOGO='logo.png'  # image du logo BOSC, fond transparent (non incluse)
coque()

def bonnet():
    # Bonnet sans fentes ni rainures sculptees (copie du modele) : le tricot est fait par la texture
    d=json.load(open(AV));b=[b for b in d['bodies'] if 'bonnet' in b['id']][0];s=d['shapes'][b['shape']]
    P=np.frombuffer(base64.b64decode(s['positions']),'<f4').reshape(-1,3);P=np.stack([P[:,0],P[:,2],-P[:,1]],1)-C;F=np.frombuffer(base64.b64decode(s['indices']),'<u4').reshape(-1,3)
    w=trimesh.Trimesh(P,F,process=False);w.merge_vertices(merge_norm=True,merge_tex=True);w.update_faces(w.nondegenerate_faces())
    v,f=fs.simplify(w.vertices.astype(np.float32),w.faces.astype(np.int32),target_count=17000)
    s=trimesh.graph.smooth_shade(trimesh.Trimesh(v,f,process=False),angle=np.radians(60));v,f,nn=map(np.asarray,(s.vertices,s.faces,s.vertex_normals))
    k=lambda a,t:base64.b64encode(a.astype(t).tobytes()).decode()
    fn,c=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]),v[f].mean(1)-[0,4,1];fn/=np.linalg.norm(fn,axis=1)[:,None]+1e-9
    # faces du dehors seulement, pour les poils
    _,ray,_=trimesh.Trimesh(v,f,process=False).ray.intersects_location(v[f].mean(1)+fn*.05,fn,multiple_hits=False);cache=np.zeros(len(f),bool);cache[ray]=True
    dehors=((fn*c).sum(1)>0)&(~cache|(c[:,1]>16))
    out['bonnet']=dict(p=k(np.round(v*250),'<i2'),n=k(np.round(nn*127),'i1'),i=k(np.r_[f[dehors],f[~dehors]].ravel(),'<u2'),dehors=int(dehors.sum())*3)
    out['tricot']='data:image/jpeg;base64,'+base64.b64encode(open('tricot.jpg','rb').read()).decode()
    print('bonnet',len(v),len(f),'dehors',dehors.sum(),v.min(0).round(1),v.max(0).round(1))
AV='bonnet_sans_fentes.json'  # export du bonnet sans fentes ni rainures (non inclus)
bonnet();piece('masque',3550)
open('maille.js','w').write('// Formes allégées du modèle Bosqui v4, en 1/250 mm. Fichier généré par maille.py.\nexport default '+json.dumps(out,separators=(',',':'))+';\n')
