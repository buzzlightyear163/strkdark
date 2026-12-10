import { useEffect } from 'react'
import type { ReactNode } from 'react'
import type { FlowProgress, FlowStep } from '../lib/types'
import { ExampleNote } from './bits'

export function FlowModal({
  title,
  steps,
  progress,
  error,
  result,
  onClose,
}: {
  title: string
  steps: FlowStep[]
  progress: FlowProgress
  error?: string
  result?: ReactNode
  onClose: () => void
}) {
  const finished = progress.state === 'done' || !!error
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && finished && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [finished, onClose])

  return (
    <div className="scrim" role="dialog" aria-modal="true" aria-label={title} onClick={() => finished && onClose()}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2 className="h3">{title}</h2>
          <ExampleNote text="Preview: nothing is sent until STRKDARK launches." style={{ display: 'block', marginTop: 6 }} />
        </div>
        <div className="modal-body">
          <ol className="flow">
            {steps.map((s, i) => {
              const st =
                progress.state === 'done' || i < progress.step ? 'done' : i === progress.step ? (error ? 'error' : 'active') : 'waiting'
              return (
                <li key={s.key} className={st}>
                  <span className="dot" aria-hidden="true">
                    {st === 'done' ? '✓' : i + 1}
                  </span>
                  <div>
                    <b>{s.label}</b>
                    <span>{s.detail}</span>
                  </div>
                </li>
              )
            })}
          </ol>
          {error && (
            <div className="result bad">
              {error}
            </div>
          )}
          {progress.state === 'done' && result && <div className="result">{result}</div>}
          {finished && (
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
              <button className="btn btn-black btn-sm" onClick={onClose} autoFocus>
                Close
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
