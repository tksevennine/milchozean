// Gemeinsame Malweise: flächige Schattierung, zum Rand hin dunkler, Pigment, Papierkorn, Dunst.
import * as THREE from 'three';
import { pigment } from './textures.js';

THREE.ColorManagement.enabled = false; // Farben sind Pigmente, wir rechnen direkt in sRGB

export const DUNST = '#cfd6cb';
export const U = {
  uZeit: { value: 0 },
  uSonne: { value: new THREE.Vector3(0.55, 0.62, 0.56).normalize() },
  uDunst: { value: new THREE.Color(DUNST) },
  uPig: { value: null },
  uAufl: { value: new THREE.Vector2(1280, 720) },
  uStrich: { value: 1.5 },
  uStimmung: { value: new THREE.Vector3(1, 1, 1) }, // Lichtstimmung der Schätze: dunkel beim Gift, golden bei Lakshmi
};
export const initPaint = () => { U.uPig.value = pigment(); };

export const GLSL = /* glsl */ `
uniform vec3 uSonne, uDunst; uniform sampler2D uPig; uniform float uZeit; uniform vec2 uAufl; uniform vec3 uStimmung;
// Himmel und Wasser: warmes Licht legt Gold darüber, sonst würde Blau zu Grün
vec3 stimme(vec3 c){ float w=clamp((uStimmung.r-uStimmung.b)*1.9,0.,.8), l=dot(c,vec3(.3,.59,.11)); float rot=clamp((uStimmung.r/uStimmung.g-1.14)*4.,0.,1.);
  return mix(c*mix(uStimmung,vec3(uStimmung.g),step(.001,w)*.7),mix(vec3(1.14,1.0,.72),vec3(1.12,.74,.62),rot)*(l*.95+.08),w); }
vec3 dunst(vec3 c, float d){ return mix(c, uDunst, (1.-exp(-pow(d/1150.,1.25)))*.95); }
vec3 papier(vec3 c){ float k=texture2D(uPig, gl_FragCoord.xy/uAufl.y*6.).b; return c*(.968+.064*k); }
float randK=.3;
vec3 malen(vec3 c, vec3 N, vec3 W){
  vec3 E=cameraPosition-W; float d=length(E); E/=d;
  vec4 p=texture2D(uPig, W.xz*.021+W.y*vec2(.017,.023));
  float l=dot(N,uSonne)*.5+.5+(p.g-.5)*.12;
  float s=smoothstep(.34,.40,l)*.5+smoothstep(.63,.70,l)*.5;
  c*=mix(vec3(.63,.62,.69),vec3(1.05,1.03,.97),s);
  c*=1.-randK*smoothstep(.5,1.,1.-abs(dot(N,E)));
  c*=.93+.14*p.r;
  return dunst(papier(c),d);
}`;

const VERT = (haken, linie) => /* glsl */ `
varying vec3 vN, vW, vC, vO, vON; varying vec2 vUv;
uniform float uZeit;
${linie ? 'uniform vec2 uAufl; uniform float uStrich, uDicke; attribute vec3 aKontur;' : ''}
${haken.kopf || ''}
void main(){
  vec3 p=position, n=${linie ? 'aKontur' : 'normal'};
  vC=vec3(1.); 
  #ifdef USE_COLOR
  vC=color.rgb; // vec4 in der leichten Fassung
  #endif
  vUv=uv; vO=position; vON=normal;
  ${haken.main || ''}
  #ifdef USE_INSTANCING
  p=(instanceMatrix*vec4(p,1.)).xyz; n=mat3(instanceMatrix)*n;
  #endif
  #ifdef USE_INSTANCING_COLOR
  vC*=instanceColor;
  #endif
  vec4 w=modelMatrix*vec4(p,1.);
  vN=normalize(mat3(modelMatrix)*n); vW=w.xyz;
  gl_Position=projectionMatrix*viewMatrix*w;
  ${linie ? `vec3 nv=mat3(viewMatrix)*vN;
  float d=length(cameraPosition-vW);
  float px=uStrich*uDicke*clamp(110./d,.42,1.35);
  gl_Position.xy+=nv.xy/max(length(nv.xy),.35)*px*2./uAufl*gl_Position.w;` : ''}
}`;

export function malfarbe({ vert = {}, frag = {}, uniforms = {}, side = THREE.FrontSide, farben = true } = {}) {
  return new THREE.ShaderMaterial({
    vertexShader: VERT(vert, false),
    fragmentShader: `varying vec3 vN, vW, vC, vO, vON; varying vec2 vUv;\n${GLSL}\n${frag.kopf || ''}
    void main(){ vec3 c=vC; vec3 N=normalize(vN);
      ${side === THREE.DoubleSide ? 'if(!gl_FrontFacing) N=-N;' : ''}
      ${frag.main || ''}
      gl_FragColor=vec4(malen(c,N,vW)*uStimmung,1.); }`,
    uniforms: { ...U, ...uniforms }, side, vertexColors: farben,
  });
}

export function tusche({ vert = {}, uniforms = {}, dicke = 1, ton = '#38271f' } = {}) {
  return new THREE.ShaderMaterial({
    vertexShader: VERT(vert, true),
    fragmentShader: `varying vec3 vW; uniform vec3 uTon;\n${GLSL}
    void main(){ gl_FragColor=vec4(dunst(uTon,length(cameraPosition-vW)*1.3)*uStimmung,1.); }`,
    uniforms: { ...U, ...uniforms, uDicke: { value: dicke }, uTon: { value: new THREE.Color(ton) } },
    side: THREE.BackSide,
  });
}

// Netz plus Kontur als Gruppe
const std = {};
export function bild(geo, mat, opt = {}) {
  const g = new THREE.Group();
  mat ||= std.mat ||= malfarbe();
  g.add(new THREE.Mesh(geo, mat));
  if (opt.linie !== false) g.add(new THREE.Mesh(geo, opt.linie || (std.linie ||= tusche())));
  return g;
}

export function schar(geo, mat, matrizen, { linie, toene } = {}) {
  const g = new THREE.Group();
  for (const m of [mat, linie]) {
    if (!m) continue;
    const i = new THREE.InstancedMesh(geo, m, matrizen.length);
    matrizen.forEach((x, k) => i.setMatrixAt(k, x));
    if (toene && m === mat) toene.forEach((t, k) => i.setColorAt(k, t));
    i.computeBoundingSphere();
    g.add(i);
  }
  return g;
}
