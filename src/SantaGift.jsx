import React,{useLayoutEffect,useRef} from 'react'
import {gsap} from 'gsap'
import santa from './santa-plate.webp'
import wink from './santa-wink.webp'
import gift from './santa-gift.webp'

const fps = 24

export default function SantaGift(){
  const scene = useRef(null)
  useLayoutEffect(()=>{
    const root = scene.current
    const motion = gsap.matchMedia()
    motion.add('(prefers-reduced-motion: no-preference)',()=>{
      const timeline = gsap.timeline({paused:true, defaults:{ease:'sine.inOut'}})
      // Lift from below the frame, turn the wrist, then extend toward the camera.
      timeline.fromTo('.gift-hand',
        {yPercent:106,xPercent:-7,rotation:-14,rotationX:22,rotationY:17,scale:.76},
        {yPercent:11,xPercent:2,rotation:3,rotationX:5,rotationY:7,scale:.86,duration:1.48,ease:'power2.inOut'},.32)
        .to('.gift-hand',{yPercent:-1.2,xPercent:0,rotation:-.8,rotationX:0,rotationY:0,scale:1.012,duration:.94},1.59)
        .to('.gift-hand',{yPercent:0,scale:1,rotation:0,duration:.68},2.53)
        .fromTo('.gift-santa',{scale:1.035},{scale:1,rotation:-.8,duration:2.34},0)
        .to('.gift-santa',{rotation:.35,yPercent:.8,scale:1.014,duration:.52},2.34)
        .to('.gift-santa',{rotation:0,yPercent:0,scale:1.007,duration:1.24},2.86)
        .to('.gift-wink',{opacity:1,duration:.09},2.71)
        .to('.gift-wink',{opacity:0,duration:.13},2.98)
        .fromTo('.gift-glint',{scale:0,opacity:0,rotation:-25},
          {scale:1,opacity:1,rotation:15,duration:.26},2.06)
        .to('.gift-glint',{scale:0,opacity:0,rotation:70,duration:.43},2.32)

      const trail=root.querySelector('.gift-trace')
      const length=trail.getTotalLength()
      timeline.fromTo(trail,{strokeDasharray:length,strokeDashoffset:length,opacity:0},
        {strokeDashoffset:0,opacity:.86,duration:1.45},.8)
        .to(trail,{strokeDashoffset:-length,opacity:0,duration:.94},2.25)
      root.querySelectorAll('.gift-dust').forEach((dot,i)=>{
        const t=i/31
        const point=trail.getPointAtLength(length*t)
        gsap.set(dot,{x:point.x,y:point.y})
        timeline.fromTo(dot,{opacity:0},{opacity:.94,duration:.14},.86+t*1.28)
          .to(dot,{x:point.x+Math.sin(i*4)*15,y:point.y-8-(i%7)*4,opacity:0,duration:.66+(i%4)*.14},1+t*1.28)
      })
      let elapsed=0, frame=-1, active=true
      function tick(time, delta){
        if(document.hidden)return
        elapsed+=delta
        const next=Math.floor(elapsed*fps/1000)
        if(next!==frame)timeline.time(next/fps)
        if(elapsed>=timeline.duration()*1000)gsap.ticker.remove(tick)
        frame=next
      }
      const observer=new IntersectionObserver(([entry])=>{
        if(entry.isIntersecting && elapsed<timeline.duration()*1000)gsap.ticker.add(tick)
        else gsap.ticker.remove(tick)
      })
      Promise.allSettled([...root.querySelectorAll('img')].map(img=>img.decode()))
        .then(()=>{if(active)observer.observe(root)})
      return ()=>{
        active=false
        observer.disconnect()
        gsap.ticker.remove(tick)
      }
    },root)
    return ()=>motion.revert()
  },[])
  return <div className="gift-scene" ref={scene} role="img" aria-label="Santa presenting a Burgundy iPhone 18 Pro Max">
    <div className="gift-santa">
      <img src={santa} alt="" fetchpriority="high"/>
      <img className="gift-wink" src={wink} alt=""/>
    </div>
    <div className="gift-hand">
      <img src={gift} alt="" fetchpriority="high"/>
      <i className="gift-glint"/>
    </div>
    <svg className="gift-light" viewBox="0 0 500 500" aria-hidden="true">
      <path className="gift-trace" d="M387 503C283 412 75 491 57 343S68 146 173 173"/>
      {Array.from({length:32},(_,i)=><circle key={i} className="gift-dust" r={.55+(i%5)*.26}/>)}
    </svg>
  </div>
}
