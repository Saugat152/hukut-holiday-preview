import React from 'react'

function Burst({x,y,size,delay,trail}) {
  return <g transform={`translate(${x} ${y}) scale(${size})`} style={{'--start':delay+'s'}}>
    <g className="deal-launch">
      <path d="M0 0v26" stroke={`url(#${trail})`} strokeWidth="2"/>
      <circle r="2.8" fill="#fff4cc"/>
    </g>
    <g className="deal-rays" strokeLinecap="round">
      {Array.from({length:30},(_,i)=>{
        const tip=46+(i*7)%15
        return <g key={i} transform={`rotate(${12*i+2*Math.sin(i)})`}>
          <path d={`M0 -${7+i%5}V-${i%2?24:18}`} stroke={i%3?'#ffad83':'#ffe0a0'} strokeWidth="2.2"/>
          <path d={`M0 -${i%2?30:23}V-${tip-7}m0 -5v-3`} stroke={i%4?'var(--burst-ray,#79d9ff)':'#ffdb95'} strokeWidth={i%2?1.6:2.2}/>
        </g>
      })}
    </g>
    <g className="deal-tips">
      {Array.from({length:15},(_,i)=>
        <g key={i} transform={`rotate(${i*24+7}) translate(0 -${61+i*7%13})`}>
          {i%2 ? <circle r="1.6" fill="var(--burst-tip,#b9edff)"/> :
            <path d="M0-6 1.5-1.8 6-1.8 2.4 1 3.7 5.2 0 2.6-3.7 5.2-2.4 1-6-1.8-1.5-1.8Z" fill={i%4?'#ff9d7e':'#ffe4ab'}/>}
        </g>)}
    </g>
  </g>
}

export default function DealFireworks({offset=0,single=false}){
  const trail=React.useId()
  return <svg className="deal-fireworks" aria-hidden="true" viewBox="0 0 240 156">
    <defs>
      <linearGradient id={trail} gradientUnits="userSpaceOnUse" x2="0" y2="26">
        <stop stopColor="#ffe3a1"/><stop offset="1" stopColor="#ffa56c" stopOpacity="0"/>
      </linearGradient>
    </defs>
    <Burst x={80} y={75} size={.92} delay={offset} trail={trail}/>
    {!single && <>
      <Burst x={181} y={54} size={.56} delay={offset+1.15} trail={trail}/>
      <Burst x={163} y={112} size={.36} delay={offset+2.45} trail={trail}/>
    </>}
  </svg>
}

