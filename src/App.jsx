import {useEffect, useRef, useState} from 'react';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {Fluid, setAtmo, setScroll} from './fluid.js'; import C from './content.js';
import {AudioPlayer, startAudio} from './audio.jsx';
import {Opening, Memories, Portrait, Finale, reduced} from './scenes.jsx';
import Litanie from './litanie.jsx'; import Moon from './moon.jsx';
const CH = [['opening', 'Ouverture'], ['memories', 'Souvenirs'], ['portrait', 'Portrait'], ['finale', 'Finale']];

function Background() {
  const cv = useRef(), [ok, setOk] = useState(false);
  useEffect(() => { const f = new Fluid(cv.current, {reduced, onFail: () => setOk(false)}); setOk(f.ok); setAtmo('opening'); return () => f.ok && f.dispose(); }, []);
  return <div className={'bg' + (ok ? ' ok' : '')} aria-hidden="true"><div className="fb" /><canvas ref={cv} /></div>;
}

export default function App() {
  const [entered, setEntered] = useState(false), [cur, setCur] = useState(0);
  useEffect(() => { document.documentElement.classList.toggle('locked', !entered); }, [entered]);
  useEffect(() => {
    const ts = CH.map(([id], i) => ScrollTrigger.create({trigger: '#' + id, start: 'top 55%', end: 'bottom 55%', onToggle: s => { if (s.isActive) { setCur(i); setAtmo(id); } }}));
    ts.push(ScrollTrigger.create({start: 0, end: 'max', onUpdate: s => setScroll(s.progress)}));
    const rf = () => ScrollTrigger.refresh(); addEventListener('load', rf); document.fonts && document.fonts.ready.then(rf);
    return () => { ts.forEach(t => t.kill()); removeEventListener('load', rf); };
  }, []);
  const enter = () => {
    startAudio(C.audio); setEntered(true);                    // audio starts inside the tap handler
    setTimeout(() => document.getElementById('memories').scrollIntoView({behavior: reduced ? 'auto' : 'smooth'}), 700);
  };
  const go = id => document.getElementById(id).scrollIntoView({behavior: reduced ? 'auto' : 'smooth'});
  return (<>
    <Background />
    <Moon />
    <main className={entered ? 'withlit' : ''}><Opening onEnter={enter} entered={entered} /><Memories /><Portrait /><Finale /></main>
    <nav className={'cn' + (entered ? ' show' : '')} aria-label="Chapitres">
      {CH.map(([id, l], i) => <button key={id} onClick={() => go(id)} aria-label={`Chapitre ${i + 1} : ${l}`} aria-current={cur === i}><span>{l}</span><i /></button>)}
    </nav>
    <Litanie show={entered} />
    <AudioPlayer show={entered} />
  </>);
}