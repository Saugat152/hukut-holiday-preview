import React, {useEffect, useRef} from 'react'
import snowmanArt from './snowman.svg'
import sleighArt from './sleigh.svg'

const flightDuration = 6.5
const fallDuration = .94
const frameMs = 1000 / 24
const sparkle = new Path2D('M0 -1 Q.1 -.1 .8 0 Q.1 .1 0 1 Q-.1 .1 -.8 0 Q-.1 -.1 0 -1')
const presents = [
  {at:.44, box:'#ff3654', ribbon:'#ffe580', item:'MacBook'},
  {at:.53, box:'#13d99e', ribbon:'#fff6ca', item:'iPhone'},
  {at:.62, box:'#ffc13d', ribbon:'#e82865', item:'Watch'}
]

function smoothStep(value) {
  const t = Math.min(1, Math.max(0, value))
  return t * t * (3 - 2 * t)
}

function Miniature({item}) {
  if (item === 'MacBook') return <>
    <rect x="-5" y="-2" width="30" height="20" rx="2" fill="#0b1533" stroke="#eff7ff" strokeWidth="1.7"/>
    <path d="M-3 0h26v16H-3Z" fill="#8964f7"/>
    <path d="M-3 15Q9-10 23 6V16H-3Z" fill="#ff83ae"/>
    <path d="M-3 16Q7 15 23 4V16Z" fill="#6de4ff"/>
    <path d="M-9 17h38l-3 3H-6Z" fill="#e4ecf7"/>
    <path d="M6 17h8" stroke="#77859d" strokeWidth="2"/>
  </>
  if (item === 'iPhone') return <>
    <rect x="2" y="-7" width="16" height="27" rx="3" fill="#ff8b42" stroke="#ffe7b6" strokeWidth="1.5"/>
    <rect x="3" y="-6" width="14" height="10" rx="2" fill="#f37531"/>
    <g fill="#101e3e" stroke="#ffdfa4" strokeWidth=".8">
      <circle cx="6" cy="-3.5" r="2.2"/><circle cx="6" cy="1.5" r="2.2"/><circle cx="10.5" cy="-1" r="2.2"/>
    </g>
    <circle cx="15" cy="-3" r="1.2" fill="#fff8e0"/>
    <path d="M3 16 17 6v3L3 19Z" fill="#fff4" />
  </>
  return <>
    <rect x="5" y="-8" width="10" height="28" rx="2" fill="#f2c17c"/>
    <circle cx="10" cy="6" r="9.5" fill="#102440" stroke="#ffdf96" strokeWidth="2.5"/>
    <path d="M5 3 10 7 14 1" fill="none" stroke="#fff4c8" strokeWidth="2" strokeLinecap="round"/>
  </>
}
const crystal = new Path2D()
for (let i = 0; i < 6; i++) {
  const a = i * Math.PI / 3
  const x = Math.cos(a), y = Math.sin(a)
  crystal.moveTo(0, 0)
  crystal.lineTo(x, y)
  crystal.moveTo(.77*x - .23*y, .77*y + .23*x)
  crystal.lineTo(.5*x, .5*y)
  crystal.lineTo(.77*x + .23*y, .77*y - .23*x)
}

export default function NavSnow() {
  const canvas = useRef(null)
  const lights = useRef(null)
  const snowman = useRef(null)
  const sleigh = useRef(null)
  const gifts = useRef([])
  useEffect(() => {
    const node = canvas.current
    const figure = snowman.current
    const logos = [...node.parentElement.querySelectorAll('img[alt="Hukut Logo"]')]
    let destination
    const signIn = node.parentElement.querySelector('button:has(img[alt="User"]) .text-left')
    const ctx = node.getContext('2d')
    const strip = lights.current
    const glow = strip.getContext('2d')
    if (!ctx || !glow) return
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let width, height, flakes, bank, deposits, ice, frame, previous
    let time = 0
    let flightTime = 0
    const greeting = document.querySelector('.greeting')
    const step = 4

    // Reuse the same warm light falloff at different radii for each bulb.
    const halo = glow.createRadialGradient(0, 0, 0, 0, 0, 1)
    halo.addColorStop(0, '#fffef0')
    halo.addColorStop(.07, '#fff9da')
    halo.addColorStop(.16, '#ffda89dc')
    halo.addColorStop(.36, '#ffbc546b')
    halo.addColorStop(.65, '#ffae3d1c')
    halo.addColorStop(1, '#ffad3900')
    let stripWidth

    function drawLights(seconds) {
      glow.clearRect(0, 0, stripWidth, 36)
      glow.fillStyle = halo
      for (let i = 0; i * 54 < stripWidth + 16; i++) {
        const wave = Math.sin(seconds * 1.65 - i * .85)
        const shimmer = Math.sin(seconds * 2.1 + i * 2.4)
        const warmth = .5 + .39 * wave + .11 * shimmer
        const radius = 11 + 12 * warmth
        glow.save()
        glow.translate(20 + i * 54, i % 2 ? 7 : 3)
        glow.scale(radius * 1.08, radius)
        glow.globalAlpha = .55 + .45 * warmth
        glow.fillRect(-1, -1, 2, 2)
        glow.restore()
      }
    }

    let figureX, figureHeight
    function positionSnowman() {
      const label = signIn?.firstElementChild?.getBoundingClientRect()
      const header = node.getBoundingClientRect()
      const room = header.bottom - (signIn?.getBoundingClientRect().bottom ?? header.bottom)
      figure.hidden = !label?.width || room < 14
      if (figure.hidden) return
      // The first line shares its box with the longer shipping message.
      const text = document.createRange()
      text.selectNodeContents(signIn.firstElementChild)
      const bounds = text.getBoundingClientRect()
      figureX = bounds.left - header.left + bounds.width / 2
      figureHeight = Math.min(20, room - 1)
      figure.style.left = figureX + 'px'
      figure.style.height = figureHeight + 'px'
    }

    function locateLogo() {
      const logo = logos.find(img => img.offsetWidth)
      if (!logo) {
        destination = null
        return
      }
      const box = logo.getBoundingClientRect()
      const header = node.getBoundingClientRect()
      destination = {
        // The lettering occupies the right-hand portion of the logo.
        textCenter:box.left - header.left + box.width * .69,
        spacing:box.width * .18,
        size:sleigh.current.offsetWidth
      }
    }

    function resize() {
      width = node.clientWidth
      height = node.clientHeight
      positionSnowman()
      locateLogo()
      const ratio = Math.min(devicePixelRatio, 1.5)
      stripWidth = strip.clientWidth
      strip.width = stripWidth * ratio
      strip.height = 36 * ratio
      glow.setTransform(ratio, 0, 0, ratio, 0, 0)
      drawLights(time)
      node.width = width * ratio
      node.height = height * ratio
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      ctx.lineCap = 'round'
      ctx.lineWidth = .17
      ctx.strokeStyle = '#fff'
      ice = ctx.createLinearGradient(0, height - 7, 0, height)
      ice.addColorStop(0, '#ffffff')
      ice.addColorStop(1, '#c5e5ff')
      bank = new Float32Array(Math.ceil(width / step) + 1)
      deposits = new Float32Array(bank.length)
      flakes = Array.from({length:Math.ceil(width / 13) + 7}, (_, i) => ({
        local:i < 7,
        x:i < 7 ? (Math.random() - .5) * 10 : Math.random() * width, y:Math.random() * height,
        speed:11 + Math.random() * 14, phase:Math.random() * 6.28,
        radius:i < 7 ? 1.2 : i % 8 === 0 ? 4 + Math.random() * 2 : .6 + Math.random() * 1.1
      }))
    }

    // Spread each landing across nearby points to build soft, uneven drifts.
    function settle(index, amount) {
      for (let j = -10; j <= 10; j++) {
        const k = index + j
        if (k >= 0 && k < bank.length)
          deposits[k] += amount * Math.exp(-j*j / 17) * (1 - deposits[k] / 9)
      }
    }

    function flightPoint(t) {
      const {size,textCenter,spacing} = destination
      const cruise = size * .14 + 3
      const last = presents[presents.length - 1].at
      const exit = Math.max(0, (t - last) / (1 - last))
      // Clear the higher edge of the mobile search field before fading away.
      const retreat = smoothStep(exit / (width < 768 ? .56 : .85))
      // Match the speed at both ends of the constant-speed drop sequence.
      const first = presents[0].at
      const interval = presents[1].at - first
      const firstX = textCenter - spacing + size * .27
      const speed = spacing / interval
      const u = Math.min(1,t / first)
      const climb = smoothStep(u)
      const x = t < first
        ? -size / 2 + (firstX + size / 2) * climb - speed * first * u * u * (1 - u)
        : firstX + speed * (t - first) - speed * (1 - last) * exit ** 2 / 2
      return {
        x,
        y:cruise + (height - 2 * cruise) * (1 - climb) + 1.6 * Math.sin(5 * Math.PI * (t-first)) * (1 - retreat) - 7 * retreat,
        angle:-14 * Math.sin(Math.PI * u) ** 2 - 8 * Math.sin(Math.PI * exit),
        scale:.82 + .18 * climb - .62 * retreat,
        opacity:.74 * smoothStep(t / .21) * (1 - smoothStep((exit - .08) / .92))
      }
    }

    function twinkle(x,y,radius,alpha) {
      ctx.save()
      ctx.translate(x,y)
      ctx.scale(radius,radius)
      ctx.globalAlpha = alpha
      ctx.fillStyle = '#ffdf82'
      ctx.fill(sparkle)
      ctx.restore()
    }

    function fly(dt, coverage) {
      if (greeting?.open || !destination) return
      flightTime = (flightTime + dt) % 15
      const t = flightTime / flightDuration
      if (flightTime > 10) return
      if (t < 1) {
        const {x,y,scale,opacity,angle} = flightPoint(t)
        sleigh.current.style.opacity = opacity
        sleigh.current.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%) rotate(${angle}deg) scale(${scale})`
        // Follow the actual flight path so the trail curves through the climb.
        for (let j=1; j<=12; j++) {
          const past = flightPoint(Math.max(0,t - j * .014))
          const phase = j * 2.4 + flightTime * 5
          twinkle(past.x - destination.size * past.scale * .42, past.y + 5 + 3 * Math.sin(phase),
            2 + Math.cos(phase), (1 - j / 13) * opacity)
        }
      } else {
        sleigh.current.style.opacity = 0
      }
      // The sleigh and snow have different periods. Never revive a melted gift.
      const remaining = 1 - smoothStep((flightTime - 7.2) / 2)
      presents.forEach(({at}, i) => {
        const age = flightTime - at * flightDuration
        if (age < 0) return
        const drop = flightPoint(at)
        const fall = Math.min(1, age / fallDuration)
        const target = destination.textCenter + (i - 1) * destination.spacing
        const x = target - destination.size * .09 * (1 - fall) ** 3
        const landing = height - 6 - Math.min(3, bank[Math.round(target / step)] * coverage)
        const bounce = Math.min(1, Math.max(0, (age - fallDuration) / .34))
        const y = drop.y + 4 + (landing - drop.y - 4) * fall ** 2 - 3 * Math.sin(Math.PI * bounce) ** 2
        const tilt = (i === 1 ? -1 : 1) * 28 * (1 - fall) * Math.cos(fall * Math.PI)
        const burst = (age - fallDuration) / .48
        if (burst > 0 && burst < 1) {
          for (let j=-2; j<=2; j++) {
            const radius = 5 + 9 * burst
            twinkle(x + radius * Math.sin(j * .72), y - radius * Math.cos(j * .72),
              3.5 * (1 - burst), Math.sin(Math.PI * burst))
          }
        }
        const gift = gifts.current[i]
        const lift = smoothStep((age - 1.35) / .54)
        const reveal = smoothStep((age - 1.57) / .72)
        const rise = Math.sin(reveal * Math.PI)
        const {lid,wrap,item} = gift
        lid.setAttribute('transform', `translate(${-7*lift} ${-15*lift}) rotate(${-34*lift} 10 6)`)
        lid.style.opacity = 1 - lift ** 2
        wrap.setAttribute('transform', `translate(0 ${12*reveal})`)
        wrap.style.opacity = 1 - reveal
        item.style.opacity = Math.min(1, reveal * 3)
        const itemScale = (i === 2 ? .8 : 1) * (.25 + .75 * reveal + .2 * rise)
        item.setAttribute('transform', `translate(10 ${20-4*rise}) scale(${itemScale}) translate(-10 -20)`)
        gift.root.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%) rotate(${tilt}deg) scale(${.55 + .45 * fall})`
        gift.root.style.opacity = smoothStep(age / .24) * remaining
      })
    }

    function draw(now) {
      frame = requestAnimationFrame(draw)
      // Carry fractional frames forward on displays that don't divide evenly by 24.
      const ticks = Math.floor((now - previous) / frameMs)
      if (ticks < 1) return
      previous += ticks * frameMs
      const dt = Math.min(ticks, 6) * frameMs / 1000
      time += dt
      drawLights(time)
      ctx.clearRect(0, 0, width, height)
      const cycle = time % 12
      const coverage = 1 - smoothStep((cycle - 8) / 4)
      if (cycle < dt) {
        bank.fill(0)
        deposits.fill(0)
      }
      // Ease the surface up to each new deposit over several frames.
      const settleRate = 1 - Math.exp(-10 * dt)
      for (let i = 0; i < bank.length; i++)
        bank[i] += (deposits[i] - bank[i]) * settleRate
      fly(dt, coverage)
      const built = smoothStep((cycle - .4) / 4)
      if (!figure.hidden) {
        // Keep the completed silhouette intact while the snow melts.
        figure.style.opacity = Math.min(1, built * 6) * coverage
        figure.style.transform = 'translateX(-50%)'
        const cap = 35 * (1 - built)
        figure.style.clipPath = `inset(${100 - built * 100}% 0 0 round ${cap}% ${cap}% 0 0)`
      }
      ctx.fillStyle = '#fff'
      for (const f of flakes) {
        if (f.local && figure.hidden) continue
        f.y += f.speed * dt
        const angle = time * 1.3 + f.phase
        const x = f.local ? figureX + f.x + 2 * Math.sin(angle) : f.x + 6 * Math.sin(angle) + 3 * Math.sin(time * .7)
        const index = Math.max(0, Math.min(bank.length-1, Math.round(x / step)))
        const surface = f.local ? built * figureHeight : coverage * bank[index]
        const distance = height - surface - f.y
        if (distance <= 0) {
          if (!f.local) settle(index, f.radius > 3 ? 2 : 1)
          f.y = -6
          f.x = f.local ? (Math.random() - .5) * 10 : Math.random() * width
          continue
        }
        ctx.globalAlpha = (f.local ? (1 - built) * coverage : .55 + .22 * Math.sin(angle)) * Math.min(1, (f.y + 6) / 15)
        if (f.radius > 3) {
          ctx.save()
          ctx.translate(x, f.y)
          ctx.rotate(angle * .45)
          const radius = f.radius * (.3 + .7 * smoothStep(distance / 6))
          ctx.scale(radius, radius)
          ctx.stroke(crystal)
          ctx.restore()
        } else {
          ctx.beginPath()
          ctx.arc(x, f.y, f.radius, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      ctx.globalAlpha = .91 * coverage
      ctx.fillStyle = ice
      ctx.beginPath()
      ctx.moveTo(0, height)
      for (let i = 0; i < bank.length; i++)
        ctx.lineTo(i * step, height - bank[i] * coverage)
      ctx.lineTo(width, height)
      ctx.fill()
    }

    function sync() {
      cancelAnimationFrame(frame)
      if (reduced.matches || document.hidden) return
      previous = performance.now()
      frame = requestAnimationFrame(draw)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(node)
    observer.observe(strip)
    const placement = new ResizeObserver(positionSnowman)
    if (signIn) placement.observe(signIn)
    const logoObserver = new ResizeObserver(locateLogo)
    logos.forEach(logo => logoObserver.observe(logo))
    resize()
    sync()
    reduced.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    return () => {
      observer.disconnect()
      placement.disconnect()
      logoObserver.disconnect()
      cancelAnimationFrame(frame)
      reduced.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])
  return <>
    <canvas ref={lights} className="nav-lights" aria-hidden="true"/>
    <div className="nav-flight" aria-hidden="true">
      <img ref={sleigh} src={sleighArt} alt=""/>
      {presents.map(({box,ribbon,item},i) =>
        <svg key={item} ref={root => {gifts.current[i] = root && {
          root, item:root.querySelector('.miniature'), wrap:root.querySelector('.wrap'), lid:root.querySelector('.lid')
        }}} className="nav-present" viewBox="0 0 20 20">
          <g className="miniature"><Miniature item={item}/></g>
          <g className="wrap">
            <rect x="2" y="7" width="16" height="13" rx="2" fill={box}/>
            <path d="M2 10h16" stroke="#0003" strokeWidth="2"/>
            <path d="M8 8h4v12H8z" fill={ribbon}/>
          </g>
          <g className="lid">
            <rect y="6" width="20" height="4" rx="1" fill={box}/>
            <path d="M8 6h4v4H8z" fill={ribbon}/>
            <path d="M10 6C-2 6 5-5 10 6C15-5 22 6 10 6Z" fill="none" stroke={ribbon} strokeWidth="2"/>
          </g>
        </svg>)}
    </div>
    <img ref={snowman} className="nav-snowman" src={snowmanArt} alt=""/>
    <canvas ref={canvas} className="nav-snow" aria-hidden="true"/>
  </>
}
