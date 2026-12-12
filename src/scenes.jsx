import {useEffect, useLayoutEffect, useRef, useState} from 'react';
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

export function Portrait() {
  const [bad, setBad] = useState(false);
  return (
    <section id="portrait" className="scene">
      <p className="eyebrow">Chapitre 03 · Le Portrait</p>
      <div className="pgrid">
        <div className="pimg">{bad ? <div className="missing">Portrait à fournir<br /><small>{C.portrait.src}</small></div>
          : <img src={url(C.portrait.src)} alt={'Portrait de ' + C.recipient} onError={() => setBad(true)} />}</div>
        <div className="pmsg serif">
          {[].concat(C.portrait.message)
          .flatMap(m => String(m).split(/\n\s*\n/))
          .map((m, i) => <p key={i}>{m}</p>)}
        </div>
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