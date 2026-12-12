import {useEffect, useLayoutEffect, useRef, useState , useMemo} from 'react';
import gsap from 'gsap'; import {ScrollTrigger} from 'gsap/ScrollTrigger';
import C from './content.js'; import {url} from './audio.jsx'; import {setConv} from './fluid.js';
gsap.registerPlugin(ScrollTrigger);
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function Opening({onEnter, entered}) {
  return (
    <section id="opening" className="scene center">
      <p className="eyebrow rise d1">Chapitre 01 · L’Ouverture</p>
      <h1 className="serif name rise d2">{C.recipient}</h1>
      <button className={'enter rise d3'} onClick={onEnter} disabled={entered}>Entrer</button>
      <p className="hint rise d4">Avec le son, de préférence</p>
    </section>
  );
}

function Photo({p, i}) {
  const [bad, setBad] = useState(false), f = useRef();
  useLayoutEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(f.current, {clipPath: 'inset(10% 6% 10% 6%)', opacity: 0}, {clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, ease: 'power2.out',
        scrollTrigger: {trigger: f.current, start: 'top 88%', end: 'top 40%', scrub: .6}});
      gsap.fromTo(f.current.firstChild, {yPercent: -5}, {yPercent: 5, ease: 'none', scrollTrigger: {trigger: f.current, start: 'top bottom', end: 'bottom top', scrub: true}});
    }, f); return () => ctx.revert();
  }, []);
  return (
    <figure className={'ph p' + (i % 3)}>
      <div className="frame" ref={f}>
        {bad ? <div className="missing">Photo à fournir<br /><small>{p.src}</small></div>
          : <img src={url(p.src)} alt={p.caption || ''} loading="lazy" decoding="async" onError={() => setBad(true)} />}
      </div>
      {p.caption && <figcaption className="serif">{p.caption}</figcaption>}
    </figure>
  );
}
export const Memories = () => (
  <section id="memories" className="scene"><p className="eyebrow">Chapitre 02 · Les Souvenirs</p>
    {C.photos.map((p, i) => <Photo p={p} i={i} key={i} />)}</section>
);

// # Titre | > citation | **mot** | ==mot== | [[photo N left|right|center|wide | légende]]
const PHOTO = /^\[\[photo\s+(\d+)(?:\s+(left|right|wide|center))?(?:\s*\|\s*(.+?))?\s*\]\]$/i;
function parseMsg(t) {
  return String(t).replace(/\r\n?/g, '\n').trim().split(/\n\s*\n/).map(b => b.trim()).filter(Boolean).map(b => {
    const m = b.match(PHOTO);
    if (m) return {k: 'photo', n: +m[1] - 1, side: (m[2] || 'center').toLowerCase(), cap: m[3] || ''};
    if (b.startsWith('# ')) return {k: 'h', t: b.slice(2)};
    if (b.startsWith('> ')) return {k: 'q', t: b.replace(/^>\s?/gm, '')};
    return {k: 'p', t: b};
  });
}
const inline = s => s.split(/(\*\*.+?\*\*|==.+?==)/g).map((x, i) =>
  x.length > 4 && x.startsWith('**') && x.endsWith('**') ? <strong key={i}>{x.slice(2, -2)}</strong>
  : x.length > 4 && x.startsWith('==') && x.endsWith('==') ? <mark key={i}>{x.slice(2, -2)}</mark> : x);

function PFig({ph, n, side, cap}) {
  const [bad, setBad] = useState(!ph), [ok, setOk] = useState(false);
  return (
    <figure className={'pf rv ' + side + (ok ? ' ok' : '')}>
      <div className="pfi">
        {bad ? <div className="missing">Photo {n + 1} à fournir<br /><small>{ph ? ph.src : 'C.portrait.photos[' + n + ']'}</small></div>
          : <img src={url(ph.src)} alt={cap || ph.caption || ''} loading="lazy" decoding="async"
              onLoad={() => { setOk(true); ScrollTrigger.refresh(); }} onError={() => setBad(true)} />}
      </div>
      {(cap || (ph && ph.caption)) && <figcaption className="serif">{cap || ph.caption}</figcaption>}
    </figure>
  );
}

export function Portrait() {
  const r = useRef(), blocks = useMemo(() => parseMsg(C.portrait.message), []);
  useLayoutEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray('.rv').forEach(el => gsap.from(el, {opacity: 0, y: 28, duration: 1.1, ease: 'power2.out',
        scrollTrigger: {trigger: el, start: 'top 90%', once: true}}));
    }, r);
    return () => ctx.revert();
  }, []);
  return (
    <section id="portrait" className="scene" ref={r}>
      <p className="eyebrow">Chapitre 03 · Le Portrait</p>
      <div className="plong">
        {blocks.map((b, i) =>
          b.k === 'photo' ? <PFig key={i} ph={C.portrait.photos[b.n]} n={b.n} side={b.side} cap={b.cap} />
          : b.k === 'h' ? <h3 className="rv" key={i}>{b.t}</h3>
          : b.k === 'q' ? <blockquote className="rv" key={i}>{inline(b.t)}</blockquote>
          : <p className="rv" key={i}>{inline(b.t)}</p>)}
      </div>
    </section>
  );
}

export function Finale() {
  const r = useRef();
  useEffect(() => {
    const lines = [...r.current.querySelectorAll('.dl')];
    const st = ScrollTrigger.create({trigger: r.current, start: 'top 60%', end: 'bottom bottom', onUpdate: s => {
      setConv(s.progress); lines.forEach((l, i) => l.classList.toggle('on', s.progress > .4 + i * .12));
    }, onLeaveBack: () => { setConv(0); lines.forEach(l => l.classList.remove('on')); }});
    return () => { st.kill(); setConv(0); };
  }, []);
  return (
    <section id="finale" ref={r} className="finale">
      <div className="stick center">
        <p className="eyebrow">Chapitre 04 · Le Finale</p>
        <h2 className="serif dl big">{C.finaleTitle}</h2>
        <p className="serif dl big name2">{C.recipient}</p>
        {C.dedication.map((d, i) => <p className="serif dl" key={i}>{d}</p>)}
      </div>
    </section>
  );
}