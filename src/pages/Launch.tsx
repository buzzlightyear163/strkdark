import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CURVE, FEES } from '../config'
import { LAUNCH_STEPS, api } from '../lib/backend'
import { tokensForUsd } from '../lib/curve'
import { num, usd } from '../lib/format'
import { useWallet } from '../lib/wallet'
import type { Coin, FlowProgress } from '../lib/types'
import { CoinAvatar } from '../components/CoinAvatar'
import { FlowModal } from '../components/FlowModal'
import { CurveBar } from '../components/bits'
import { Waves } from '../components/Waves'

export function Launch() {
  const w = useWallet()
  const nav = useNavigate()
  const [name, setName] = useState('')
  const [ticker, setTicker] = useState('')
  const [desc, setDesc] = useState('')
  const [image, setImage] = useState<string>()
  const [x, setX] = useState('')
  const [web, setWeb] = useState('')
  const [tg, setTg] = useState('')
  const [dev, setDev] = useState('0.5')
  const [solUsd, setSolUsd] = useState(0)
  const [touched, setTouched] = useState(false)
  const [flow, setFlow] = useState<{ progress: FlowProgress; error?: string; coin?: Coin } | null>(null)
  const file = useRef<HTMLInputElement>(null)

  useEffect(() => {
    api.solUsd().then(setSolUsd)
  }, [])

  const devSol = parseFloat(dev) || 0
  const devTokens = devSol > 0 ? tokensForUsd(0, devSol * solUsd) : 0
  const devPct = (devTokens / CURVE.supply) * 100
  const total = FEES.launchSol + devSol

  const errors = {
    name: !name.trim() ? 'Give the coin a name.' : name.length > 32 ? 'Keep the name under 32 characters.' : '',
    ticker: !ticker.trim() ? 'Pick a ticker.' : !/^[A-Za-z0-9]{2,10}$/.test(ticker) ? 'Use 2 to 10 letters or numbers.' : '',
    dev: devPct > CURVE.maxDevBuyPct ? `Dev buy can be at most ${CURVE.maxDevBuyPct}% of supply. Lower the amount.` : '',
  }
  const valid = !errors.name && !errors.ticker && !errors.dev

  const onImage = (f?: File) => {
    if (!f) return
    if (f.size > 2_000_000) {
      alert('Pick an image under 2 MB.')
      return
    }
    const r = new FileReader()
    r.onload = () => setImage(String(r.result))
    r.readAsDataURL(f)
  }

  const launch = async () => {
    setTouched(true)
    if (!valid) return
    if (!w.address) return w.connect()
    setFlow({ progress: { step: 0, state: 'active' } })
    try {
      const coin = await api.launch(
        { name: name.trim(), ticker: ticker.trim().toUpperCase(), description: desc.trim(), image, x: x || undefined, web: web || undefined, tg: tg || undefined, devBuySol: devSol },
        (p) => setFlow((f) => f && { ...f, progress: p }),
      )
      setFlow((f) => f && { ...f, progress: { step: LAUNCH_STEPS.length - 1, state: 'done' }, coin })
    } catch (e) {
      setFlow((f) => f && { ...f, error: (e as Error).message })
    }
  }

  const preview = { id: '0x0preview00000000', hue: (ticker.charCodeAt(0) || 200) * 7 % 360, seed: ticker.length + name.length, ticker }

  return (
    <>
      <section className="page-head">
        <Waves variant="band" />
        <div className="wrap">
          <h1 className="display h2">Launch a coin on Starknet</h1>
          <p>
            Pay with SOL from Phantom. Your coin goes live on a bonding curve on Starknet, every buyer stays private, and your dev buy is public and locked for{' '}
            {CURVE.devLockDays} days.
          </p>
        </div>
      </section>
      <div className="wrap launch-grid">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            launch()
          }}
          noValidate
        >
          <div className="form-row">
            <label className="field">
              <span>Name</span>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Cairo Cat" maxLength={40} />
              {touched && errors.name && <div className="err">{errors.name}</div>}
            </label>
            <label className="field">
              <span>Ticker</span>
              <div className="input-wrap">
                <input className="input" value={ticker} onChange={(e) => setTicker(e.target.value.replace(/[^A-Za-z0-9]/g, '').toUpperCase())} placeholder="CCAT" maxLength={10} style={{ paddingLeft: 28 }} />
                <span className="unit" style={{ left: 14, right: 'auto' }}>
                  $
                </span>
              </div>
              {touched && errors.ticker && <div className="err">{errors.ticker}</div>}
            </label>
          </div>

          <label className="field">
            <span>Description</span>
            <textarea className="input" value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="What is this coin about? Keep it short." maxLength={280} />
            <div className="hint">{desc.length}/280</div>
          </label>

          <div className="field">
            <span>Image</span>
            <div className="upload" onClick={() => file.current?.click()} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && file.current?.click()}>
              {image ? <img src={image} width={56} height={56} alt="" style={{ borderRadius: 10, objectFit: 'cover' }} /> : <CoinAvatar coin={preview} size={56} />}
              <div>
                <b style={{ display: 'block' }}>{image ? 'Change image' : 'Upload an image'}</b>
                <span className="small">PNG, JPG or GIF, square, under 2 MB. Without one we draw a mark for you.</span>
              </div>
              <input ref={file} type="file" accept="image/*" hidden onChange={(e) => onImage(e.target.files?.[0])} />
            </div>
          </div>

          <div className="form-row">
            <label className="field">
              <span>X link</span>
              <input className="input" value={x} onChange={(e) => setX(e.target.value)} placeholder="https://x.com/…" />
            </label>
            <label className="field">
              <span>Website</span>
              <input className="input" value={web} onChange={(e) => setWeb(e.target.value)} placeholder="https://…" />
            </label>
          </div>
          <label className="field">
            <span>Telegram</span>
            <input className="input" value={tg} onChange={(e) => setTg(e.target.value)} placeholder="https://t.me/…" />
          </label>

          <label className="field">
            <span>Dev buy</span>
            <div className="input-wrap">
              <input className="input num" inputMode="decimal" value={dev} onChange={(e) => setDev(e.target.value.replace(/[^0-9.]/g, ''))} />
              <span className="unit">SOL</span>
            </div>
            <div className="hint">
              {devSol > 0
                ? `About ${num(devTokens)} tokens, ${devPct.toFixed(2)}% of supply. Public on the tape and locked for ${CURVE.devLockDays} days.`
                : 'No dev buy. You can still buy later, privately, like everyone else.'}
            </div>
            {touched && errors.dev && <div className="err">{errors.dev}</div>}
          </label>

          <div className="panel" style={{ marginTop: 8 }}>
            <div className="panel-body">
              <div className="kv">
                <span>Launch fee</span>
                <span className="num">{FEES.launchSol} SOL</span>
              </div>
              <div className="kv">
                <span>Dev buy</span>
                <span className="num">{devSol || 0} SOL</span>
              </div>
              <div className="kv">
                <span>Total from Phantom</span>
                <b className="num">
                  {total.toFixed(3)} SOL {solUsd ? <span className="muted">({usd(total * solUsd, 2)})</span> : null}
                </b>
              </div>
              <div className="kv">
                <span>Your creator fee</span>
                <span>
                  {FEES.creatorPct}% of every trade, claimable as a private note
                </span>
              </div>
            </div>
          </div>

          <button className="btn btn-black" type="submit" style={{ marginTop: 20, padding: '15px 26px' }}>
            {w.address ? 'Launch coin' : 'Connect Phantom to launch'}
          </button>
        </form>

        <aside className="preview-card">
          <div className="small" style={{ marginBottom: 10 }}>
            How it will look
          </div>
          <div className="panel">
            <div className="panel-body">
              <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                {image ? <img src={image} width={56} height={56} alt="" style={{ borderRadius: 10, objectFit: 'cover' }} /> : <CoinAvatar coin={preview} size={56} />}
                <div>
                  <b style={{ fontSize: 20, fontStretch: '115%', fontWeight: 800, display: 'block', lineHeight: 1.1 }}>{name || 'Your coin'}</b>
                  <span className="muted">${ticker || 'TICKER'}</span>
                </div>
              </div>
              <p style={{ margin: '14px 0', color: 'var(--text-2)', minHeight: 24 }}>{desc || 'Your description shows here.'}</p>
              <CurveBar pct={(devTokens / CURVE.curveSupply) * 100} />
              <div className="small" style={{ marginTop: 6 }}>
                Starts on the curve. Graduates to Ekubo at {usd(CURVE.graduationUsd)}.
              </div>
              <div className="kv" style={{ marginTop: 10 }}>
                <span>Dev (public, locked)</span>
                <span>{devPct.toFixed(2)}%</span>
              </div>
              <div className="kv">
                <span>Everyone else</span>
                <span>Private</span>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {flow && (
        <FlowModal
          title={`Launching $${ticker}`}
          steps={LAUNCH_STEPS}
          progress={flow.progress}
          error={flow.error}
          result={
            flow.coin && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                <span>${flow.coin.ticker} is live on Starknet.</span>
                <button className="btn btn-proof btn-sm" onClick={() => nav(`/coin/${flow.coin!.id}`)}>
                  Open coin
                </button>
              </div>
            )
          }
          onClose={() => {
            const c = flow.coin
            setFlow(null)
            if (c) nav(`/coin/${c.id}`)
          }}
        />
      )}
    </>
  )
}
