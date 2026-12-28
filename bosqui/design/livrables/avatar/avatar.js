// Bosqui, tête flottante. Tout le mouvement passe par des ressorts : on change une cible, le corps suit.
// const b = new Bosqui(canvas); b.humeur('timide'); b.regarde(x, y); b.touche(); b.parle(true); b.dors();
import * as THREE from 'three';
import maille from './maille.js';
import trait from './bouche.js';

// Pose de chaque humeur. paupiere : 0 ouverte, 1 fermée. oreilles : -1 tombantes, 1 dressées. bonnet : 1 enfoncé.
export const HUMEURS = {
  repos:   { paupiere: .47, oreilles: 0 },
  timide:  { paupiere: .43, oreilles: -.8, lacet: -.42, tangage: .16, roulis: .07, gx: .5, gy: -.45, iris: .86, bonnet: 1, z: -9, y: -2 },
  ennuye:  { paupiere: .60, oreilles: -.35, lacet: .3, tangage: -.05, roulis: -.12, gx: .75, gy: .3, y: -2 },
  fatigue: { paupiere: .73, oreilles: -.75, tangage: .2, roulis: .06, gy: -.35, y: -4, bonnet: .4 },
  curieux: { paupiere: .24, oreilles: .7, roulis: .17, tangage: -.03, iris: 1.06, z: 7, y: 1 },
  pense:   { paupiere: .52, oreilles: .15, lacet: .2, tangage: -.13, roulis: -.08, gx: .55, gy: .7, iris: .92, pente: -.07 },
  content: { paupiere: .30, bas: .62, oreilles: .5, roulis: .07, tangage: -.05, iris: 1.08, y: 2 },
  agace:   { paupiere: .57, oreilles: -.25, pente: .2, tangage: .08, iris: .9 },
  surpris: { paupiere: .03, oreilles: 1, iris: .74, tangage: -.09, y: 5, z: -3 },
  dessin:  { paupiere: .26, tangage: .03, gy: -.2, iris: .9, oreilles: .5, y: 13, z: -70 },
  choc:    { paupiere: .02, oreilles: 1, iris: .7, gy: -.3, tangage: -.07, y: 15, z: -85 },
  louche:  { paupiere: .2, oreilles: .7, iris: 1.02, roulis: .2, tangage: .1, gy: -.35, y: 17, z: -12 },
  doute:   { paupiere: .27, oreilles: .3, iris: 1, roulis: -.17, tangage: .08, gy: -.35, y: 23, z: 8 },
  recul:   { paupiere: .36, oreilles: -.3, iris: .92, gy: .1, y: 15, z: -42 },
  blase:   { paupiere: .5, gy: -.05, oreilles: -.1, tangage: -.02, y: 15, z: 50 },
  boude:   { paupiere: .62, oreilles: -.5, lacet: Math.PI, tangage: .06, y: -2 },
  dort:    { paupiere: 1, oreilles: -.9, tangage: .27, roulis: .1, y: -7, bonnet: .5 },
};
// raideur et amortissement de chaque ressort (amortissement 1 = aucun rebond)
const R = { lacet: [38, .8], tangage: [46, .74], roulis: [34, .68], y: [30, .62], z: [36, .8], gx: [240, .95], gy: [240, .95],
  paupiere: [170, 1], bas: [120, .95], pente: [90, 1], iris: [90, .7], oreilles: [120, .42], bonnet: [70, .7], ecrase: [210, .38], plus: [260, 1] };
const NEUTRE = { iris: 1, ecrase: 1 };
const alea = (a, b) => a + Math.random() * (b - a), borne = (v, a, b) => Math.min(b, Math.max(a, v));

const OEIL_V = `varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const OEIL_F = `precision highp float;varying vec2 q;
uniform vec2 regard;uniform float iris,paupiere,bas,pente,plus;
vec3 h(float r,float g,float b){return vec3(r,g,b)/255.;}
void main(){
  vec2 p=q/21.88;float a=fwidth(p.x)*.9,d=length(p);
  vec3 c=vec3(1.)-vec3(.018,.022,.028)*smoothstep(.55,1.,d);
  // iris large et flou, comme sur l'écran du robot
  vec2 e=regard*vec2(.36,.30)+vec2(0.,-.11);
  vec2 k=(p-e)/(vec2(.93,.86)*iris*(1.-.12*regard*regard));
  float r=length(k);
  vec3 i=mix(h(11.,14.,20.),h(20.,26.,37.),smoothstep(0.,.4,r));
  i=mix(i,h(34.,43.,59.),smoothstep(.4,.56,r));i=mix(i,h(67.,80.,105.),smoothstep(.53,.68,r));
  i=mix(i,h(133.,145.,166.),smoothstep(.64,.78,r));i=mix(i,h(207.,213.,222.),smoothstep(.74,.88,r));i=mix(i,vec3(1.),smoothstep(.84,1.02,r));
  c*=i;
  // le + du réveil
  vec2 u=abs(p);float t=.193,g=.58;float m=min(max(u.x-t,u.y-g),max(u.x-g,u.y-t));
  vec3 cp=mix(vec3(.02),vec3(1.),smoothstep(-a,a,m));c=mix(c,cp,plus);
  // paupières
  float haut=mix(1.12,-1.12,paupiere)-.07*p.x*p.x*(1.-paupiere)+pente*p.x;
  c*=1.-.42*exp(-max(haut-p.y,0.)/.07)*step(.02,paupiere);
  vec3 l=h(41.,41.,44.)*(1.05+.28*exp(-abs(p.y-haut)/.05)-.3*smoothstep(.1,1.2,p.y-haut));
  c=mix(c,l,smoothstep(-a,a,p.y-haut));
  float b=mix(-1.3,-.42,bas)+.42*bas*(1.-p.x*p.x);
  c=mix(c,h(41.,41.,44.)*1.02,smoothstep(-a,a,b-p.y)*step(.01,bas));
  c=mix(c,vec3(.022),smoothstep(1.-a,1.+a,d));
  gl_FragColor=vec4(c,1.);
}`;

// Bouche au marqueur : l'encre apparaît le long du geste, entre fin (u.x) et début (u.y)
const BOUCHE_F = `precision highp float;varying vec2 q;uniform sampler2D uT;uniform vec3 pts[21];uniform vec2 u;
void main(){float e=texture2D(uT,vec2(q.x,1.-q.y)).r,m=1e9,s=0.;vec2 p=vec2(q.x,q.y*${((trait.y1 - trait.y0) / (trait.x1 - trait.x0)).toFixed(4)});
  for(int i=0;i<20;i++){vec2 a=pts[i].xy,b=pts[i+1].xy-a;float k=clamp(dot(p-a,b)/dot(b,b),0.,1.);vec2 v=p-a-b*k;float d=dot(v,v);if(d<m){m=d;s=mix(pts[i].z,pts[i+1].z,k);}}
  gl_FragColor=vec4(1.,0.,0.,e*smoothstep(-.0012,.0012,u.y-s)*smoothstep(-.0012,.0012,s-u.x));}`;
// Devant la bouche : sursaut, un œil sur chaque bout, un doute, puis il se lance. [seconde, humeur, regard x, y, élan]
const HESITE = [[0, 'choc', 0, -.3, -190], [.62, 'louche', -1, -.4, 60], [1.3, 'doute', 1, -.4, 40], [1.95, 'recul', 0, .35, -150], [2.6, 'blase', 0, 0, 130]];
const GRAND = 1.24, BAS = -12.5;   // taille du trait (1 = largeur de l'image) et hauteur : il passe sous l'œil sans le couvrir
const COINS = [0, 2, 5, 7, 10, 12, 15, 17, 20];   // un coup de marqueur entre deux coins

// Oreilles pliées, en commun entre la laine et les poils
const PLIE = `float cote=position.x<0.?-1.:1.;float poids=smoothstep(22.,40.,abs(position.x))*smoothstep(20.,40.,position.y);
  float ang=(cote<0.?uO.x:uO.y)*poids*cote;float ca=cos(ang),sa=sin(ang);mat2 tour=mat2(ca,sa,-sa,ca);vec2 pivot=vec2(cote*28.,24.);`;
// Tricot en coordonnées polaires autour du sommet : 45 côtes de 2 mailles, comme les rainures du robot
const TRICOT = `
vec3 lu(float col,vec2 q,float n,vec4 g){vec2 u=vec2(q.x*n/3.,q.y/4.);return textureGrad(uT,u,vec2(g.x*n/3.,g.y/4.),vec2(g.z*n/3.,g.w/4.)).rgb;}
vec3 tricot(vec3 p,out float h,out float creux){
  vec3 d=p-vec3(0.,2.,1.);float rho=length(d.xz),th=atan(d.x,d.z)/6.2831853,s=-atan(rho,d.y)*42./2.45;
  float a=dFdx(th),b=dFdy(th);a-=floor(a+.5);b-=floor(b+.5);vec4 g=vec4(a,dFdx(s),b,dFdy(s));
  vec3 t=mix(lu(45.,vec2(th,s),45.,g),lu(90.,vec2(th,s),90.,g),smoothstep(12.,17.,rho));
  float bord=smoothstep(2.,7.,rho),c=cos(th*6.2831853*45.),revers=1.-smoothstep(11.,15.,p.y);
  float cote=bord*mix(1.,.45,revers);
  h=mix(.75,t.b,bord);creux=mix(1.,mix(.28,1.,smoothstep(-1.,.1,c)),cote);
  return vec3((t.rg-.5)*2.6*bord+vec2(sin(th*6.2831853*45.)*.75*(1.-.5*c)*cote,0.),1.);
}`;
const POILS_V = `uniform vec2 uO;uniform vec3 uV;uniform float uN;varying vec3 vO,vN,vOn,vP;varying float vH;
void main(){${PLIE}vH=(float(gl_InstanceID)+.6)/uN;vec3 n=normal;vO=position;vOn=n;
  vec3 p=position+n*1.5*vH+(vec3(0.,-.35,0.)+uV*.9)*vH*vH;p.xy=tour*(p.xy-pivot)+pivot;n.xy=tour*n.xy;
  vN=normalMatrix*n;vec4 q=modelViewMatrix*vec4(p,1.);vP=q.xyz;gl_Position=projectionMatrix*q;}`;
const POILS_F = `precision highp float;varying vec3 vO,vN,vOn,vP;varying float vH;
vec3 ha(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
void main(){
  vec3 n=normalize(vOn),p=vO*2.3;p+=(sin(vO.yzx*1.7+vO.zxy*.9)*.55+sin(vO.zxy*3.1)*.3)*vH*1.3;   // les poils ondulent
  vec3 c=floor(p),r=ha(c+97.);float l=r.x*r.x*r.x*1.2;if(vH>l)discard;
  vec3 f=fract(p)-.5-(ha(c+11.)-.5)*.5;f-=n*dot(f,n);
  float e=.30*(1.-.75*vH/l),d=length(f),a=clamp((e-d)/max(fwidth(d),.02)+.5,0.,1.);if(a<.08)discard;
  vec3 N=normalize(vN),V=normalize(-vP);float bord=1.-max(dot(N,V),0.);
  float lum=.055+.075*(N.y*.5+.5)+.085*max(dot(N,normalize(vec3(-.4,.7,.6)))*.7+.3,0.)+.16*bord*bord*bord*(.4+.6*(N.y*.5+.5));
  gl_FragColor=vec4(vec3(1.,1.,1.05)*lum*(.35+.5*vH)*(.75+.5*r.y)+.014,a*.85);
}`;

function geo(o) {
  const lit = (s, T) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); };
  const g = new THREE.BufferGeometry(), p = lit(o.p, Int16Array);
  g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(p, v => v / 250), 3));
  if (o.n) g.setAttribute('normal', new THREE.BufferAttribute(lit(o.n, Int8Array), 3, true));
  g.setIndex(new THREE.BufferAttribute(lit(o.i, Uint16Array), 1));
  return g;
}

export class Bosqui {
  constructor(canvas, { calme = matchMedia('(prefers-reduced-motion:reduce)').matches, vivant = true } = {}) {
    this.c = canvas; this.calme = calme; this.vivant = vivant; this.t = 0; this.nom = 'repos'; this.fin = 0; this.dernier = 0;
    this.v = {}; this.d = {}; this.cible = {};
    for (const k in R) { this.v[k] = k === 'paupiere' ? 1 : NEUTRE[k] ?? 0; this.d[k] = 0; }
    this.oeil = { x: 0, y: 0, jusque: 0 }; this.saut = { x: 0, y: 0, a: 1 }; this.cligne = { a: 1.6, t: -1 }; this.tic = { a: 4, c: 1, v: 0 };
    this.soupir = 14; this.somme = 24; this.piques = []; this.caresse = 0; this.bavard = 0; this.lag = { a: 0, b: 0 }; this.ecoute = {};
    this.scene();
    this.o = new ResizeObserver(() => this.taille()); this.o.observe(canvas); this.taille();
    this.v.paupiere = .47; this.pas(1e-4); // une première image cachée prépare tout, l'entrée ne saccade pas
    let avant = 0;
    const boucle = ms => { this.raf = requestAnimationFrame(boucle); const dt = Math.min((ms - avant) / 1000, .05); this.mesure((ms - avant) / 1000); avant = ms; if (dt > 0) this.pas(dt); };
    this.raf = requestAnimationFrame(boucle);
  }
  on(nom, f) { (this.ecoute[nom] ??= []).push(f); return this; }
  dit(nom, x) { this.ecoute[nom]?.forEach(f => f(x)); }

  scene() {
    const r = this.r = new THREE.WebGLRenderer({ canvas: this.c, antialias: true, alpha: true, powerPreference: 'low-power' });
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.16;
    const s = this.s = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(22, 1, 50, 1500);
    // Studio doux : grands panneaux lumineux, reflets larges
    const e = new THREE.Scene(); e.background = new THREE.Color(.42, .42, .43);
    const pan = (x, y, z, w, h, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
    pan(-3, 5, 4, 5, 4, 5); pan(6, 2, 1, 2.5, 6, 3); pan(-6, 1, -3, 2, 6, 4); pan(4, 4, -5, 5, 3, 5); pan(0, -5, 0, 9, 9, .55);
    const pm = new THREE.PMREMGenerator(r); s.environment = pm.fromScene(e, .035).texture; pm.dispose();
    const cle = new THREE.DirectionalLight(0xfff6ea, 1.5); cle.position.set(-120, 220, 200); s.add(cle);
    const dos = new THREE.DirectionalLight(0xffffff, 1.6); dos.position.set(140, 90, -180); s.add(dos);

    const P = o => new THREE.MeshPhysicalMaterial(o);
    this.corps = new THREE.Group(); s.add(this.corps);
    const tete = geo(maille.tete);
    const peau = P({ color: 0xf3f0eb, roughness: .46, clearcoat: .3, clearcoatRoughness: .5, envMapIntensity: .9 });
    // les cornes plient avec les oreilles du bonnet
    this.uO = { value: new THREE.Vector2() }; this.uC = { value: 1 }; // uC : cornes rentrées sous le bonnet
    peau.onBeforeCompile = m => { m.uniforms.uO = this.uO; m.uniforms.uC = this.uC; m.vertexShader = 'uniform vec2 uO;uniform float uC;\n' + m.vertexShader
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${PLIE.replaceAll('uO.', 'uC*uO.')}objectNormal.xy=tour*objectNormal.xy;`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.xy=tour*(transformed.xy-pivot)*(1.-.32*uC*poids)+pivot;'); };
    this.corps.add(new THREE.Mesh(tete, peau));
    this.corps.add(new THREE.Mesh(geo(maille.masque), P({ color: 0x0b0b0d, roughness: .3, clearcoat: .7, clearcoatRoughness: .25, envMapIntensity: .8 })));
    const l = geo(maille.logo); l.setAttribute('uv', new THREE.BufferAttribute(Float32Array.from(maille.logo.uv), 2));
    const im = new THREE.TextureLoader().load(maille.logo.img); im.anisotropy = 8;
    this.corps.add(new THREE.Mesh(l, new THREE.MeshBasicMaterial({ map: im, transparent: true, opacity: .2, depthWrite: false, toneMapped: false })));
    this.habille(P);
    this.u = { regard: { value: new THREE.Vector2() }, iris: { value: 1 }, paupiere: { value: 1 }, bas: { value: 0 }, pente: { value: 0 }, plus: { value: 0 } };
    const oeil = new THREE.Mesh(new THREE.CircleGeometry(24.2, 96), new THREE.ShaderMaterial({ vertexShader: OEIL_V, fragmentShader: OEIL_F, uniforms: this.u, toneMapped: false }));
    oeil.position.set(0, -3.95 + .1, 32.7 + .4); oeil.rotation.x = -.2443; this.corps.add(oeil);
    // Ombre au sol
    this.uS = { value: .3 };
    this.sol = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { f: this.uS },
      vertexShader: 'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec2 q;uniform float f;void main(){float d=max(0.,1.-length(q));gl_FragColor=vec4(0.,0.,0.,f*d*d*(3.-2.*d));}' }));
    this.sol.rotation.x = -Math.PI / 2; this.sol.position.y = -73; s.add(this.sol);
    this.rayon = new THREE.Raycaster();
    // Bouche dessinée sur la vitre de l'écran : fixée à la caméra, elle ne bouge pas avec la tête
    const L = trait.x1 - trait.x0, pts = trait.chemin.map(([x, y]) => new THREE.Vector3((x - trait.x0) / L, (y - trait.y0) / L, 0));
    for (let i = 1; i < 21; i++) pts[i].z = pts[i - 1].z + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y); const T = pts[20].z; pts.forEach(p => p.z /= T);
    this.trait = { pts, u: new THREE.Vector2(0, 0) };
    const encre = new THREE.TextureLoader().load(trait.img, () => { this.encre = true; }); encre.flipY = true; encre.anisotropy = 4;
    const h = trait.y1 - trait.y0, m = new THREE.Mesh(new THREE.PlaneGeometry(L, h), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fragmentShader: BOUCHE_F,
      vertexShader: 'varying vec2 q;void main(){q=vec2(uv.x,1.-uv.y);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', uniforms: { uT: { value: encre }, pts: { value: pts }, u: { value: this.trait.u } } }));
    m.position.set((trait.x0 + trait.x1) / 2 - 981, 1180 - (trait.y0 + trait.y1) / 2, 0); m.renderOrder = 9; m.frustumCulled = false;
    this.levres = new THREE.Group(); this.levres.add(m); this.levres.visible = false; this.cam.add(this.levres); s.add(this.cam);
  }
  // Bonnet en laine : relief du tricot (normal map) + quelques coques de poils, en un seul appel de dessin
  habille(P) {
    const g = geo(maille.bonnet), im = new THREE.TextureLoader().load(maille.tricot);
    im.wrapS = im.wrapT = THREE.RepeatWrapping; im.anisotropy = 4;
    this.uV = { value: new THREE.Vector3() };
    const laine = P({ color: 0xffffff, roughness: .93, sheen: 1, sheenRoughness: .42, sheenColor: new THREE.Color(.05, .05, .057), specularIntensity: .35, envMapIntensity: 1.1 });
    laine.onBeforeCompile = m => {
      Object.assign(m.uniforms, { uO: this.uO, uT: { value: im } });
      m.vertexShader = 'uniform vec2 uO;varying vec3 vO,vTan;\n' + m.vertexShader
        .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${PLIE}vO=position;vec3 tg=vec3(position.z-1.,0.,-position.x);tg.xy=tour*tg.xy;vTan=normalMatrix*tg;objectNormal.xy=tour*objectNormal.xy;`)
        .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.xy=tour*(transformed.xy-pivot)+pivot;');
      m.fragmentShader = 'uniform sampler2D uT;varying vec3 vO,vTan;float hautMaille,creux;\n' + TRICOT + '\n' + m.fragmentShader
        .replace('#include <color_fragment>', `#include <color_fragment>
          vec3 pente=tricot(vO,hautMaille,creux);
          diffuseColor.rgb=mix(vec3(.002),vec3(.019,.019,.0215),hautMaille*hautMaille)*creux;`)
        .replace('#include <normal_fragment_maps>', `vec3 tt=normalize(vTan-normal*dot(normal,vTan)),bb=cross(normal,tt);normal=normalize(normal*pente.z+tt*pente.x+bb*pente.y);`);
    };
    this.bonnet = new THREE.Group(); this.bonnet.add(new THREE.Mesh(g, laine)); this.corps.add(this.bonnet);
    const f = new THREE.InstancedBufferGeometry(); f.setAttribute('position', g.attributes.position); f.setAttribute('normal', g.attributes.normal);
    f.setIndex(new THREE.BufferAttribute(g.index.array.slice(0, maille.bonnet.dehors), 1));
    this.poils = new THREE.Mesh(f, new THREE.ShaderMaterial({ vertexShader: POILS_V, fragmentShader: POILS_F, uniforms: { uO: this.uO, uV: this.uV, uN: this.uN = { value: 8 } }, transparent: true, toneMapped: false }));
    this.poils.frustumCulled = false; this.bonnet.add(this.poils); this.niveau = 0; this.qualite(0);
  }
  // 0 : tout. 3 : sans poils, image plus légère.
  qualite(n) { this.niveau = n; const c = [8, 5, 3, 0][n]; this.poils.visible = c > 0; this.poils.geometry.instanceCount = c; this.uN.value = c || 1; this.net = [2, 2, 1.5, 1.25][n]; if (this.o) this.taille(); }
  // Si l'appareil peine, on allège. Si alléger ne change rien (30 images/s imposées en économie d'énergie), on remet la qualité.
  mesure(dt) {
    if (this.fige || dt > .12) return; const m = this.chrono ??= { n: -40, s: 0 }; if (++m.n <= 0) return; m.s += dt; if (m.n < 50) return;
    const moy = m.s / m.n; m.n = -12; m.s = 0;
    if (m.avant && moy > m.avant * .88) { this.fige = true; return this.qualite(m.de); }
    m.avant = 0; if (moy > .0205 && this.niveau < 3) { m.avant = moy; m.de = this.niveau; this.qualite(this.niveau + 1); }
  }
  taille() {
    const w = this.c.clientWidth, h = this.c.clientHeight; if (!w || !h) return;
    this.r.setPixelRatio(Math.min(devicePixelRatio || 1, this.net || 2)); this.r.setSize(w, h, false);
    this.cam.aspect = w / h; const t = Math.tan(Math.PI * 11 / 180), dist = Math.max(168 / 2 / t, 136 / 2 / t / this.cam.aspect);
    this.cam.position.set(0, 14, dist); this.cam.lookAt(0, -12, 0); this.cam.updateProjectionMatrix();
  }

  // --- Ce qu'on lui demande ---
  humeur(nom, duree = 0) {
    if (!HUMEURS[nom] || this.e) return; const avant = this.nom; this.nom = nom; this.fin = duree ? this.t + duree : 0; this.vif();
    if (nom === 'surpris') this.d.ecrase += 2.4; if (nom === 'content') this.d.y += 60;
    if (avant !== nom) { if (nom !== 'dort') this.cligne.a = Math.min(this.cligne.a, this.t + .05); this.dit('humeur', nom); }
  }
  vif() { this.dernier = this.t; this.somme = Math.max(this.somme, this.t + alea(16, 26)); }
  regarde(x, y, duree = 1.6) { this.oeil = { x: borne(x, -1.3, 1.3), y: borne(y, -1.3, 1.3), jusque: this.t + duree }; if (this.nom !== 'dort') this.dernier = this.t; }
  parle(oui) { this.bouche = oui; if (oui) this.vif(); }
  dors() { this.humeur('dort'); }
  // Entrée : la tête gonfle, l'œil s'entrouvre et regarde en l'air, le bonnet lui tombe dessus, il se réveille.
  entre() {
    if (this.calme) return this.reveille();
    this.fin = 0; this.suite = null; this.pique = 0; this.bouche = false; this.finPlus = 0; this.nom = 'repos'; this.e = { u: 0, pose: false };
    for (const k in R) { this.v[k] = NEUTRE[k] ?? 0; this.d[k] = 0; } this.v.paupiere = 1; this.vif(); this.dit('entree');
  }
  scenario(dt, c) {
    const E = this.e, u = E.u += dt, CHUTE = 1.02, SOL = 1.42;
    for (const k in R) c[k] = NEUTRE[k] ?? 0;
    const x = Math.max(0, u - .12); this.gonfle = Math.max(.001, 1 - Math.exp(-6.2 * x) * Math.cos(10.5 * x)); c.lacet = 0;
    const leve = u > .62 && u < SOL; c.paupiere = leve ? (u > CHUTE + .12 ? .12 : .5) : 1; c.gy = leve ? 1 : 0; c.tangage = leve ? -.2 : 0; c.iris = u > CHUTE + .12 && leve ? .78 : 1; c.oreilles = u > SOL ? -.4 : 1;
    const haut = Math.tan(Math.PI * 11 / 180) * this.cam.position.z + 26;   // juste au-dessus du cadre
    if (u < SOL) { const k = Math.max(0, (u - CHUTE) / (SOL - CHUTE)); this.chute = haut * (1 - k * k); this.penche = .3 * (1 - k); }
    else { const w = (u - SOL) / .26; this.chute = w < 1 ? 7 * 4 * w * (1 - w) : 0; this.penche = w < 1 ? -.1 * Math.sin(w * Math.PI) : 0;
      if (!E.pose) { E.pose = true; this.d.ecrase -= 5.2; this.d.y -= 95; this.d.oreilles -= 16; this.d.tangage += 1.6; } }
    if (u > SOL + .42) { this.e = null; this.gonfle = 1; this.chute = this.penche = 0; this.reveille(); }
  }
  // Une bouche rouge se dessine au marqueur plat, il la suit de l'œil. garde : secondes avant qu'elle s'efface.
  dessine(garde = 4) { if (this.e) return; this.pique = 0; this.finPlus = 0; this.suite = null; this.humeur('dessin'); this.d.z -= 260; this.m = { u: 0, n: 0, garde }; this.trait.u.set(0, 0); }
  marque(dt) {
    const M = this.m, N = COINS.length - 1, C = .115, A = .1, u = M.u += dt, f = Math.min(N, Math.max(0, (u - A) / C)), i = Math.min(N - 1, Math.floor(f)), z = this.trait.pts, w = f - i, k = w + (w * w * (3 - 2 * w) - w) * .7;
    const s = z[COINS[i]].z + (z[COINS[i + 1]].z - z[COINS[i]].z) * k, fin = A + N * C; this.trait.u.y = u < A ? 0 : s >= 1 ? 1.1 : s;
    if (u < fin) { let j = 0; while (j < 19 && z[j + 1].z < s) j++; const a = z[j], b = z[j + 1], t = borne((s - a.z) / (b.z - a.z), 0, 1); this.regarde((a.x + (b.x - a.x) * t - .5) * 1.9, -.35 - (a.y + (b.y - a.y) * t) * 1.5, .12); }
    else if (M.n < HESITE.length && u > fin + HESITE[M.n][0]) {
      const [, h, x, y, el] = HESITE[M.n], avant = M.n ? HESITE[M.n - 1][1] : 'dessin'; M.n++; this.oeil.jusque = 0;
      if (this.nom === avant) { this.humeur(h, h === 'blase' ? M.garde : 0); this.saut = { x, y, a: this.t + 3 }; this.d.z += el; this.cligne.a = this.t + (h === 'recul' ? .16 : h === 'blase' ? .5 : 9); if (h === 'choc') this.d.ecrase += 2; } else M.n = 9;
    }
    if (u > fin + HESITE[4][0] + M.garde || (M.n && this.nom === 'dort') || this.e) { M.x = (M.x || 0) + dt / .7; this.trait.u.x = M.x * M.x; if (M.x > 1.05) this.m = null; }
    // même place à l'écran pour tous les formats
    const pr = this.cam.position.z - 90, E = 2 * Math.tan(Math.PI * 11 / 180) * pr * Math.min(.8, this.cam.aspect) * GRAND / (trait.x1 - trait.x0);
    this.levres.position.copy(this.cam.worldToLocal(new THREE.Vector3(0, BAS, 90))); this.levres.scale.set(E, E, 1); this.levres.visible = !!this.m;
  }
  reveille() { this.v.plus = 1; this.d.plus = 0; this.finPlus = this.t + .85; this.humeur('surpris', 1.1); this.suite = ['timide', 2.6]; this.dit('reveil'); }
  touche(cote = 0) {
    if (this.e) return;
    if (this.nom === 'dort') return this.reveille();
    this.vif(); this.d.ecrase -= 3.2; this.d.lacet -= cote * 3.4; this.d.roulis -= cote * 2.2; this.d.y -= 30; this.d.oreilles += 9; this.cligne.a = this.t;
    if (this.nom === 'boude') return;
    this.piques = this.piques.filter(t => this.t - t < 5).concat(this.t); const n = this.piques.length;
    if (n >= 5) { this.piques = []; this.humeur('boude', 4.2); this.suite = ['timide', 2.4]; }
    else if (n >= 3) this.humeur('agace', 2.4); else { this.humeur('timide', 2.4); }
    this.dit('touche', n);
  }
  caresser() { if (this.nom === 'dort' || this.e) return; this.caresse = this.t + .55; if (this.nom !== 'content') { this.humeur('content', 1.6); this.dit('caresse'); } else this.fin = this.t + 1.6; this.dernier = this.t; }
  surTete(px, py) { this.rayon.setFromCamera(new THREE.Vector2(px, py), this.cam); return this.rayon.intersectObject(this.corps, true).length > 0; }
  centre() { const p = this.corps.position.clone().project(this.cam); return [(p.x + 1) / 2 * this.c.clientWidth, (1 - p.y) / 2 * this.c.clientHeight]; }

  // --- Sa vie à lui ---
  vie() {
    const t = this.t;
    if (this.fin && t > this.fin) { this.fin = 0; const s = this.suite, d = this.dernier; this.suite = null; s ? (this.humeur(...s), this.dernier = d) : (this.nom = 'repos', this.dit('humeur', 'repos')); }
    if (this.nom === 'dort' || !this.vivant) return;
    const seul = t - this.dernier, libre = this.nom === 'repos' && !this.bouche;
    if (libre && seul > 55) return this.dors();
    if (t > this.saut.a) { const loin = Math.random() < .4; this.saut = { x: alea(-1, 1) * (loin ? 1 : .35), y: alea(-.55, .6) * (loin ? 1 : .4), a: t + alea(.9, 3.4) }; }
    if (libre && t > this.soupir) { this.soupir = t + alea(15, 28); this.d.ecrase += 1.1; this.d.y += 26; const k = Math.random();
      if (seul > 6) { const d = this.dernier; this.humeur(k < .6 ? 'ennuye' : 'fatigue', alea(3, 5)); this.dernier = d; } }
    if (libre && t > this.somme && seul > 12) { this.somme = t + alea(20, 34); this.pique = t; }   // il pique du nez
  }
  pas(dt) {
    this.t += dt; const t = this.t; if (this.m) this.marque(Math.min(dt, .034)); if (!this.e) this.vie();
    const h = HUMEURS[this.nom], c = this.cible, dort = this.nom === 'dort';
    for (const k in R) c[k] = h[k] ?? NEUTRE[k] ?? 0;
    // Regard : l'œil part d'abord, la tête suit
    if (!dort) {
      const suit = t < this.oeil.jusque && this.nom !== 'boude', a = suit ? this.oeil : this.saut, fuite = this.e ? 0 : this.nom === 'timide' ? .35 : this.nom === 'pense' ? .2 : 1;
      c.gx = borne(c.gx + a.x * fuite, -1, 1); c.gy = borne(c.gy + a.y * fuite, -1, 1);
      const f = suit ? .46 * fuite : .16 * fuite; if (this.nom !== 'boude') { c.lacet += a.x * f; c.tangage -= a.y * f * .62; c.roulis -= a.x * f * .12; }
      c.paupiere -= borne(a.y * fuite, -.6, .8) * .10;
    }
    // Clignement
    if (t > this.cligne.a) { this.cligne.t = t; this.cligne.a = t + (Math.random() < .16 ? .34 : alea(2.2, 6.2)); this.cligne.d = this.nom === 'fatigue' || this.nom === 'ennuye' ? .42 : .24; }
    const cl = (t - this.cligne.t) / this.cligne.d, ferme = cl > 0 && cl < 1 && !dort && !this.e ? (cl < .36 ? cl / .36 : 1 - (cl - .36) / .64) : 0;
    // Micro-sommeil : la tête tombe, puis sursaute
    if (this.pique) { const u = t - this.pique; if (u < 3.2) { const k = u / 3.2; c.paupiere += (1 - c.paupiere) * Math.min(1, k * 1.5); c.tangage += .34 * k * k; c.y -= 7 * k * k; c.oreilles -= .8 * k; }
      else { this.pique = 0; const d = this.dernier; this.humeur('surpris', .5); this.suite = ['timide', 1.8]; this.dernier = d; this.d.y += 70; } }
    if (t < this.caresse) { c.roulis += Math.sin(t * 5) * .06; c.paupiere += .22; c.bas += .2; c.oreilles -= .5; }
    if (this.bouche) { this.bavard += (.5 + .5 * Math.sin(t * 11) * Math.sin(t * 6.3) - this.bavard) * .3; c.tangage += (this.bavard - .5) * .07; c.y += this.bavard * 1.6; c.iris += (this.bavard - .5) * .08; c.ecrase += (this.bavard - .5) * .035; }
    c.plus = t < (this.finPlus || 0) ? 1 : 0; if (c.plus) { c.paupiere = 0; c.bas = 0; }
    if (t > this.tic.a) { this.tic = { a: t + alea(3, 9), c: Math.random() < .5 ? 0 : 1, v: 1 }; } this.tic.v *= Math.exp(-dt * 9);

    if (this.e) this.scenario(dt, c);
    // Ressorts, par petits pas pour rester stable
    const n = Math.ceil(dt / .008), e = dt / n;
    for (let i = 0; i < n; i++) for (const k in R) { const [r, z] = R[k], w = Math.sqrt(r); this.d[k] += (r * (c[k] - this.v[k]) - 2 * z * w * this.d[k]) * e; this.v[k] += this.d[k] * e; }

    // Pose
    const v = this.v, g = this.calme ? 0 : 1, lent = dort ? .62 : 1;
    this.ph = (this.ph || 0) + dt * lent; const p = this.ph, calmePose = this.pose = (this.pose ?? 1) + ((this.nom === 'blase' ? .3 : 1) - (this.pose ?? 1)) * Math.min(1, dt * 4), flotte = calmePose * (Math.sin(p * 1.45) * 3 + Math.sin(p * .83 + 1) * 1.3) * g, souffle = Math.sin(p * 1.45 + .9) * (dort ? .016 : .007) * g;
    const B = this.corps; B.position.set(Math.sin(p * .61) * 1.6 * g + v.lacet * (Math.abs(v.lacet) < 1 ? 5 : 0), v.y + flotte, v.z);
    B.rotation.set(v.tangage + Math.sin(p * .97) * .018 * g, v.lacet + Math.sin(p * .53) * .03 * g, v.roulis + Math.sin(p * .71 + 2) * .024 * g, 'YXZ');
    const q = borne(v.ecrase + souffle, .8, 1.2); const gr = this.gonfle ?? 1; B.scale.set(gr / Math.sqrt(q), gr * q, gr / Math.sqrt(q)); if (gr < 1) B.rotation.y -= (1 - gr) * .9;
    this.lag.a += (borne(-this.d.lacet * .035, -.09, .09) - this.lag.a) * Math.min(1, dt * 12); this.lag.b += (borne(-this.d.tangage * .03, -.05, .05) - this.lag.b) * Math.min(1, dt * 12);
    this.bonnet.rotation.set(-.085 + v.bonnet * .1 + this.lag.b, this.lag.a, 0); this.bonnet.position.y = .8 - v.bonnet * .8 + borne(-this.d.y * .012, -.4, 1.6) + (this.chute || 0); this.bonnet.rotation.x -= this.penche || 0; this.bonnet.rotation.z = (this.penche || 0) * .6;
    this.uC.value = this.chute > 7.5 ? 0 : 1;
    this.bonnet.visible = !(this.e && this.e.u < .9);
    const o = -v.oreilles * (v.oreilles < 0 ? .95 : .3) + borne(this.d.y * .004, -.2, .2), ti = this.tic.v * Math.sin(t * 46) * .12 * g;
    this.uO.value.set(-(o + (this.tic.c ? 0 : ti)), -(o + (this.tic.c ? ti : 0)));
    this.uV.value.set(borne(-this.d.lacet * .35 + this.d.roulis * .3, -1, 1), borne(-this.d.y * .012, -.8, .8) + (this.chute > 8 ? 1.2 : 0), borne(-this.d.z * .01, -.5, .5));
    this.sol.position.z = B.position.z;
    const U = this.u; U.regard.value.set(v.gx, v.gy); U.iris.value = v.iris; U.bas.value = borne(v.bas, 0, 1); U.pente.value = v.pente; U.plus.value = borne(v.plus, 0, 1);
    U.paupiere.value = borne(v.paupiere + (1 - v.paupiere) * (ferme * ferme * (3 - 2 * ferme)), 0, 1);
    const ht = B.position.y; this.sol.scale.set((47 + ht * .5) * gr, (17 + ht * .2) * gr, 1); this.uS.value = borne(.34 - ht * .008, .12, .5) * Math.min(1, gr);
    this.r.render(this.s, this.cam);
  }
  arrete() { cancelAnimationFrame(this.raf); this.o.disconnect(); this.r.dispose(); }
}
