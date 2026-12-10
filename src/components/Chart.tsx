import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import { price as fmtPrice } from '../lib/format'
import type { PricePoint } from '../lib/types'

const RANGES = [
  { key: '1h', ms: 3_600_000 },
  { key: '6h', ms: 6 * 3_600_000 },
  { key: '24h', ms: 24 * 3_600_000 },
  { key: 'All', ms: Infinity },
] as const

export function Chart({ points, height = 300 }: { points: PricePoint[]; height?: number }) {
  const box = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(0)
  const [range, setRange] = useState<(typeof RANGES)[number]['key']>('All')
  const [hover, setHover] = useState<number | null>(null)

  useLayoutEffect(() => {
    if (box.current) setW(box.current.clientWidth - 16)
  }, [])

  useEffect(() => {
    if (!box.current) return
    const ro = new ResizeObserver(([e]) => setW(Math.max(240, e.contentRect.width)))
    ro.observe(box.current)
    return () => ro.disconnect()
  }, [])

  const data = useMemo(() => {
    const ms = RANGES.find((r) => r.key === range)!.ms
    const from = Date.now() - ms
    const list = points.filter((p) => p.t >= from)
    return list.length >= 2 ? list : points.slice(-2)
  }, [points, range])

  const pad = { l: 8, r: 76, t: 16, b: 26 }
  const H = height
  const innerW = w - pad.l - pad.r
  const innerH = H - pad.t - pad.b
  const t0 = data[0]?.t ?? 0
  const t1 = data[data.length - 1]?.t ?? 1
  let pMin = Math.min(...data.map((d) => d.p))
  let pMax = Math.max(...data.map((d) => d.p))
  if (pMin === pMax) {
    pMin *= 0.95
    pMax *= 1.05
  }
  const span = pMax - pMin
  pMin = Math.max(0, pMin - span * 0.08)
  pMax += span * 0.08
  const x = (t: number) => pad.l + ((t - t0) / Math.max(1, t1 - t0)) * innerW
  const y = (p: number) => pad.t + (1 - (p - pMin) / (pMax - pMin)) * innerH

  const line = data.map((d, i) => `${i ? 'L' : 'M'}${x(d.t).toFixed(1)},${y(d.p).toFixed(1)}`).join('')
  const area = data.length ? `${line}L${x(t1).toFixed(1)},${pad.t + innerH}L${x(t0).toFixed(1)},${pad.t + innerH}Z` : ''
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => pMin + (pMax - pMin) * (1 - f))
  const last = data[data.length - 1]
  const hv = hover != null ? data[hover] : null

  const onMove = (e: MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const mx = e.clientX - rect.left
    const t = t0 + ((mx - pad.l) / innerW) * (t1 - t0)
    let best = 0
    for (let i = 1; i < data.length; i++) if (Math.abs(data[i].t - t) < Math.abs(data[best].t - t)) best = i
    setHover(best)
  }

  const timeLabel = (t: number) => {
    const d = new Date(t)
    return t1 - t0 > 36 * 3_600_000
      ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      : d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
  }

  return (
    <div>
      <div className="panel-head">
        <h2 className="h3">Price</h2>
        <div className="chart-ranges" role="tablist">
          {RANGES.map((r) => (
            <button key={r.key} className={range === r.key ? 'on' : ''} onClick={() => setRange(r.key)} role="tab" aria-selected={range === r.key}>
              {r.key}
            </button>
          ))}
        </div>
      </div>
      <div className="chart-wrap" ref={box}>
        <svg width={Math.max(240, w)} height={H} style={{ display: 'block', maxWidth: '100%' }} onMouseMove={onMove} onMouseLeave={() => setHover(null)} role="img" aria-label="Price chart">
          <defs>
            <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#ec796b" stopOpacity="0.28" />
              <stop offset="1" stopColor="#ec796b" stopOpacity="0" />
            </linearGradient>
          </defs>
          {ticks.map((p, i) => (
            <g key={i}>
              <line x1={pad.l} x2={pad.l + innerW} y1={y(p)} y2={y(p)} stroke="rgba(255,255,255,0.07)" />
              <text x={pad.l + innerW + 8} y={y(p) + 4} fontSize="11.5" fill="#9092bd" style={{ fontVariantNumeric: 'tabular-nums' }}>
                {fmtPrice(p)}
              </text>
            </g>
          ))}
          {[0, 0.5, 1].map((f) => {
            const t = t0 + (t1 - t0) * f
            return (
              <text key={f} x={x(t)} y={H - 6} fontSize="11.5" fill="#9092bd" textAnchor={f === 0 ? 'start' : f === 1 ? 'end' : 'middle'}>
                {timeLabel(t)}
              </text>
            )
          })}
          <path d={area} fill="url(#fill)" />
          <path d={line} fill="none" stroke="#f6a48f" strokeWidth="2" strokeLinejoin="round" />
          {last && <circle cx={x(last.t)} cy={y(last.p)} r="4" fill="#f6a48f" stroke="#07072e" strokeWidth="2" />}
          {hv && (
            <g>
              <line x1={x(hv.t)} x2={x(hv.t)} y1={pad.t} y2={pad.t + innerH} stroke="#ffffff" strokeDasharray="3 3" opacity="0.45" />
              <circle cx={x(hv.t)} cy={y(hv.p)} r="4" fill="#ffffff" />
              <rect x={Math.min(x(hv.t) + 8, pad.l + innerW - 150)} y={pad.t} width="142" height="40" rx="6" fill="#000000" stroke="rgba(255,255,255,0.18)" />
              <text x={Math.min(x(hv.t) + 18, pad.l + innerW - 140)} y={pad.t + 17} fontSize="12" fill="#fff" fontWeight="700">
                {fmtPrice(hv.p)}
              </text>
              <text x={Math.min(x(hv.t) + 18, pad.l + innerW - 140)} y={pad.t + 32} fontSize="11" fill="#9092bd">
                {new Date(hv.t).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })}
              </text>
            </g>
          )}
        </svg>
      </div>
    </div>
  )
}
