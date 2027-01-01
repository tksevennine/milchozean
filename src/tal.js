// Tal: Boden, Hügel, Himalaya, Himmel, Bäume, Grasbüschel
import * as THREE from 'three';
import { gelaende, hangAbstand, uferZ, rng, mix, fbm, noise, smooth, START, MANDARA, wegX, wegZ, wegOZ, JAN, YAMA, BODHI } from './world.js';
import { malfarbe, tusche, schar, bild, GLSL, U, DUNST } from './paint.js';
import { V, farbe, kontur, teil, verbinde } from './geo.js';
import { laub } from './textures.js';

export function himmel() {
  const m = new THREE.ShaderMaterial({
    vertexShader: `varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }`,
    fragmentShader: `varying vec3 vD; ${GLSL}
    void main(){ vec3 d=normalize(vD); float h=max(d.y,0.);
      float n=texture2D(uPig, vec2(atan(d.x,-d.z)*.6366, h*1.4)).r-.5;
      vec3 c=mix(uDunst, vec3(.655,.745,.765), smoothstep(-.01,.16,h+n*.035));
      c=mix(c, vec3(.545,.665,.72), smoothstep(.1,.62,h+n*.05));
      c=mix(c, vec3(.89,.85,.74), .45*smoothstep(.075,.0,h));
      gl_FragColor=vec4(stimme(papier(c)),1.); }`,
    uniforms: U, side: THREE.BackSide, depthWrite: false,
  });
  const k = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), m);
  k.frustumCulled = false; k.renderOrder = 10;
  m.depthFunc = THREE.LessEqualDepth;
  return k;
}

export function boden3d() {
  // Raster, im Tal fein, außen gröber
  const xs = [], zs = [];
  for (let i = -100; i <= 100; i++) { const t = i / 100; xs.push(Math.sign(t) * (Math.abs(t) * 210 + 230 * Math.abs(t) ** 5)); }
  for (let j = 0; j <= 180; j++) { const t = j / 180; zs.push(-246 + t * 400 + 250 * t ** 6); }
  for (let x = -170; x > -380; x -= 5) xs.push(x + 1.3); // feiner, wo der Weg zum Palast hinaufführt
  for (let x = 170; x < 440; x += 5) xs.push(x + 1.3); // ebenso im Osten bei Janakas Hof
  xs.sort((a, b) => a - b);
  const raster = (xs, zs) => {
    const pos = [], uv = [], idx = [], C = xs.length;
    for (const z of zs) for (const x of xs) { pos.push(x, gelaende(x, z), z); uv.push(z - uferZ(x), hangAbstand(x, z)); }
    for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < C - 1; i++) { const a = j * C + i; idx.push(a, a + C, a + 1, a + 1, a + C, a + C + 1); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeVertexNormals();
    farbe(g, '#fff'); g.setAttribute('aKontur', g.attributes.normal);
    return g;
  };
  const g = raster(xs, zs);
  const mat = malfarbe({ frag: { main: `
    float a=texture2D(uPig, vW.xz*.0052).r, b=texture2D(uPig, vW.xz*.019+.3).g, k=texture2D(uPig, vW.xz*.11).g;
    float w=a*.72+b*.28+(k-.5)*.05;
    randK=.06; vec3 gras=vec3(.695,.69,.475), wiese=vec3(.625,.65,.44), erde=vec3(.80,.71,.53), sand=vec3(.86,.795,.65);
    c=mix(erde,gras,smoothstep(.445,.46,w));
    c=mix(c,wiese,smoothstep(.565,.58,w));
    c*=1.-.13*(smoothstep(.012,.0,abs(w-.452))+smoothstep(.01,.0,abs(w-.572)));
    float hg=smoothstep(4.,34.,vUv.y+(b-.5)*34.);
    vec3 huegel=mix(vec3(.545,.60,.43),vec3(.645,.655,.465),smoothstep(.46,.5,b));
    c=mix(c,huegel,hg*.9);
    float s=vUv.x+(b-.5)*16.;
    c=mix(sand,c,smoothstep(11.,14.,s));
    c*=1.-.1*smoothstep(1.4,.0,abs(s-12.5));
    c=mix(vec3(.60,.62,.53),c,smoothstep(.1,.9,vW.y));
    // Weg über den Pass, dahinter die staubige Ebene von Kurukshetra
    if(vW.z>128.){
      float kuru=smoothstep(335.,420.,vW.z+(b-.5)*50.), q=smoothstep(185.,335.,vW.z), wx=46.*(1.-q);
      vec3 staub=mix(vec3(.80,.685,.50),vec3(.845,.745,.565),smoothstep(.44,.47,w)); staub=mix(staub,vec3(.73,.665,.45),smoothstep(.575,.59,w)*.75);
      staub*=1.-.09*smoothstep(.012,.0,abs(w-.455));
      c=mix(c,staub,kuru);
      float dw=abs(vW.x-wx)+(k-.5)*2.4, an=smoothstep(130.,140.,vW.z)*(1.-smoothstep(425.,452.,vW.z));
      float weg=(1.-smoothstep(2.1,2.5,dw))*an;
      c=mix(c,vec3(.83,.735,.555),weg); c*=1.-.16*(1.-smoothstep(.0,.35,abs(dw-2.3)))*an;
    }
    // Weg nach Westen zu Parvatis Palast, oben karger Boden mit Schneeflecken
    if(vW.x<46.){
      float ka=smoothstep(235.,300.,-vW.x+(b-.5)*50.)*smoothstep(260.,170.,vW.z+(b-.5)*60.);
      vec3 karg=mix(vec3(.74,.70,.60),vec3(.80,.77,.68),smoothstep(.44,.47,w)); karg=mix(karg,vec3(.90,.91,.88),smoothstep(.53,.545,w)); karg*=1.-.1*smoothstep(.01,.0,abs(w-.537));
      c=mix(c,karg,ka);
      float wq=clamp((vW.x+70.)/116.,0.,1.), wz=48.+80.*wq*wq*(3.-2.*wq), steil=80.*6.*wq*(1.-wq)/116.;
      float dw=abs(vW.z-wz)/sqrt(1.+steil*steil)+(k-.5)*2.4, an=smoothstep(46.,40.,vW.x)*smoothstep(-300.,-290.,vW.x);
      c=mix(c,vec3(.83,.735,.555),(1.-smoothstep(1.9,2.3,dw))*an); c*=1.-.16*(1.-smoothstep(.0,.35,abs(dw-2.1)))*an;
    }
    // Weg nach Osten zu Janakas Hof, oben saftige Weide
    if(vW.x>46.){
      float ja=smoothstep(225.,285.,vW.x+(b-.5)*50.)*smoothstep(190.,150.,vW.z+(b-.5)*40.)*smoothstep(-75.,-35.,vW.z+(b-.5)*40.);
      vec3 weide=mix(vec3(.60,.655,.415),vec3(.675,.695,.455),smoothstep(.44,.47,w)); weide=mix(weide,vec3(.76,.715,.52),smoothstep(.575,.59,w)*.8); weide*=1.-.09*smoothstep(.01,.0,abs(w-.455));
      c=mix(c,weide,ja);
      float wq=clamp((vW.x-46.)/124.,0.,1.), wz=12.+116.*(1.-wq*wq*(3.-2.*wq)), steil=116.*6.*wq*(1.-wq)/124.;
      float dw=abs(vW.z-wz)/sqrt(1.+steil*steil)+(k-.5)*2.4, an=smoothstep(46.,52.,vW.x)*smoothstep(290.,280.,vW.x);
      c=mix(c,vec3(.83,.735,.555),(1.-smoothstep(1.9,2.3,dw))*an); c*=1.-.16*(1.-smoothstep(.0,.35,abs(dw-2.1)))*an;
    }
    N=normalize(mix(vec3(0.,1.,0.),N,.85));` } });
  const linie = tusche({ dicke: 1.1, ton: '#4a4a30' }), o = bild(g, mat, { linie });
  // Ebene von Kurukshetra bis zum Horizont, dazu das Hügelland seitlich des Passes
  const R = xs.at(-1), aussen = [0, 20, 60, 140, 300, 600, 1100].map((d) => R + d), zE = zs.at(-1);
  const breit = [...aussen.map((x) => -x).reverse(), ...xs.slice(1, -1), ...aussen], tief = [0, 4, 8, 12, 16, 20, 22, 24, 26, 28, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48, 51, 55, 60, 70, 85, 120, 170, 240, 340, 500, 800, 1300].map((d) => zE + d);
  const ost = [...Array.from({ length: 49 }, (_, i) => R + i * 5), R + 300, R + 420, R + 600, R + 1100];
  for (const h of [raster(breit, tief), raster(ost, zs), raster(aussen.map((x) => -x).reverse(), zs)]) o.add(bild(h, mat, { linie }));
  return o;
}

export function himalaya() {
  const gruppe = new THREE.Group();
  const mat = new THREE.ShaderMaterial({
    vertexShader: `varying vec2 vUv; varying float vG; attribute float aG; void main(){ vUv=uv; vG=aG; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec2 vUv; varying float vG; ${GLSL} uniform vec3 uFels; uniform float uFern;
    void main(){ // uv.x Bogenmeter, uv.y Höhe in Metern, vG Gratlinie
      float h=vUv.y, x=vUv.x;
      vec4 p=texture2D(uPig, vec2(x*.0021,h*.0034)); vec4 q=texture2D(uPig, vec2(x*.0085+h*.004,h*.006));
      float t=vG-h;
      float falte=smoothstep(.47,.5,texture2D(uPig, vec2((x+t*.55)*.0036,t*.0011)).r);
      vec3 fels=mix(uFels*.93,uFels*1.05,falte);
      vec3 schnee=mix(vec3(.765,.825,.86),vec3(.915,.92,.90),falte);
      float g=t-22.-90.*q.g*smoothstep(60.,210.,vG)-34.*p.r;
      vec3 c=mix(schnee,fels,smoothstep(-1.5,1.5,g));
      c=mix(c,uFels*.72,.55*smoothstep(2.6,1.4,t));
      c=mix(uDunst,c,smoothstep(20.,190.,h)*uFern);
      gl_FragColor=vec4(stimme(papier(c)),1.); }`,
    uniforms: { ...U, uFels: { value: new THREE.Color('#8fa6b2') }, uFern: { value: 0.85 } }, side: THREE.DoubleSide,
  });
  for (const [R, hoehe, fern, sa, fe] of [[1500, 430, 0.6, 5, '#a3b6bf'], [1250, 290, 0.75, 11, '#8fa6b2']]) {
    const r = rng(sa), gipfel = [], pos = [], uv = [], ag = [], idx = [], n = 900;
    const a0 = -0.62 * Math.PI, a1 = 0.62 * Math.PI; // Winkel um Süden, Norden bleibt offen
    for (let i = 0; i < 26; i++) gipfel.push({ a: mix(a0, a1, (i + r() * 0.8) / 26), h: 0.55 + r() * 0.45, w: 0.17 + r() * 0.13 });
    for (let i = 0; i <= n; i++) {
      const a = mix(a0, a1, i / n);
      let g = 0.36;
      for (const p of gipfel) g = Math.max(g, p.h * (1 - (Math.abs(a - p.a) / p.w) ** 0.88));
      g = g * hoehe + (fbm(a * 34, sa) - 0.5) * 34;
      g *= smooth(0, 0.35, Math.min(a - a0, a1 - a));
      const x = Math.sin(a) * R, z = Math.cos(a) * R - 40;
      pos.push(x, -30, z, x, g, z); uv.push(a * R, -30, a * R, g); ag.push(g, g);
      if (i < n) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setAttribute('aG', new THREE.Float32BufferAttribute(ag, 1)); geo.setIndex(idx);
    const m = mat.clone(); Object.assign(m.uniforms, U, { uFels: { value: new THREE.Color(fe) }, uFern: { value: fern } });
    gruppe.add(new THREE.Mesh(geo, m));
  }
  return gruppe;
}

let laubTex;
export const laubMat = (dunkel, hell) => malfarbe({
  uniforms: { uLaub: { value: (laubTex ||= laub()) }, uD: { value: new THREE.Color(dunkel) }, uH: { value: new THREE.Color(hell) } },
  frag: { kopf: 'uniform sampler2D uLaub; uniform vec3 uD,uH;', main: `
    vec3 an=abs(vON); vec2 q=an.y>.62?vO.xz:(an.x>an.z?vO.zy:vO.xy);
    float b=texture2D(uLaub,q*.17).r; c*=mix(uD,uH,smoothstep(.2,.95,b)*(.45+.55*smoothstep(-.7,.8,vON.y)));` },
});

export function krone(sa, lappen = 9, det = 4) {
  const r = rng(sa), g = new THREE.IcosahedronGeometry(1, det), p = g.attributes.position, v = V();
  const L = [];
  for (let i = 0; i < lappen; i++) { const y = -0.35 + (1.3 * i) / lappen, a = i * 2.4 + r(), s = Math.sqrt(Math.max(0, 1 - y * y)); L.push(V(Math.cos(a) * s, y, Math.sin(a) * s).normalize()); }
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).normalize();
    let m = 0; for (const l of L) m = Math.max(m, 1 - v.distanceToSquared(l) * 1.5);
    const k = 0.84 + 0.24 * Math.sqrt(Math.max(0, m));
    p.setXYZ(i, v.x * k, (v.y < 0 ? v.y * 0.72 : v.y * 0.92) * k, v.z * k);
  }
  g.computeVertexNormals(); kontur(g);
  g.attributes.normal = g.attributes.aKontur;
  return farbe(g, '#fff');
}

export function baeume() {
  const r = rng(21), gruppe = new THREE.Group(), kreise = [], sorten = [[], [], [], []];
  const frei = (x, z) => {
    const t = (z - MANDARA.z) / (START.z - MANDARA.z), blick = Math.abs(x - START.x * t);
    if (z < START.z + 14 && blick < 13 + 0.03 * (START.z - z)) return false;
    if (Math.hypot(x, z + 88) < 25) return false;
    if (Math.hypot(x - START.x, z - START.z) < 12) return false;
    return z - uferZ(x) > 22;
  };
  const setz = (x, z, typ, g) => {
    if (!frei(x, z) || kreise.some((k) => Math.hypot(k.x - x, k.z - z) < (typ === 3 ? 3.4 : 6.6))) return;
    kreise.push({ x, z, r: typ === 3 ? 0.9 : 0.8 });
    const aus = (z > 150 && Math.abs(x - wegX(z)) < 13) || (x < 34 && Math.abs(z - wegZ(x)) < (x < -140 ? 11 : 6)) || (x > 58 && Math.abs(z - wegOZ(x)) < (x > 140 ? 11 : 6)) || (x > JAN.x - 80 && z > -32 && z < 140) || Math.hypot(x - YAMA.talTor.x - 5, z - YAMA.talTor.z + 3) < 12 || Math.hypot(x - BODHI.talTor.x + 6, z - BODHI.talTor.z + 3) < 12; if (aus) kreise.at(-1).aus = true; // der Passweg bleibt frei, die übrigen Bäume stehen wie zuvor
    const m = new THREE.Matrix4().compose(V(x, gelaende(x, z) - 0.25, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), r() * 6.28), V(g, g * (0.92 + r() * 0.2), g));
    if (!aus) sorten[typ].push(m);
  };
  // Haine im Tal
  for (const [x, z, n, w] of [[-58, 92, 9, 24], [100, 40, 9, 26], [-105, 8, 10, 27], [112, -50, 7, 20], [-62, -42, 6, 17], [66, 152, 7, 24], [-20, 140, 6, 18], [48, -52, 4, 10], [-118, -72, 6, 18]])
    for (let i = 0; i < n * 2; i++) setz(x + (r() - 0.5) * w * 2, z + (r() - 0.5) * w * 2, r() < 0.34 ? 3 : (r() * 3) | 0, 0.85 + r() * 0.5);
  // Hügel
  for (let i = 0; i < 900 && kreise.length < 215; i++) {
    const x = (r() - 0.5) * 520, z = -120 + r() * 400, d = hangAbstand(x, z);
    if (d < 2 || d > 88 || noise(x * 0.025 + 3, z * 0.025) < 0.4) continue;
    setz(x, z, r() < 0.3 ? 3 : (r() * 3) | 0, 0.9 + r() * 0.55);
  }
  const rinde = malfarbe({ frag: { main: 'c*=.8+.4*texture2D(uPig,vO.xy*vec2(.4,.06)+vO.z*.2).g;' } });
  const tl = tusche({ dicke: 1 });
  const blatt = [laubMat('#233a26', '#6f8449'), laubMat('#1f3a30', '#5d8058'), laubMat('#2f3f24', '#8a8a48')];
  for (let i = 0; i < 3; i++) {
    const hoch = [4.4, 5.2, 3.9][i], br = [3.9, 3.4, 4.3][i];
    const stamm = verbinde([
      teil(new THREE.CylinderGeometry(0.26, 0.5, hoch, 7, 3), '#7a5a43', [0, hoch / 2, 0]),
      teil(new THREE.CylinderGeometry(0.1, 0.2, 2.6, 6), '#7a5a43', [0.7, hoch * 0.74, 0.1], [0, 0, -0.65]),
      teil(new THREE.CylinderGeometry(0.1, 0.18, 2.4, 6), '#7a5a43', [-0.55, hoch * 0.8, -0.2], [0.2, 0, 0.6]),
    ]);
    const k = krone(40 + i, 10, 3); k.scale(br, br * [0.95, 1.12, 0.85][i], br); k.translate(0, hoch + br * 0.42, 0);
    gruppe.add(schar(stamm, rinde, sorten[i], { linie: tl }), schar(k, blatt[i], sorten[i], { linie: tl }));
  }
  const zy = new THREE.CylinderGeometry(1, 1, 1, 11, 18), p = zy.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) + 0.5, a = Math.atan2(p.getZ(i), p.getX(i)), voll = Math.hypot(p.getX(i), p.getZ(i)) > 0.5 ? 1 : 0;
    const q = 1.15 * Math.sin(Math.PI * Math.min(1, t ** 0.62)) ** 0.75 * (1 - t * 0.25) * (1 + 0.07 * Math.sin(a * 5 + t * 9)) * voll;
    p.setXYZ(i, Math.cos(a) * q, 0.9 + t * 11.5, Math.sin(a) * q);
  }
  zy.computeVertexNormals(); kontur(zy); farbe(zy, '#fff');
  const zs = verbinde([teil(new THREE.CylinderGeometry(0.18, 0.25, 1.6, 6), '#6d503d', [0, 0.7, 0])]);
  gruppe.add(schar(zs, rinde, sorten[3], { linie: tl }), schar(zy, laubMat('#1d3329', '#4f6f4a'), sorten[3], { linie: tl }));
  return { gruppe, kreise: kreise.filter((k) => !k.aus) };
}

export function bueschel() {
  const r = rng(77), halme = [];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * 6.28 + r(), h = 0.45 + r() * 0.4, w = 0.05, aus = 0.18 + r() * 0.25, s = Math.sin(a), c = Math.cos(a);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([-s * w, 0, c * w, s * w, 0, -c * w, c * aus * 0.45 + s * w * 0.8, h * 0.65, s * aus * 0.45 - c * w * 0.8, c * aus, h, s * aus, -s * w, 0, c * w, c * aus * 0.45 + s * w * 0.8, h * 0.65, s * aus * 0.45 - c * w * 0.8], 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(Array(6).fill([c * 0.4, 0.9, s * 0.4]).flat(), 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(Array(12).fill(0), 2));
    halme.push(farbe(g, (p) => (p.y > 0.3 ? '#7f8a4c' : '#4f6136')));
  }
  const geo = verbinde(halme), ms = [];
  while (ms.length < 260) {
    const x = (r() - 0.5) * 340, z = -95 + r() * 265;
    if (hangAbstand(x, z) > 20 || z - uferZ(x) < 14 || (Math.abs(x) < 7 && z < -74 && z > -120) || noise(x * 0.05, z * 0.05 + 9) < 0.42) continue;
    const s = 0.8 + r() * 0.8;
    ms.push(new THREE.Matrix4().compose(V(x, gelaende(x, z) - 0.03, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), r() * 6), V(s, s, s)));
  }
  return schar(geo, malfarbe({ side: THREE.DoubleSide }), ms);
}
