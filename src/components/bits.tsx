import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { short } from '../lib/format'
import { SITE } from '../config'

/* toast */
const ToastCtx = createContext<(msg: string) => void>(() => {})

export function ToastProvider({ children }: { children: ReactNode }) {
  const [msg, setMsg] = useState<string>()
  const show = useCallback((m: string) => setMsg(m), [])
  useEffect(() => {
    if (!msg) return
    const t = setTimeout(() => setMsg(undefined), 2200)
    return () => clearTimeout(t)
  }, [msg])
  return (
    <ToastCtx.Provider value={show}>
      {children}
      {msg && (
        <div className="toast" role="status">
          {msg}
        </div>
      )}
    </ToastCtx.Provider>
  )
}

export const useToast = () => useContext(ToastCtx)

/* redaction bar: the visual for anything private */
export function Redacted({ w = 92, h, ink = false, label = 'private' }: { w?: number; h?: number; ink?: boolean; label?: string }) {
  return (
    <span className={'redact' + (ink ? ' ink' : '')} style={{ width: w, height: h }} aria-label={label} role="img" />
  )
}

export function CurveBar({ pct, graduated }: { pct: number; graduated?: boolean }) {
  return (
    <div className={'curvebar' + (graduated ? ' grad' : '')} role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
      <i style={{ width: Math.max(2, Math.min(100, pct)) + '%' }} />
    </div>
  )
}

export function meterLabel(score: number) {
  return score < 25 ? 'clean' : score < 55 ? 'watch' : 'heavy'
}

export function MeterDot({ score }: { score: number }) {
  const l = meterLabel(score)
  const text = l === 'clean' ? 'Clean' : l === 'watch' ? 'Watch' : 'Heavy'
  return (
    <span className={'meter-dot m-' + l} title={`Bundle meter ${score}/100`}>
      {text} <span className="num muted">{score}</span>
    </span>
  )
}

export function CopyAddr({ value, label, a = 6, b = 4 }: { value: string; label?: string; a?: number; b?: number }) {
  const toast = useToast()
  return (
    <button
      className="copy"
      onClick={() => {
        navigator.clipboard?.writeText(value)
        toast(`${label ?? 'Address'} copied`)
      }}
      title={value}
    >
      {label ? label + ' ' : ''}
      {short(value, a, b)}
    </button>
  )
}

// Shown next to coin lists while the site runs on example data.
export function ExampleNote({ text = 'Example coins, shown until launch.', style }: { text?: string; style?: CSSProperties }) {
  if (!SITE.demoMode) return null
  return (
    <span className="example-note" style={style}>
      {text}
    </span>
  )
}
