import React, {useEffect, useRef, useState} from 'react'
import {gsap} from 'gsap'
import {createPortal} from 'react-dom'
import SantaGift from './SantaGift'
import DealFireworks from './DealFireworks'
import './greeting.css'

const duration = 10000
const key = 'hukut-holidays-2027-fireworks'

export default function HolidayGreeting({autoOpen}) {
  const dialog = useRef(null)
  const [hover,setHover] = useState(false)
  const [keyboard,setKeyboard] = useState(false)
  const [hold,setHold] = useState(false)
  const [hidden,setHidden] = useState(document.hidden)
  const [visible, setVisible] = useState(() => autoOpen && !sessionStorage.getItem(key))

  useEffect(() => {
    if (!visible) return
    const card = dialog.current
    card.showModal()
    sessionStorage.setItem(key, 'seen')
    const visibility = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange',visibility)
    const motion = gsap.matchMedia()
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.timeline({defaults:{ease:'power3.out'}})
        .from(card, {opacity:0, scale:.96, y:16, duration:.6})
        .from('.greeting-logo, .greeting-merry', {opacity:0, y:8, stagger:.1, duration:.6}, .14)
        .from('.greeting-script', {clipPath:'inset(0 100% 0 0)',duration:1.18,ease:'power2.inOut'}, .26)
        .from('.greeting-wish, .greeting-year span', {opacity:0, y:8, stagger:.08, duration:.7}, .84)
        .from('.greeting-shop', {opacity:0, y:8, duration:.45}, 1.12)
    }, card)
    return () => {
      document.removeEventListener('visibilitychange',visibility)
      motion.revert()
    }
  }, [visible])

  const dismiss = () => dialog.current.close()
  return <>
    <button type="button" className="greeting-sign" aria-haspopup="dialog"
      aria-label="Open New Year greeting" title="Open New Year greeting"
      onClick={() => setVisible(true)}>
      <span>2027</span>New Year
    </button>
    {visible && createPortal(<dialog className="greeting season" ref={dialog} aria-labelledby="holiday-wish"
    onClose={() => {setVisible(false);setHover(false);setKeyboard(false);setHold(false)}}
    onKeyDown={e=>{if(e.key==='Tab')setKeyboard(true)}}
    onPointerDown={()=>setKeyboard(false)}
    onClick={event => {
      event.stopPropagation()
      if (event.target === dialog.current) dismiss()
    }}>
    <div className="greeting-scene"
      onPointerEnter={e=>{if(e.pointerType==='mouse')setHover(true)}}
      onPointerLeave={()=>{setHover(false);setKeyboard(false)}}>
      <button className="greeting-close" aria-label="Close greeting" onClick={dismiss}>
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
          <path d="M3 3l12 12M15 3L3 15" stroke="currentColor" strokeWidth="1.5"/>
        </svg>
      </button>
      <Countdown paused={hover||keyboard||hidden||hold} hold={hold} toggle={()=>setHold(v=>!v)} dialog={dialog}/>
      <SantaGift/>
      <div className="greeting-fireworks" aria-hidden="true">
        <DealFireworks offset={1.28}/>
        <DealFireworks offset={3.08} single/>
      </div>
      <div className="greeting-snow" aria-hidden="true"/>
      <div className="greeting-frame" aria-hidden="true"/>
      <div className="greeting-copy">
        <img className="greeting-logo" src="/media/96b43556eab4de.webp" alt="Hukut"/>
        <h2 id="holiday-wish" aria-label="Merry Christmas and Happy New Year 2027">
          <span className="greeting-merry">Merry</span>
          <span className="greeting-script">Christmas</span>
          <em className="greeting-wish">&amp; Happy New Year</em>
          <span className="greeting-year">
            {'2027'.split('').map((digit,i) => <span key={i}>{digit}</span>)}
          </span>
        </h2>
        <button className="greeting-shop" onClick={dismiss}>Continue shopping
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path d="M2 9h14m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5"/>
          </svg>
        </button>
      </div>
    </div>
    </dialog>,document.body)}
  </>
}

function Countdown({paused,hold,toggle,dialog}){
  const remaining = useRef(duration)
  const [time,setTime] = useState(duration)
  useEffect(()=>{
    if(paused)return
    const start=performance.now()
    const tick=setInterval(()=>{
      const left=remaining.current-(performance.now()-start)
      setTime(Math.max(0,left))
      if(left<=0){
        clearInterval(tick)
        const card=dialog.current
        if(!card || matchMedia('(prefers-reduced-motion: reduce)').matches)card?.close()
        else card.animate([{opacity:1},{opacity:0,transform:'scale(.97)'}],
          {duration:240,easing:'ease-in',fill:'forwards'}).onfinish=()=>card.close()
      }
    },100)
    return ()=>{
      remaining.current-=performance.now()-start
      clearInterval(tick)
    }
  },[paused,dialog])
  return <button type="button" className="greeting-clock" aria-pressed={hold} data-paused={paused}
    aria-label={hold?'Resume countdown':'Pause countdown'} onClick={toggle}>
    <svg width="26" height="26" viewBox="0 0 26 26" fill="none" aria-hidden="true">
      <circle cx="13" cy="13" r="11" stroke="currentColor" opacity=".24"/>
      <circle cx="13" cy="13" r="11" stroke="currentColor" strokeWidth="1.5" transform="rotate(-90 13 13)"
        pathLength="100" strokeDasharray="100" strokeDashoffset={100*(1-time/duration)}/>
      <path fill="currentColor" d={hold?'M10 8L18 13 10 18Z':'M10 9h2v8h-2zm4 0h2v8h-2z'}/>
    </svg>
    <span>{paused?'Paused':Math.ceil(time/1000)+'s'}</span>
  </button>
}
