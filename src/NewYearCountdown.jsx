import React, {useEffect, useState} from 'react'
import DealFireworks from './DealFireworks'
import './countdown.css'

const saleEnd = Date.parse('2026-12-26T00:00:00+05:45')
const units = ['Days', 'Hours', 'Min', 'Sec']
const secondsLeft = () => Math.max(0, Math.ceil((saleEnd - Date.now()) / 1000))

// Interpolate between 24 fps samples, leaving two frames to settle before the next tick.
const fps = 24
const frames = fps - 2
const roll = Array.from({length:frames + 1}, (_, frame) => ({
  transform:`translateY(${50 * (1 + Math.cos(Math.PI * frame / frames))}%)`
}))

function SlidingDigit({digit, next}) {
  const reel = React.useRef(null)
  const previous = React.useRef(digit)

  React.useLayoutEffect(() => {
    const last = previous.current
    previous.current = digit
    if (last === digit || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const node = reel.current
    const outgoing = node.firstElementChild
    outgoing.textContent = last
    const slide = node.animate(roll, frames * 1000 / fps)
    slide.onfinish = () => { outgoing.textContent = '' }
    return () => {
      slide.cancel()
      outgoing.textContent = ''
    }
  }, [digit])

  return <span className="year-digit">
    <span ref={reel}>
      <span aria-hidden="true"/>
      <span>{digit}</span>
      <span aria-hidden="true">{next}</span>
    </span>
  </span>
}

export default function NewYearCountdown({children}) {
  const [remaining, setRemaining] = useState(secondsLeft)
  const finished = remaining === 0

  useEffect(() => {
    if (finished) return
    let timer
    function sync() {
      clearTimeout(timer)
      if (document.hidden) return
      const seconds = secondsLeft()
      setRemaining(seconds)
      if (seconds) timer = setTimeout(sync, 1000 - Date.now() % 1000)
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [finished])

  const values = [Math.floor(remaining / 86400), Math.floor(remaining / 3600) % 24,
    Math.floor(remaining / 60) % 60, remaining % 60]
  return <aside className="year-countdown" aria-label="Christmas Sale">
    {children}
    <div className="year-intro">
      <p>Hukut Holidays</p>
      <h2>{finished ? 'Christmas Sale Ended' : <>Christmas Sale <em>Ends In</em></>}</h2>
      <span>{finished ? 'Thank you for shopping with Hukut.' : 'December 25, 2026 · 11:59 PM Nepal time'}</span>
    </div>
    {finished ? <div className="year-cheers">Happy Holidays!</div> :
      <div className="year-clock" role="timer" aria-label="Time left in the Christmas sale">
        {values.map((value,i) => <div key={units[i]}>
          <strong>{[...String(value).padStart(2,'0')].map((digit,index) => {
            // Show the next distinct digit on each wheel, including 00 → 23 or 59.
            const place = 10 ** (Math.max(2, String(value).length) - index - 1)
            const upcoming = value < place ? [0,23,59,59][i] : value - place
            const next = i === 0 && value < place ? null : Math.floor(upcoming / place) % 10
            return <SlidingDigit key={index} digit={digit} next={next}/>
          })}</strong>
          <span>{units[i]}</span>
        </div>)}
      </div>}
    <div className="year-offer">
      <DealFireworks single/>
      <a href={finished ? '/all-categories' : '/stock-clearance'}>{finished ? 'Shop all products' : 'Shop the sale'}
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
          <path d="M2 9h14m-6-6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6"/>
        </svg>
      </a>
    </div>
  </aside>
}
