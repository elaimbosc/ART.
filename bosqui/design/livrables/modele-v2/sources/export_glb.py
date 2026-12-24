import json,base64,struct,re,sys
import numpy as np
d=json.load(open('x/built.json'));out=sys.argv[1]
fc={}
for b in d['bodies']:
    n=b['id'].split('#')[1]
    for f,h in re.findall(r'color (\w+)\.\w+ "(#\w+)"',open(f'cad-6160/project/{n}.part.txt').read()): fc[n,f]=h
lin=lambda c:c/12.92 if c<=.04045 else((c+.055)/1.055)**2.4
mats=[];mi={};views=[];acc=[];buf=b'';meshes=[];nodes=[];tri=0
def mat(h):
    if h not in mi:
        mi[h]=len(mats);c=[lin(int(h[i:i+2],16)/255) for i in(1,3,5)]
        mats.append({'name':h,'pbrMetallicRoughness':{'baseColorFactor':c+[1],'metallicFactor':0,'roughnessFactor':.7}})
    return mi[h]
def add(a,target,typ,ct,mm=False):
    global buf
    r=a.tobytes();views.append({'buffer':0,'byteOffset':len(buf),'byteLength':len(r),'target':target});buf+=r
    e={'bufferView':len(views)-1,'componentType':ct,'count':len(a),'type':typ}
    if mm:e['min']=a.min(0).tolist();e['max']=a.max(0).tolist()
    acc.append(e);return len(acc)-1
for b in d['bodies']:
    n=b['id'].split('#')[1];s=d['shapes'][b['shape']]
    dec=lambda k,t:np.frombuffer(base64.b64decode(s[k]),t)
    P=dec('positions','<f4').reshape(-1,3);N=dec('normals','<f4').reshape(-1,3);I=dec('indices','<u4')
    rot=lambda v:np.stack([v[:,0],v[:,2],-v[:,1]],1).astype('<f4')
    p=add(rot(P)/np.float32(1000),34962,'VEC3',5126,True);q=add(rot(N),34962,'VEC3',5126)
    g={}
    for f,bf in zip(s['faces'],b['faces']):
        h=next((fc[n,x] for x in bf['features'] if (n,x) in fc),b['color'])
        g.setdefault(h,[]).append(I[3*f['first']:3*(f['first']+f['count'])])
    pr=[{'attributes':{'POSITION':p,'NORMAL':q},'indices':add(np.concatenate(v).astype('<u4'),34963,'SCALAR',5125),'material':mat(h)} for h,v in g.items()]
    t=sum(len(x) for v in g.values() for x in v)//3;assert t==len(I)//3;tri+=t
    meshes.append({'name':n,'primitives':pr});nodes.append({'name':n,'mesh':len(meshes)-1})
nodes.append({'name':'Bosqui','children':list(range(len(nodes)))})
j=json.dumps({'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':[len(nodes)-1]}],'nodes':nodes,'meshes':meshes,'materials':mats,'accessors':acc,'bufferViews':views,'buffers':[{'byteLength':len(buf)}]},separators=(',',':')).encode()
j+=b' '*(-len(j)%4);buf+=b'\0'*(-len(buf)%4)
open(out,'wb').write(struct.pack('<4sIII4s',b'glTF',2,20+len(j)+8+len(buf),len(j),b'JSON')+j+struct.pack('<I4s',len(buf),b'BIN\0')+buf);print(tri,len(mats))
