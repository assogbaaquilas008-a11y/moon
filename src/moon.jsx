import {useEffect, useRef, useState} from 'react';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import C from './content.js'; import {url} from './audio.jsx'; import {reduced} from './scenes.jsx';

// Pleine lune en fond : photo semi-transparente (fondue avec le fluide) ou placeholder CSS si le fichier est absent.
export default function Moon() {
  const el = useRef(), [photo, setPhoto] = useState(false);
  useEffect(() => { const i = new Image(); i.onload = () => setPhoto(true); i.src = url(C.moon); }, []);
  useEffect(() => {                                  // parallaxe lente : transform uniquement, immobile si « réduire les animations »
    if (reduced) return;
    const t = ScrollTrigger.create({start: 0, end: 'max', onUpdate: s => {
      el.current.style.transform = `translate3d(${(9 - 18 * s.progress).toFixed(2)}vw,${(-14 + 34 * s.progress).toFixed(2)}vh,0)`;
    }});
    return () => t.kill();
  }, []);
  return (
    <div className="moon" aria-hidden="true">
      <div className="moonin" ref={el}>
        {photo ? <img src={url(C.moon)} alt="" decoding="async" /> : <div className="moonph" />}
      </div>
    </div>
  );
}