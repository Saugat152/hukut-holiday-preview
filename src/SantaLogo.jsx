import React, {useId} from 'react'
import './SantaLogo.css'

export default function SantaLogo({logo}) {
  const id = useId()
  const paint = name => 'url(#' + id + name + ')'
  const snow = paint('snow')
  return <span className="santa-logo" style={{'--wordmark':`url("${logo.src}")`}}>
    <img {...logo}/>
    <svg aria-hidden="true" viewBox="0 0 120 120">
      <defs>
        <linearGradient id={id+'cap'} x2=".3" y2="1">
          <stop stopColor="#ff9951"/><stop offset=".33" stopColor="#ff3032"/>
          <stop offset=".75" stopColor="#db0531"/><stop offset="1" stopColor="#830835"/>
        </linearGradient>
        <linearGradient id={id+'snow'} x2=".2" y2="1">
          <stop stopColor="#fff6db"/><stop offset=".46" stopColor="white"/>
          <stop offset="1" stopColor="#b2d5ff"/>
        </linearGradient>
        <radialGradient id={id+'face'} cx=".53" cy=".35" r=".65">
          <stop stopColor="#ffe9b2"/><stop offset=".65" stopColor="#ffb16d"/>
          <stop offset="1" stopColor="#e64c38"/>
        </radialGradient>
        <radialGradient id={id+'nose'} cx=".4" cy=".22" r=".8">
          <stop stopColor="#ffbd7e"/><stop offset=".6" stopColor="#ff6749"/>
          <stop offset="1" stopColor="#ca3033"/>
        </radialGradient>
      </defs>
      <g className="santa-head" strokeLinejoin="round" strokeLinecap="round">
        <g className="santa-hat">
          <path fill={paint('cap')} d="M12 62C18 48 14 27 32 19L53 6Q73 -4 91 21L31 55Q26 46 37 30Q25 40 21 63Z"/>
          <path fill="#a20b32" d="M17 61Q24 29 56 15Q31 31 35 49Z"/>
          <path fill="#ffb25d" d="M23 36Q24 26 37 19L54 9Q64 4 71 9C57 6 38 27 23 36"/>
          <g className="santa-pom">
            <path fill={snow} d="M4 61Q2 55 10 55Q14 49 20 54Q28 54 27 61Q33 68 26 72Q26 80 17 78Q12 82 7 76Q0 75 3 69Q-1 65 4 61"/>
            <circle cx="13" cy="63" r="8" fill="white"/>
          </g>
        </g>
        <path fill={paint('cap')} d="M17 89Q28 75 57 73Q101 69 116 89Q104 115 69 117Q35 116 17 89"/>
        <path fill={snow} d="M39 38Q25 47 32 59Q23 63 31 73Q21 79 27 94L30 88Q31 104 49 109L45 102Q55 114 79 118L75 113Q99 113 108 92L108 98Q120 82 105 71Q112 65 98 55Q103 40 89 32Z"/>
        <path fill="white" d="M35 70Q27 78 36 90L37 84Q39 100 57 105Q51 99 52 90Q58 107 77 111Q70 105 70 96Q77 108 89 106Q97 100 98 88L101 96Q111 83 102 72L82 58Z"/>
        <g className="santa-face">
          <path fill={paint('face')} d="M37 49Q40 21 72 23Q98 22 99 49Q107 64 91 70H48Q29 65 37 49"/>
          <path fill={snow} d="M31 51C25 47 27 40 31 37Q29 33 36 29Q35 25 45 22Q47 17 56 17Q60 13 68 15Q74 11 82 15Q91 13 95 18Q103 18 103 25Q110 31 102 44Q99 33 90 33L93 36Q84 31 74 33L77 30Q63 30 54 36L56 32Q41 38 35 54Z"/>
          <path fill="white" d="M31 44Q40 17 80 17Q99 17 102 31Q93 24 85 27L89 24Q58 20 31 44"/>
          <g className="santa-cheeks" fill="#fa5146">
            <ellipse cx="44" cy="58" rx="9" ry="7"/><ellipse cx="94" cy="58" rx="9" ry="7"/>
          </g>
          <path d="M46 44Q52 36 60 40M78 39Q85 34 91 42" stroke="#c3673f" strokeWidth="7" fill="none"/>
          <path d="M46 43Q52 35 60 39M78 38Q85 33 91 41" stroke="white" strokeWidth="5" fill="none"/>
          <g className="santa-eyes" fill="#311826">
            <ellipse cx="55" cy="49" rx="4.4" ry="5.9"/><ellipse cx="83" cy="49" rx="4.4" ry="5.9"/>
            <circle cx="56" cy="47" r="1.6" fill="white"/><circle cx="84" cy="47" r="1.6" fill="white"/>
          </g>
          <path className="santa-lids" d="M49 50Q54 43 60 50M78 50Q83 43 89 50" fill="none" stroke="#401b29" strokeWidth="3.8"/>
          <path d="M60 75Q69 81 78 75" fill="none" stroke="#803139" strokeWidth="3"/>
          <g className="santa-mouth">
            <path fill="#50132b" d="M53 69Q69 74 85 69Q84 91 69 91Q55 91 53 69"/>
            <path fill="#ff595e" d="M59 86Q69 77 79 86Q70 95 59 86"/>
            <path fill="white" d="M59 70H79Q69 80 59 70"/>
          </g>
          <g className="santa-stache">
            <path fill="#809ac6" d="M69 65Q49 52 32 63Q30 86 55 79Q65 77 69 71Q77 81 93 79Q109 77 106 60Z"/>
            <path fill={snow} d="M69 64C56 51 42 76 32 59C29 82 56 80 69 69C83 81 110 80 106 58C96 75 82 51 69 64"/>
            <path fill="white" d="M69 63C55 52 42 75 32 59Q40 82 69 66Q99 81 106 58C94 75 82 52 69 63"/>
          </g>
          <g fill="#fff" fillOpacity=".42" stroke="#803e22" strokeWidth="2.8">
            <path d="M36 52L43 55M95 55L101 51"/>
            <ellipse cx="54" cy="56" rx="12" ry="6.5"/>
            <ellipse cx="84" cy="56" rx="12" ry="6.5"/>
          </g>
          <path d="M43 54Q53 47 64 54M74 54Q84 47 95 54" stroke="#ffdc70" strokeWidth="2" fill="none"/>
          <ellipse cx="69" cy="59" rx="10" ry="7.6" fill={paint('nose')}/>
          <ellipse cx="66" cy="56" rx="3" ry="1.6" fill="#ffe1ad"/>
        </g>
        <path className="santa-glint" fill="#ffed93" d="M93 46Q94 53 101 54Q94 55 93 62Q92 55 85 54Q92 53 93 46"/>
      </g>
    </svg>
  </span>
}
