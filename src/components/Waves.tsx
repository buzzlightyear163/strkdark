// Silk dunes in Starknet's palette, drawn in code. Each dune is a soft
// gradient band plus a stack of fine ridge lines that give the satin look.

function dune(w: number, y: number, amp: number, phase: number, tilt: number) {
  const pts: Array<[number, number]> = []
  const n = 6
  for (let i = 0; i <= n; i++) {
    const x = (w / n) * i
    const yy = y + Math.sin(i * 1.15 + phase) * amp + (i / n) * tilt
    pts.push([x, yy])
  }
  let d = `M${pts[0][0] - 40},${pts[0][1]}`
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]
    const [x1, y1] = pts[i]
    const cx = (x0 + x1) / 2
    d += ` C${cx},${y0} ${cx},${y1} ${x1 + (i === pts.length - 1 ? 40 : 0)},${y1}`
  }
  return d
}

export function Waves({ variant = 'hero' }: { variant?: 'hero' | 'band' }) {
  const W = 1440
  const H = variant === 'hero' ? 820 : 520
  const k = variant === 'hero' ? 1 : 0.7
  const back = dune(W, 260 * k, 90 * k, 0.4, -120 * k)
  const mid = dune(W, 430 * k, 70 * k, 2.1, -60 * k)
  const front = dune(W, 640 * k, 60 * k, 4.0, -90 * k)
  const ridges = Array.from({ length: 26 }, (_, i) => dune(W, 430 * k + i * 5.5, (70 - i * 1.2) * k, 2.1 + i * 0.012, -60 * k))
  const ridgesBack = Array.from({ length: 18 }, (_, i) => dune(W, 262 * k + i * 6, (90 - i * 1.6) * k, 0.4 + i * 0.01, -120 * k))

  return (
    <svg className="waves" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={`wv-sky-${variant}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#06062a" />
          <stop offset="1" stopColor="#0c0c4f" />
        </linearGradient>
        <linearGradient id={`wv-back-${variant}`} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0" stopColor="#3a2f86" />
          <stop offset="0.45" stopColor="#8a5a9e" />
          <stop offset="0.75" stopColor="#ec796b" />
          <stop offset="1" stopColor="#f6a48f" />
        </linearGradient>
        <linearGradient id={`wv-mid-${variant}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ec796b" />
          <stop offset="0.5" stopColor="#6e4fa8" />
          <stop offset="1" stopColor="#1c1c6e" />
        </linearGradient>
        <linearGradient id={`wv-shade-${variant}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#13135e" stopOpacity="0" />
          <stop offset="0.35" stopColor="#0c0c4f" stopOpacity="0.92" />
          <stop offset="1" stopColor="#06062a" />
        </linearGradient>
        <linearGradient id={`wv-left-${variant}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#06062a" stopOpacity="0.85" />
          <stop offset="0.55" stopColor="#06062a" stopOpacity="0.1" />
          <stop offset="1" stopColor="#06062a" stopOpacity="0" />
        </linearGradient>
        <filter id={`wv-soft-${variant}`} x="-10%" y="-30%" width="120%" height="160%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
      </defs>

      <rect width={W} height={H} fill={`url(#wv-sky-${variant})`} />

      {/* back dune: glowing crest */}
      <path d={`${back} L${W + 40},${H} L-40,${H} Z`} fill={`url(#wv-back-${variant})`} opacity="0.9" filter={`url(#wv-soft-${variant})`} />
      <path d={`${back} L${W + 40},${H} L-40,${H} Z`} fill={`url(#wv-shade-${variant})`} transform="translate(0 26)" />
      <path d={back} fill="none" stroke="#ffd2c2" strokeOpacity="0.75" strokeWidth="1.2" />
      {ridgesBack.map((d, i) => (
        <path key={'b' + i} d={d} fill="none" stroke="#f6a48f" strokeOpacity={0.32 * (1 - i / 18)} strokeWidth="1" />
      ))}

      {/* middle dune with satin ridges */}
      <path d={`${mid} L${W + 40},${H} L-40,${H} Z`} fill={`url(#wv-mid-${variant})`} opacity="0.75" filter={`url(#wv-soft-${variant})`} />
      <path d={`${mid} L${W + 40},${H} L-40,${H} Z`} fill={`url(#wv-shade-${variant})`} transform="translate(0 22)" />
      <path d={mid} fill="none" stroke="#f6a48f" strokeOpacity="0.7" strokeWidth="1.1" />
      {ridges.map((d, i) => (
        <path key={'m' + i} d={d} fill="none" stroke="#ec796b" strokeOpacity={0.4 * (1 - i / 26)} strokeWidth="1" />
      ))}

      {/* front dune, dark with a lit rim */}
      <path d={`${front} L${W + 40},${H} L-40,${H} Z`} fill="#07072e" />
      <path d={front} fill="none" stroke="#ec796b" strokeOpacity="0.55" strokeWidth="1.4" />

      <rect width={W} height={H} fill={`url(#wv-left-${variant})`} />
    </svg>
  )
}
