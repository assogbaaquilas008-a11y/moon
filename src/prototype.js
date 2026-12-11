import {Fluid, PAL, setAtmo, setConv, fluidInfo} from './fluid.js';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const f = new Fluid(document.getElementById('c'), {reduced, onFail: () => info.textContent = 'WebGL indisponible'});
const ui = document.getElementById('ui'), info = document.getElementById('info');
Object.keys(PAL).forEach(k => { const b = document.createElement('button'); b.textContent = k; b.onclick = () => setAtmo(k); ui.prepend(b); });
const s = document.createElement('input'); s.type = 'range'; s.min = 0; s.max = 1; s.step = .01; s.value = 0; s.oninput = () => setConv(+s.value); ui.append('convergence', s);
let n = 0, t0 = performance.now(); (function tick(now) { n++; if (now - t0 > 1000) { const i = fluidInfo(); info.textContent = f.ok ? `${n} fps · échelle ${i.scale.toFixed(2)} · octaves ${i.oct}` : 'WebGL indisponible'; n = 0; t0 = now; } requestAnimationFrame(tick); })(t0);
