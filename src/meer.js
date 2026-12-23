// Milchozean: gekippte Meeresfläche, gezeichnete Wellenlinien, Strudel, Wellenkämme
import * as THREE from 'three';
import { MANDARA, KIPP, gelaende, meerY, rng, smooth, mix } from './world.js';
import { malfarbe, tusche, GLSL, U } from './paint.js';
import { V, farbe, kontur, haut } from './geo.js';

export const M = { uWirbel: { value: 0 }, uWucht: { value: 0 }, uGlatt: { value: 0 } }; // uGlatt: der Strudel löst sich auf
const ARME = 5, ENGE = 7.5;

// Oberfläche im Strudel, identisch in GLSL und JS
const HOEHE = /* glsl */ `
float meerY(float z){ float t=-z-${KIPP.ab}.; float s=.5*(t+sqrt(t*t+${KIPP.weich ** 2}.)); return ${KIPP.hoch}.*(1.-exp(-${KIPP.steil}*s/${KIPP.hoch}.)); }
float strudelY(float r, float a){ float v=smoothstep(170.,70.,r)*(1.-uGlatt);
  float arm=sin(${ARME}.*a+${ENGE}*log(r)+uWirbel);
  return -v*(3.+3.*uWucht)+v*arm*abs(arm)*(1.5+2.2*uWucht); }`;
export function wasserY(x, z) {
  const dx = x - MANDARA.x, dz = z - MANDARA.z, r = Math.hypot(dx, dz) + 1e-3, a = Math.atan2(dz, dx);
  const v = (1 - smooth(70, 170, r)) * (1 - M.uGlatt.value), arm = Math.sin(ARME * a + ENGE * Math.log(r) + M.uWirbel.value), w = M.uWucht.value;
  return meerY(z) - v * (3 + 3 * w) + v * arm * Math.abs(arm) * (1.5 + 2.2 * w);
}

function tiefenkarte() { // Geländehöhe für den Ufersaum
  const N = 512, d = new Uint8Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) d[j * N + i] = Math.max(0, Math.min(255, (gelaende((i / (N - 1) - 0.5) * 520, -240 + (j / (N - 1)) * 180) + 6) * 25.5));
  const t = new THREE.DataTexture(d, N, N, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  return t;
}

export function meer() {
  const ringe = 150, seg = 220, pos = [], idx = [];
  for (let i = 0; i <= ringe; i++) {
    const t = i / ringe, r = 30 + 170 * Math.min(1, t / 0.62) + (t > 0.62 ? 4200 * ((t - 0.62) / 0.38) ** 3.2 : 0);
    for (let j = 0; j <= seg; j++) { const a = (j / seg) * Math.PI * 2; pos.push(MANDARA.x + Math.cos(a) * r, 0, MANDARA.z + Math.sin(a) * r); }
  }
  for (let i = 0; i < ringe; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j; idx.push(a, a + 1, a + seg + 1, a + 1, a + seg + 2, a + seg + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const mat = new THREE.ShaderMaterial({
    uniforms: { ...U, ...M, uTiefe: { value: tiefenkarte() }, uKopf: { value: new THREE.Vector2(0, -290) } },
    vertexShader: `varying vec3 vW; uniform float uZeit,uWirbel,uWucht,uGlatt; ${HOEHE}
    void main(){ vec3 p=position; vec2 q=p.xz-vec2(${MANDARA.x}.,${MANDARA.z}.); float r=length(q);
      p.y=meerY(p.z)+strudelY(r,atan(q.y,q.x))+.16*sin(p.z*.16+uZeit*.7+p.x*.05);
      vW=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
    fragmentShader: `varying vec3 vW; ${GLSL} uniform float uWirbel,uWucht,uGlatt; uniform sampler2D uTiefe; uniform vec2 uKopf;
    // geschwungene Wellenzeilen; Maßstab wächst mit der Entfernung, damit der Strich gleich fein bleibt
    vec2 zeilen(vec2 w, float s){ vec2 q=w/s; vec4 n=texture2D(uPig,q*.031+vec2(uZeit*.0022,0.)); vec4 m=texture2D(uPig,q*.017+vec2(-uZeit*.0016,.4));
      float ph=q.y*1.9+sin(q.x*.42+n.r*9.+uZeit*.10)*1.25+m.r*13.-uZeit*.22;
      float f=min(1.,fwidth(ph)*.55), a=sin(ph);
      float weg=1.-smoothstep(1.2,3.,fwidth(ph));
      float hell=smoothstep(.90-f*.35,.985,a)*smoothstep(.43,.53,n.g+m.r*.1);
      float dunkel=smoothstep(.91-f*.35,.985,sin(ph-.62))*smoothstep(.40,.5,m.g+n.r*.1);
      return vec2(hell,dunkel)*weg; }
    void main(){
      vec2 q=vW.xz-vec2(${MANDARA.x}.,${MANDARA.z}.); float r=length(q), a=atan(q.y,q.x), d=length(cameraPosition-vW);
      vec4 g0=texture2D(uPig,vW.xz*.0045+uZeit*.0006);
      vec3 tief=vec3(.375,.535,.585), blau=vec3(.485,.63,.665), milch=vec3(.93,.915,.85), tinte=vec3(.215,.36,.425);
      vec3 c=mix(tief,blau,smoothstep(.44,.47,g0.r)*.55+smoothstep(.55,.58,g0.r)*.35);
      float lod=log2(max(d,30.)/48.), l0=floor(lod); float fl=smoothstep(.25,.75,lod-l0);
      vec2 z=mix(zeilen(vW.xz,exp2(l0)),zeilen(vW.xz,exp2(l0+1.)),fl);
      float v=smoothstep(178.,118.,r+(g0.g-.5)*50.)*(1.-smoothstep(0.,1.,uGlatt*1.6-(g0.r-.25)*1.2));
      z*=(1.-v)*(1.-.55*uGlatt);
      // Strudel in logarithmischen Spiralkoordinaten
      if(r<200.){
        vec2 dx=dFdx(q), dy=dFdy(q); float r2=r*r; const float K=6.2831853;
        vec2 gx=vec2((q.x*dx.y-q.y*dx.x)/r2,dot(q,dx)/r2), gy=vec2((q.x*dy.y-q.y*dy.x)/r2,dot(q,dy)/r2);
        float lr=log(r), ph=${ARME}.*a+${ENGE}*lr+uWirbel;
        vec2 S=vec2(4./K,1.), sh=vec2(uWirbel*.045,uWirbel*.075);
        vec4 n=textureGrad(uPig,vec2(a,lr)*S*vec2(1.,1.1)+sh,gx*S,gy*S);
        vec4 m=textureGrad(uPig,vec2(a*2.,lr*3.)*S*.5+vec2(a*S.x,0.)+sh*1.7,gx*S*2.,gy*S*2.);
        float w=(n.r-.5)*2.4+(m.g-.5)*.9, arm=sin(ph+w);
        c=mix(c,tief*.8,v*smoothstep(.1,-.5,arm)*.95);
        float schaum=smoothstep(.30-.28*uWucht,.42-.28*uWucht,arm*.72+(m.g-.5)*1.15+(n.g-.5)*.7);
        float px=length(vec2(${ARME}.*gx.x+${ENGE}*gx.y,${ARME}.*gy.x+${ENGE}*gy.y));
        float k1=sin(ph*5.+w*5.+n.g*3.), k2=sin(ph*5.+w*5.+n.g*3.-.9);
        float fein=1.-smoothstep(.5,1.5,px*5.);
        c=mix(c,milch,v*schaum*.92);
        c=mix(c,milch,v*fein*(1.-schaum)*smoothstep(.78,.93,k1)*smoothstep(.38,.5,m.r+n.g*.2)*.85);
        c=mix(c,tinte,v*fein*smoothstep(.86,.96,k2)*mix(.75,.38,schaum));
        // Schaumsaum um Kurma und Kopf
        float e=length(q/vec2(54.,58.)), h=length((vW.xz-uKopf)/vec2(15.,20.));
        float fuss=1.26-.2*uGlatt+.34*(m.g-.5)*2.+.22*(n.r-.5)*2.+.12*uWucht;
        float rand=min(e/fuss, h/(1.05+.7*(m.g-.5)));
        float sa=smoothstep(1.02,.97,rand);
        float innen=smoothstep(.55,.62,m.g*.6+n.g*.4+.12*sin(ph*3.));
        c=mix(c,mix(milch,vec3(.76,.82,.80),innen*.8),sa);
        c=mix(c,tinte,(smoothstep(.035,.012,abs(rand-1.02)))*.6*v);
      }
      c=mix(c,tinte,z.y*.5); c=mix(c,milch,z.x*.85);
      vec2 tu=vec2(vW.x/520.+.5,(vW.z+240.)/180.);
      if(all(greaterThan(tu,vec2(.0)))&&all(lessThan(tu,vec2(1.)))){
        float t=vW.y-(texture2D(uTiefe,tu).r*10.-6.); vec4 n=texture2D(uPig,vW.xz*.03);
        float s=t+(n.g-.5)*.7;
        c=mix(c,vec3(.66,.745,.72),smoothstep(1.5,.2,s)*.8);
        float w=sin(s*7.-uZeit*.55+n.r*6.);
        c=mix(c,milch,smoothstep(.72,.86,w)*smoothstep(1.7,.6,s)*.85);
        c=mix(c,milch,smoothstep(.24,.14,s+.08*sin(uZeit*.5)));
      }
      vec3 E=normalize(cameraPosition-vW); c*=1.-.06*smoothstep(.9,1.,1.-E.y);
      gl_FragColor=vec4(mix(dunst(papier(c),d)*uStimmung,stimme(dunst(papier(c),d)),.55),1.); }`,
  });
  const o = new THREE.Mesh(g, mat); o.frustumCulled = false;
  return o;
}

// Kleine Wellenkämme mit eingerollter Schaumkante, sie treiben auf den Spiralarmen nach innen
export class Kaemme {
  constructor(n = 66) {
    const reihen = [], prof = [[-1.7, -0.7], [-1.0, 0.1], [-0.3, 1.0], [0.25, 1.65], [0.85, 1.85], [1.25, 1.55], [1.2, 1.12], [0.9, 1.08], [0.72, 0.75], [0.62, 0.1], [0.75, -0.7]].map(([d, y]) => [d, y * 0.68]);
    for (let i = 0; i <= 18; i++) {
      const t = i / 18, h = Math.sin(Math.PI * t) ** 0.7 * (0.85 + 0.22 * Math.sin(t * 17)), x = (t - 0.5) * 11, b = -((t - 0.5) ** 2) * 6;
      reihen.push(prof.map(([d, y]) => V(x, y > 0 ? y * h : y, d * (0.45 + 0.55 * h) + b)));
    }
    const g = haut(reihen, { zu: false, f: (p) => '#fff' });
    kontur(g);
    const r = rng(5);
    this.teile = Array.from({ length: n }, (_, i) => ({ arm: i % ARME, t: r(), off: (r() - 0.5) * 0.55, s: 0.75 + r() * 0.8, tempo: 0.7 + r() * 0.5 }));
    this.gruppe = new THREE.Group();
    this.netze = [malfarbe({ side: THREE.DoubleSide, frag: { main: `float k=texture2D(uPig,vec2(vO.x*.11,vO.z*.1)).g; float y=vO.y+(k-.5)*.7;
      c=mix(vec3(.40,.565,.61),vec3(.58,.71,.72),smoothstep(.45,.5,y)); c=mix(c,vec3(.24,.39,.45),smoothstep(.1,.03,abs(fract(y*2.6)-.5))*.5*smoothstep(1.,.8,y)); c=mix(c,vec3(.93,.915,.85),smoothstep(.0,.03,.17-abs(vUv.x-.45)+(k-.5)*.22));` } }), tusche({ dicke: 0.9, ton: '#33525c' })].map((m) => { const i = new THREE.InstancedMesh(g, m, n); i.frustumCulled = false; this.gruppe.add(i); return i; });
    this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.o = V(0, 1, 0); this.p = V(); this.s = V();
  }
  schritt(dt) {
    const w = M.uWucht.value;
    this.teile.forEach((k, i) => {
      k.t = (k.t + dt * k.tempo * Math.max(0.004, 0.014 + 0.05 * w)) % 1;
      const r = mix(156, 70, k.t), a = (Math.PI / 2 + k.arm * Math.PI * 2 - ENGE * Math.log(r) - M.uWirbel.value) / ARME + k.off * 1.3;
      const x = MANDARA.x + Math.cos(a) * r, z = MANDARA.z + Math.sin(a) * r;
      const s = k.s * Math.sin(Math.PI * k.t) ** 0.5 * (0.75 + 0.75 * w) * 1.5 * (1 - M.uGlatt.value);
      this.p.set(x, wasserY(x, z) - 0.25 * s, z);
      // Kamm liegt quer zur Fließrichtung des Arms und bricht nach innen
      this.q.setFromAxisAngle(this.o, -a - Math.PI / 2 + 0.35);
      this.m.compose(this.p, this.q, this.s.set(s, s * (0.9 + 0.2 * Math.sin(k.t * 60 + i)), s));
      for (const n of this.netze) n.setMatrixAt(i, this.m);
    });
    for (const n of this.netze) n.instanceMatrix.needsUpdate = true;
  }
}
