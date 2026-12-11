import {useEffect, useState} from 'react';
import {setPlaying} from './fluid.js';
const a = new Audio(); a.preload = 'auto'; a.volume = .8;   // ONE audio element for the whole app: never restarted, never duplicated
let src = '';
export const url = p => import.meta.env.BASE_URL + p;
export function startAudio(path) {            // call synchronously from the user's tap (Android autoplay policy)
  if (!src) { src = url(path); a.src = src; }
  return a.play().catch(() => {});
}
const fmt = s => isFinite(s) ? Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0') : '0:00';
export function AudioPlayer({show}) {
  const [st, setSt] = useState({p: false, t: 0, d: 0, err: false, ended: false});
  useEffect(() => {
    const u = () => setSt(s => ({...s, p: !a.paused && !a.ended, t: a.currentTime, d: a.duration, ended: a.ended}));
    const ok = () => setSt(s => ({...s, err: false})), bad = () => setSt(s => ({...s, err: true, p: false}));
    const ev = ['play', 'pause', 'timeupdate', 'loadedmetadata', 'ended'];
    ev.forEach(e => a.addEventListener(e, u)); a.addEventListener('error', bad); a.addEventListener('playing', ok);
    return () => { ev.forEach(e => a.removeEventListener(e, u)); a.removeEventListener('error', bad); a.removeEventListener('playing', ok); };
  }, []);
  useEffect(() => { setPlaying(st.p); }, [st.p]);
  const toggle = () => { if (a.error) { a.load(); } (a.paused || a.ended ? a.play() : Promise.resolve(a.pause())).catch(() => setSt(s => ({...s, err: true}))); };
  return (
    <div className={'player' + (show ? ' show' : '')} role="group" aria-label="Lecteur de musique">
      <button className="pp" onClick={toggle} aria-label={st.p ? 'Pause' : 'Lecture'}>{st.p ? '❚❚' : '▶'}</button>
      <span className={'bars' + (st.p ? ' on' : '')} aria-hidden="true"><i /><i /><i /><i /></span>
      <span className="tm">{fmt(st.t)}<small> / {fmt(st.d)}</small></span>
      <input className="seek" type="range" min="0" max={st.d || 1} step="0.1" value={st.t} aria-label="Progression"
        onChange={e => { a.currentTime = +e.target.value; }} />
      <input className="vol" type="range" min="0" max="1" step="0.05" defaultValue=".8" aria-label="Volume" onChange={e => { a.volume = +e.target.value; }} />
      {st.err && <p className="aerr">Le morceau n’a pas pu être lu (fichier absent ou lecture bloquée). <button onClick={toggle}>Réessayer</button></p>}
    </div>
  );
}
