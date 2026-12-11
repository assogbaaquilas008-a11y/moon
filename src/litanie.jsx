import {useEffect, useState} from 'react';
import C from './content.js'; import {url} from './audio.jsx';

const FADE = 900;                                   // doit rester égal à la durée de l'animation CSS (.litblock)
const holdFor = n => 3500 + 1700 * n;               // temps d'affichage d'un bloc : plus il a de lignes, plus il reste

// Ligne vide = nouveau bloc. Une ligne composée uniquement de chiffres = numéro du bloc.
// Le premier bloc, s'il est tout en majuscules sur une ligne, est le titre. Le texte n'est jamais modifié.
function parse(t) {
  const gs = t.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trim().split(/\n\s*\n/)
    .map(g => g.split('\n').map(s => s.trim()).filter(Boolean)).filter(g => g.length);
  let title = '';
  if (gs.length && gs[0].length === 1 && gs[0][0] === gs[0][0].toUpperCase()) title = gs.shift()[0];
  const blocks = gs.map(g => /^\d+$/.test(g[0]) && g.length > 1 ? {num: g[0], lines: g.slice(1)} : {num: '', lines: g});
  return {title, blocks};
}

// Panneau fixe : vit sa vie, indépendamment du scroll de la page.
export default function Litanie({show}) {
  const [data, setData] = useState(null), [i, setI] = useState(0), [out, setOut] = useState(false);
  const [paused, setPaused] = useState(false), [open, setOpen] = useState(true), [hid, setHid] = useState(document.hidden);

  useEffect(() => {
    fetch(url(C.litanie)).then(r => r.ok ? r.text() : Promise.reject()).then(t => setData(parse(t)))
      .catch(() => setData({title: '', blocks: [{num: '', lines: ['[public/text/litanie.txt introuvable]']}]}));
  }, []);
  useEffect(() => {                                 // onglet caché : on suspend la boucle
    const f = () => setHid(document.hidden); document.addEventListener('visibilitychange', f);
    return () => document.removeEventListener('visibilitychange', f);
  }, []);

  const n = data ? data.blocks.length : 0, running = show && n > 0 && open && !paused && !hid;
  useEffect(() => {                                 // la boucle : affiche → attend → fond → bloc suivant
    if (!running) return;
    const a = setTimeout(() => setOut(true), holdFor(data.blocks[i].lines.length));
    const b = setTimeout(() => { setI(k => (k + 1) % n); setOut(false); }, holdFor(data.blocks[i].lines.length) + FADE);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [running, i, n, data]);

  const go = d => { setOut(false); setI(k => (k + d + n) % n); };
  const b = data && data.blocks[i];
  return (
    <aside className={'lit' + (show ? ' show' : '') + (open ? '' : ' min')} aria-label="Litanie du roi Béhanzin">
      <div className="lithead">
        <span className="eyebrow">{(data && data.title) || 'Litanie'}</span>
        <span className="litctl">
          <button onClick={() => go(-1)} aria-label="Bloc précédent" disabled={!open}>‹</button>
          <button onClick={() => { setPaused(p => !p); setOut(false); }} aria-pressed={paused} aria-label={paused ? 'Reprendre la litanie' : 'Mettre la litanie en pause'} disabled={!open}>{paused ? '▶' : '❚❚'}</button>
          <button onClick={() => go(1)} aria-label="Bloc suivant" disabled={!open}>›</button>
          <button onClick={() => { setOpen(o => !o); setOut(false); }} aria-expanded={open} aria-label={open ? 'Réduire la litanie' : 'Afficher la litanie'}>{open ? '–' : '+'}</button>
        </span>
      </div>
      {open && b && (
        <div className="litbody">
          <div className={'litblock serif' + (out ? ' out' : '') + (b.lines.length > 5 ? ' long' : '')} key={i}>
            {b.num && <span className="litnum">{b.num}</span>}
            {b.lines.map((l, j) => <p className={b.num && j === 0 ? 'lt' : ''} key={j}>{l}</p>)}
          </div>
        </div>
      )}
    </aside>
  );
}