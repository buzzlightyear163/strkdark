import { useId } from 'react'
import type { ReactNode } from 'react'
import { api } from '../lib/backend'
import type { Coin } from '../lib/types'

// Coin pictures drawn in code: glossy objects on bright backgrounds, so the
// example coins look like real pfps without hosting any images. An uploaded
// image always wins.

type Art =
  | 'felt'
  | 'pyramid'
  | 'stack'
  | 'prism'
  | 'eight'
  | 'crystal'
  | 'vault'
  | 'eclipse'
  | 'card'
  | 'brackets'
  | 'eye'
  | 'twin'
  | 'coin'
  | 'drop'
  | 'bars'
  | 'orb'

const BG: Record<Art, [string, string]> = {
  felt: ['#ff8a6b', '#b0417f'],
  pyramid: ['#ffb347', '#e0486c'],
  stack: ['#4be3b0', '#0f8a8f'],
  prism: ['#2b1f7a', '#0a0a3a'],
  eight: ['#3d6bff', '#1b22a8'],
  crystal: ['#8a5cff', '#3a1d8f'],
  vault: ['#2a2d4a', '#0b0c20'],
  eclipse: ['#1a1550', '#04041a'],
  card: ['#f3b4d6', '#b86bd6'],
  brackets: ['#ffd23f', '#ff8b2b'],
  eye: ['#1fc9c4', '#0b3a6e'],
  twin: ['#5aa8ff', '#2d3fd6'],
  coin: ['#3b2a8a', '#12103f'],
  drop: ['#7fe7ff', '#2a7bdc'],
  bars: ['#ff5fa8', '#9b2fd6'],
  orb: ['#b9b6d9', '#5a5788'],
}

const FALLBACK: Art[] = ['orb', 'crystal', 'drop', 'twin', 'prism', 'stack', 'eclipse', 'bars']

function Shell({ u, art, hue, children }: { u: string; art: Art; hue?: number; children: ReactNode }) {
  const [a, b] = hue != null ? [`hsl(${hue} 85% 62%)`, `hsl(${(hue + 50) % 360} 70% 34%)`] : BG[art]
  return (
    <>
      <defs>
        <linearGradient id={`${u}bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
        <radialGradient id={`${u}glow`} cx="0.5" cy="0.42" r="0.6">
          <stop offset="0" stopColor="#fff" stopOpacity="0.32" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <filter id={`${u}sh`} x="-30%" y="-30%" width="160%" height="170%">
          <feDropShadow dx="0" dy="5" stdDeviation="4.5" floodColor="#000" floodOpacity="0.38" />
        </filter>
        <linearGradient id={`${u}white`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#eceef9" />
          <stop offset="1" stopColor="#b9bcd8" />
        </linearGradient>
        <linearGradient id={`${u}chrome`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.42" stopColor="#c9ccdf" />
          <stop offset="0.5" stopColor="#7c80a3" />
          <stop offset="0.62" stopColor="#e9ebf7" />
          <stop offset="1" stopColor="#9a9ec0" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill={`url(#${u}bg)`} />
      <rect width="100" height="100" fill={`url(#${u}glow)`} />
      {children}
    </>
  )
}

function Sphere({ u, id, cx, cy, r, light, dark }: { u: string; id: string; cx: number; cy: number; r: number; light: string; dark: string }) {
  return (
    <>
      <defs>
        <radialGradient id={`${u}${id}`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor={light} />
          <stop offset="0.55" stopColor={dark} />
          <stop offset="1" stopColor="#000" stopOpacity="0.85" />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill={`url(#${u}${id})`} filter={`url(#${u}sh)`} />
      <ellipse cx={cx - r * 0.32} cy={cy - r * 0.4} rx={r * 0.32} ry={r * 0.18} fill="#fff" opacity="0.7" transform={`rotate(-28 ${cx - r * 0.32} ${cy - r * 0.4})`} />
    </>
  )
}

function draw(art: Art, u: string): ReactNode {
  switch (art) {
    case 'felt':
      return (
        <g filter={`url(#${u}sh)`}>
          <text x="50" y="72" textAnchor="middle" fontSize="64" fontWeight="900" style={{ fontStretch: '125%' }} fill={`url(#${u}white)`} stroke="#ffffff" strokeOpacity="0.6" strokeWidth="0.8">
            F
          </text>
        </g>
      )
    case 'pyramid':
      return (
        <>
          <circle cx="64" cy="34" r="14" fill="#fff6d6" opacity="0.85" />
          <g filter={`url(#${u}sh)`}>
            <path d="M50 18 L82 78 L50 70 Z" fill="#7a2a52" />
            <path d="M50 18 L18 78 L50 70 Z" fill="#ffd9b0" />
            <path d="M50 18 L50 70" stroke="#fff" strokeOpacity="0.6" strokeWidth="1" />
          </g>
        </>
      )
    case 'stack':
      return (
        <g filter={`url(#${u}sh)`}>
          {[62, 47, 32].map((y, i) => (
            <g key={y}>
              <rect x="22" y={y} width="56" height="14" rx="6" fill={i === 2 ? '#ffffff' : i === 1 ? '#d6fff1' : '#a9f0d8'} />
              <rect x="26" y={y + 2} width="48" height="3" rx="1.5" fill="#fff" opacity="0.8" />
            </g>
          ))}
        </g>
      )
    case 'prism':
      return (
        <>
          <path d="M14 58 L44 54" stroke="#fff" strokeWidth="2.4" opacity="0.9" />
          {['#ff6b6b', '#ffb84d', '#ffe66d', '#4be3b0', '#4d9bff', '#a36bff'].map((c, i) => (
            <path key={c} d={`M58 52 L92 ${40 + i * 5}`} stroke={c} strokeWidth="3" opacity="0.95" />
          ))}
          <g filter={`url(#${u}sh)`}>
            <path d="M50 20 L74 70 L26 70 Z" fill="#ffffff" fillOpacity="0.22" stroke="#fff" strokeWidth="1.6" />
            <path d="M50 20 L50 70 L26 70 Z" fill="#ffffff" fillOpacity="0.18" />
          </g>
        </>
      )
    case 'eight':
      return (
        <g filter={`url(#${u}sh)`}>
          <text x="50" y="76" textAnchor="middle" fontSize="72" fontWeight="900" style={{ fontStretch: '110%' }} fill={`url(#${u}chrome)`} stroke="#fff" strokeOpacity="0.5" strokeWidth="0.8">
            8
          </text>
        </g>
      )
    case 'crystal':
      return (
        <g filter={`url(#${u}sh)`}>
          <path d="M50 14 L74 40 L50 86 L26 40 Z" fill="#9ff3ff" />
          <path d="M50 14 L74 40 L50 46 Z" fill="#ffffff" />
          <path d="M50 14 L26 40 L50 46 Z" fill="#d4f9ff" />
          <path d="M26 40 L50 46 L50 86 Z" fill="#5cc8e6" />
          <path d="M74 40 L50 46 L50 86 Z" fill="#2e8fbf" />
        </g>
      )
    case 'vault':
      return (
        <g filter={`url(#${u}sh)`}>
          <circle cx="50" cy="50" r="30" fill={`url(#${u}chrome)`} />
          <circle cx="50" cy="50" r="22" fill="#20233c" />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2
            return <line key={i} x1={50 + Math.cos(a) * 24} y1={50 + Math.sin(a) * 24} x2={50 + Math.cos(a) * 28} y2={50 + Math.sin(a) * 28} stroke="#20233c" strokeWidth="1.6" />
          })}
          <circle cx="50" cy="50" r="9" fill="#ec796b" />
          {[0, 120, 240].map((deg) => (
            <rect key={deg} x="48.5" y="30" width="3" height="20" rx="1.5" fill="#f6a48f" transform={`rotate(${deg} 50 50)`} />
          ))}
        </g>
      )
    case 'eclipse':
      return (
        <>
          <defs>
            <radialGradient id={`${u}corona`} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0.55" stopColor="#ffb38f" stopOpacity="0.95" />
              <stop offset="0.75" stopColor="#ec796b" stopOpacity="0.45" />
              <stop offset="1" stopColor="#ec796b" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="50" cy="50" r="40" fill={`url(#${u}corona)`} />
          <circle cx="50" cy="50" r="23" fill="#06061c" />
          <circle cx="44" cy="44" r="23" fill="#0d0d33" opacity="0.6" />
        </>
      )
    case 'card':
      return (
        <g filter={`url(#${u}sh)`} transform="rotate(-12 50 50)">
          <rect x="16" y="28" width="68" height="44" rx="7" fill="#0b0b1f" />
          <rect x="16" y="28" width="68" height="14" rx="7" fill="#fff" opacity="0.08" />
          <rect x="24" y="36" width="12" height="9" rx="2" fill="#f6c86b" />
          <rect x="24" y="54" width="44" height="8" rx="1.5" fill="#ec796b" />
        </g>
      )
    case 'brackets':
      return (
        <g filter={`url(#${u}sh)`}>
          <text x="50" y="70" textAnchor="middle" fontSize="58" fontWeight="800" fill={`url(#${u}white)`} stroke="#fff" strokeOpacity="0.5" strokeWidth="0.6">
            {'{ }'}
          </text>
        </g>
      )
    case 'eye':
      return (
        <>
          <defs>
            <radialGradient id={`${u}iris`} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="#0a0a2e" />
              <stop offset="0.35" stopColor="#0a0a2e" />
              <stop offset="0.4" stopColor="#7ff7ff" />
              <stop offset="1" stopColor="#1b7fb5" />
            </radialGradient>
          </defs>
          <g filter={`url(#${u}sh)`}>
            <path d="M12 50 Q50 18 88 50 Q50 82 12 50 Z" fill="#ffffff" />
            <circle cx="50" cy="50" r="17" fill={`url(#${u}iris)`} />
            <circle cx="56" cy="44" r="4" fill="#fff" />
          </g>
        </>
      )
    case 'twin':
      return (
        <>
          <Sphere u={u} id="s1" cx={38} cy={54} r={20} light="#ffe1d6" dark="#ec796b" />
          <Sphere u={u} id="s2" cx={62} cy={46} r={20} light="#ffffff" dark="#9fb1ff" />
        </>
      )
    case 'coin':
      return (
        <>
          <defs>
            <linearGradient id={`${u}gold`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#fff1b8" />
              <stop offset="0.5" stopColor="#f2b84b" />
              <stop offset="1" stopColor="#a8661a" />
            </linearGradient>
          </defs>
          <g filter={`url(#${u}sh)`}>
            <ellipse cx="50" cy="54" rx="30" ry="30" fill="#a8661a" />
            <circle cx="50" cy="50" r="30" fill={`url(#${u}gold)`} />
            <circle cx="50" cy="50" r="23" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.5" />
            <path d="M50 34 L54 46 L66 50 L54 54 L50 66 L46 54 L34 50 L46 46 Z" fill="#fff8de" />
          </g>
        </>
      )
    case 'drop':
      return (
        <>
          <defs>
            <radialGradient id={`${u}water`} cx="0.38" cy="0.4" r="0.75">
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.4" stopColor="#9ff0ff" />
              <stop offset="1" stopColor="#1f63c4" />
            </radialGradient>
          </defs>
          <g filter={`url(#${u}sh)`}>
            <path d="M50 14 C50 14 76 44 76 60 A26 26 0 0 1 24 60 C24 44 50 14 50 14 Z" fill={`url(#${u}water)`} />
            <ellipse cx="40" cy="54" rx="5" ry="9" fill="#fff" opacity="0.75" transform="rotate(20 40 54)" />
          </g>
        </>
      )
    case 'bars':
      return (
        <g filter={`url(#${u}sh)`}>
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x={20 + i * 16} y={66 - i * 12} width="12" height={18 + i * 12} rx="3" fill={`url(#${u}white)`} />
              <rect x={22 + i * 16} y={68 - i * 12} width="3" height={12 + i * 12} rx="1.5" fill="#fff" />
            </g>
          ))}
        </g>
      )
    case 'orb':
    default:
      return (
        <>
          <ellipse cx="54" cy="82" rx="24" ry="5" fill="#000" opacity="0.28" />
          <Sphere u={u} id="o" cx={50} cy={48} r={27} light="#ffffff" dark="#3b3970" />
        </>
      )
  }
}

export function CoinAvatar({ coin, size = 40 }: { coin: Pick<Coin, 'id' | 'hue' | 'seed' | 'ticker'> & { art?: string }; size?: number }) {
  const raw = useId()
  const u = 'a' + raw.replace(/[^a-zA-Z0-9]/g, '')
  const img = api.image(coin.id)
  const radius = size >= 64 ? 14 : size >= 32 ? 9 : 6
  if (img) {
    return <img src={img} width={size} height={size} alt="" style={{ borderRadius: radius, objectFit: 'cover', flex: 'none', background: '#15155a' }} />
  }
  const known = coin.art && coin.art in BG
  const art: Art = known ? (coin.art as Art) : FALLBACK[Math.abs(coin.seed) % FALLBACK.length]
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ borderRadius: radius, flex: 'none', display: 'block' }} aria-hidden="true">
      <Shell u={u} art={art} hue={known ? undefined : coin.hue}>
        {draw(art, u)}
      </Shell>
    </svg>
  )
}
