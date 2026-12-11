import * as THREE from 'three';
const v3 = h => { const n = parseInt(h.slice(1), 16); return new THREE.Vector3((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };
// c = [base, mid, body, accent]; int = detail/accent strength; spd = flow speed; light = glow
export const PAL = {
  opening:    {c: ['#101525', '#1b2444', '#7B382F', '#A77B48'], int: .65, spd: .8, light: .5},
  invocation: {c: ['#0e1122', '#44182a', '#7B382F', '#A77B48'], int: .8, spd: 1, light: .35},
  memories:   {c: ['#151b2d', '#3b2b2c', '#C18B43', '#E9DDC7'], int: .5, spd: .7, light: .75},
  portrait:   {c: ['#101525', '#17213b', '#7B382F', '#A77B48'], int: .3, spd: .4, light: .55},
  finale:     {c: ['#241a24', '#7B382F', '#C18B43', '#E9DDC7'], int: 1, spd: 1.2, light: 1},
};
const FRAG = `
uniform float uTime,uInt,uConv,uLight,uScroll; uniform vec2 uRes; uniform vec3 uC0,uC1,uC2,uC3;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<OCT;i++){v+=a*n(p);p=m*p;a*=.5;}return v;}
void main(){
 vec2 uv=(gl_FragCoord.xy-.5*uRes)/min(uRes.x,uRes.y); float t=uTime; vec2 p=uv*1.5+vec2(0.,uScroll*2.2);   // le champ de flux glisse avec le scroll
 // two-stage domain warp: noise bends noise bends noise (flow-like advection)
 vec2 q=vec2(fbm(p+vec2(0.,t*.05)),fbm(p+vec2(5.2,1.3)-t*.04));
 vec2 r=vec2(fbm(p+3.*q+vec2(1.7,9.2)+t*.07),fbm(p+3.*q+vec2(8.3,2.8)-t*.06));
 float f=fbm(p+3.5*r*(1.-.6*uConv));
 vec3 col=mix(uC0,uC1,smoothstep(.15,.7,f));
 col=mix(col,uC2,smoothstep(.3,.9,length(q))*.85);
 col=mix(col,uC3,smoothstep(.55,1.,r.x)*.7*uInt);
 // second, finer layer: luminous filaments for depth
 float ridge=pow(1.-abs(fbm(p*2.3+r*2.+t*.03)*2.-1.),6.);
 col+=uC3*ridge*.2*uInt;
 // slow-roaming light source
 float d=length(uv-vec2(.25*sin(t*.07)+mix(-.35,.35,uScroll),.28*cos(t*.05)+mix(.3,-.15,uScroll)));
 col+=uC2*exp(-d*d*3.)*uLight*.35;
 // finale: forms converge toward a central emergence of ivory light
 col+=mix(uC3,vec3(.91,.87,.78),.55)*exp(-dot(uv,uv)*2.4)*uConv*.65;
 // drifting glints
 vec2 gp=uv*26.+vec2(0.,t*.15),gi=floor(gp),gf=fract(gp)-.5; float rn=h(gi);
 col+=uC3*smoothstep(.985,1.,rn)*smoothstep(.14,0.,length(gf+(vec2(h(gi+1.),h(gi+2.))-.5)*.5))*(.5+.5*sin(t*1.5+rn*40.))*.7*uInt;
 col*=(1.-.4*dot(uv,uv)*.7*(1.-.4*uScroll))*(.95+.08*uScroll);   // le fond s'éclaircit en descendant
 col+=(h(gl_FragCoord.xy+fract(t))-.5)*.03;
 gl_FragColor=vec4(col,1.);
}`;
let inst = null;
export const setAtmo = k => { const p = PAL[k]; if (!p) return; inst && inst.atmo(k);
  const s = document.documentElement.style; ['a', 'b', 'c', 'd'].forEach((x, i) => s.setProperty('--' + x, p.c[i])); };
export const setScroll = v => { if (inst) inst.scrT = v; };   // progression de scroll 0..1
export const setConv = v => { if (inst) inst.convT = v; };
export const setPlaying = b => { if (inst) inst.pulseT = b ? 1 : 0; };
export const fluidInfo = () => inst && {scale: inst.scale, oct: inst.oct};

export class Fluid {
  constructor(canvas, {reduced = false, onFail = () => {}} = {}) {
    this.ok = false; this.reduced = reduced; this.onFail = onFail;
    try { this.r = new THREE.WebGLRenderer({canvas, antialias: false, alpha: false, powerPreference: 'low-power'}); if (!this.r.getContext()) throw 0; }
    catch (e) { return; }
    this.r.debug.onShaderError = () => this.fail();
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.fail(); });
    const cores = navigator.hardwareConcurrency || 4;
    this.oct = cores <= 4 ? 3 : 4; this.scale = cores <= 4 ? .45 : .6;   // internal resolution factor
    const P = PAL.opening; this.cur = P.c.map(v3); this.tgt = P.c.map(v3);
    this.k = {int: P.int, spd: P.spd, light: P.light}; this.kT = {...this.k};
    this.speed = P.spd; this.t = 0; this.conv = 0; this.convT = 0; this.pulse = 0; this.pulseT = 0; this.scr = 0; this.scrT = 0; this.vel = 0;
    this.u = {uTime: {value: 0}, uRes: {value: new THREE.Vector2()}, uC0: {value: this.cur[0]}, uC1: {value: this.cur[1]},
      uC2: {value: this.cur[2]}, uC3: {value: this.cur[3]}, uInt: {value: P.int}, uConv: {value: 0}, uScroll: {value: 0}, uLight: {value: P.light}};
    this.mat = new THREE.ShaderMaterial({uniforms: this.u, defines: {OCT: this.oct}, fragmentShader: FRAG,
      vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', depthTest: false, depthWrite: false});
    this.scene = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -1, 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat); m.frustumCulled = false; this.scene.add(m);
    this.resize = () => { this.r.setPixelRatio(this.scale); this.r.setSize(innerWidth, innerHeight, false); this.r.getDrawingBufferSize(this.u.uRes.value); };
    this.vis = () => { cancelAnimationFrame(this.raf); if (!document.hidden) { this.last = performance.now(); this.raf = requestAnimationFrame(this.loop); } };
    addEventListener('resize', this.resize); document.addEventListener('visibilitychange', this.vis);
    this.resize(); this.acc = 0; this.n = 0; this.ok = true; inst = this; this.vis();
  }
  atmo(k) { const p = PAL[k]; p.c.forEach((c, i) => this.tgt[i].copy(v3(c))); this.kT = {int: p.int, spd: p.spd, light: p.light}; }
  fail() { if (!this.ok) return; this.dispose(); this.onFail(); }
  loop = now => {
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min(.05, (now - this.last) / 1000 || .016); this.last = now; const k = 1 - Math.exp(-dt * .9);
    this.cur.forEach((c, i) => c.lerp(this.tgt[i], k));
    for (const key in this.k) this.k[key] += (this.kT[key] - this.k[key]) * k;
    const dS = Math.abs(this.scrT - this.scr) / Math.max(dt, .001);         // vitesse de scroll lissée : le flux s'accélère un instant
    this.vel += (Math.min(1, dS * 3) - this.vel) * k * 3;
    this.scr += (this.scrT - this.scr) * (1 - Math.exp(-dt * 3)); this.u.uScroll.value = this.scr;
    this.speed = this.k.spd * (this.reduced ? .2 : 1 + .6 * this.vel);               // reduced motion: slow, never frozen
    this.t += dt * this.speed;                                        // time is integrated -> speed changes never "jump"
    this.conv += (this.convT - this.conv) * k * 2; this.pulse += (this.pulseT - this.pulse) * k;
    this.u.uTime.value = this.t; this.u.uInt.value = this.k.int; this.u.uConv.value = this.conv;
    this.u.uLight.value = this.k.light + .15 * this.pulse;           // music playing -> gentle luminosity
    this.r.render(this.scene, this.cam);
    this.acc += dt * 1000; if (++this.n === 90) {                     // adaptive quality
      const avg = this.acc / 90; this.acc = 0; this.n = 0;
      if (avg > 26) { if (this.scale > .3) { this.scale -= .1; this.resize(); } else if (this.oct > 3) { this.oct = 3; this.mat.defines.OCT = 3; this.mat.needsUpdate = true; } }
    }
  };
  dispose() { this.ok = false; cancelAnimationFrame(this.raf); removeEventListener('resize', this.resize); document.removeEventListener('visibilitychange', this.vis); this.r.dispose(); if (inst === this) inst = null; }
}