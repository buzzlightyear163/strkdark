import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CURVE, FEES } from '../config'
import { BUY_STEPS, SELL_STEPS, api } from '../lib/backend'
import { readBundle } from '../lib/curve'
import { ago, num, pct, price, until, usd } from '../lib/format'
import { useCoin, useNow } from '../lib/hooks'
import { useWallet } from '../lib/wallet'
import type { Coin, FlowProgress, Note, PricePoint, Trade } from '../lib/types'
import { CoinAvatar } from '../components/CoinAvatar'
import { Chart } from '../components/Chart'
import { Tape } from '../components/Tape'
import { FlowModal } from '../components/FlowModal'
import { CopyAddr, CurveBar, ExampleNote, Redacted, meterLabel } from '../components/bits'

export function CoinPage() {
  const { id } = useParams()
  const coin = useCoin(id)
  const [series, setSeries] = useState<PricePoint[]>([])
  const [trades, setTrades] = useState<Trade[]>([])
  const now = useNow(10_000)

  useEffect(() => {
    if (!id) return
    let alive = true
    const load = () => {
      api.series(id).then((s) => alive && setSeries(s))
      api.allTrades(id).then((t) => alive && setTrades(t))
    }
    load()
    const off = api.subscribe((t) => t.coinId === id && load())
    return () => {
      alive = false
      off()
    }
  }, [id])

  if (coin === null) return <div className="wrap" style={{ padding: '80px 28px' }} />
  if (!coin)
    return (
      <div className="wrap empty" style={{ padding: '120px 28px' }}>
        <h1 className="display h2">Coin not found</h1>
        <p>There is no coin at this address on STRKDARK. Check the link or browse all coins.</p>
        <Link to="/coins" className="btn btn-black">
          Browse coins
        </Link>
      </div>
    )

  const graduated = coin.status === 'graduated'

  return (
    <div className="wrap">
      <div className="coin-top">
        <CoinAvatar coin={coin} size={68} />
        <div>
          <h1>{coin.name}</h1>
          <div className="tick">
            ${coin.ticker} <ExampleNote text="Example coin, shown until launch." style={{ marginLeft: 8 }} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginLeft: 'auto', alignItems: 'center' }}>
          <span className={'tab' + (graduated ? ' on' : '')} style={{ cursor: 'default' }}>
            {graduated ? 'On Ekubo' : 'On the curve'}
          </span>
          <CopyAddr value={coin.id} label="Starknet CA" />
          {coin.x && (
            <a className="copy" href={coin.x} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
              X
            </a>
          )}
          {coin.web && (
            <a className="copy" href={coin.web} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
              Website
            </a>
          )}
          {coin.tg && (
            <a className="copy" href={coin.tg} target="_blank" rel="noreferrer" style={{ textDecoration: 'none' }}>
              Telegram
            </a>
          )}
        </div>
      </div>

      <div className="stats">
        <div>
          <span>Price</span>
          <b>{price(coin.priceUsd)}</b>
        </div>
        <div>
          <span>Market cap</span>
          <b>{usd(coin.mcapUsd)}</b>
        </div>
        <div>
          <span>24h</span>
          <b className={coin.change24h >= 0 ? 'up' : 'down'}>{pct(coin.change24h)}</b>
        </div>
        <div>
          <span>Volume 24h</span>
          <b>{usd(coin.vol24hUsd)}</b>
        </div>
        <div>
          <span>Private holders</span>
          <b>{coin.privateHolders.toLocaleString('en-US')}</b>
        </div>
      </div>

      <div className="coin-grid">
        <div>
          <div className="panel">
            <Chart points={series} />
          </div>

          <CurvePanel coin={coin} />
          <BundlePanel coin={coin} trades={trades} />

          <div style={{ marginTop: 24 }}>
            <Tape coinId={coin.id} showCoin={false} limit={18} title="Trades" />
          </div>

          <div className="panel" style={{ marginTop: 24 }}>
            <div className="panel-head">
              <h2 className="h3">About</h2>
            </div>
            <div className="panel-body">
              <p style={{ margin: '0 0 14px' }}>{coin.description || 'No description.'}</p>
              <div className="kv">
                <span>Created</span>
                <span>{ago(coin.createdAt, now)} ago</span>
              </div>
              <div className="kv">
                <span>Creator (public)</span>
                <CopyAddr value={coin.creator} label="" />
              </div>
              <div className="kv">
                <span>Total supply</span>
                <span>{num(CURVE.supply)}</span>
              </div>
              <div className="kv">
                <span>Chain</span>
                <span>Starknet</span>
              </div>
            </div>
          </div>
        </div>

        <aside>
          <div className="trade-panel">
            <TradePanel coin={coin} />
            <HoldersPanel coin={coin} />
          </div>
        </aside>
      </div>
    </div>
  )
}

function CurvePanel({ coin }: { coin: Coin }) {
  const graduated = coin.status === 'graduated'
  const left = Math.max(0, CURVE.graduationUsd - coin.mcapUsd)
  return (
    <div className="panel">
      <div className="panel-head">
        <h2 className="h3">Bonding curve</h2>
        <span className="small">{graduated ? 'Graduated' : `${coin.curvePct.toFixed(1)}%`}</span>
      </div>
      <div className="panel-body">
        <CurveBar pct={coin.curvePct} graduated={graduated} />
        <p className="small" style={{ margin: '12px 0 0' }}>
          {graduated
            ? `The curve sold out at ${usd(CURVE.graduationUsd)}. Liquidity is locked in an Ekubo pool for good and the coin trades there now, still through the privacy pool.`
            : `${usd(left)} of market cap to go. At ${usd(CURVE.graduationUsd)} the curve closes and liquidity locks in an Ekubo pool for good.`}
        </p>
      </div>
    </div>
  )
}

function BundlePanel({ coin, trades }: { coin: Coin; trades: Trade[] }) {
  const reading = useMemo(() => readBundle(trades, coin.createdAt), [trades, coin.createdAt])
  const label = meterLabel(reading.score)
  const words = {
    clean: 'Buying looks spread out. No sign of one group taking the curve early.',
    watch: 'Some clustered buying early on. Could be a group. Size your entry with that in mind.',
    heavy: 'A lot of the curve was bought in tight clusters right after launch. That is how bundles look.',
  }[label]
  return (
    <div className="panel">
      <div className="panel-head">
        <h2 className="h3">Bundle meter</h2>
        <span className={'meter-dot m-' + label}>
          {label === 'clean' ? 'Clean' : label === 'watch' ? 'Watch' : 'Heavy'} <span className="num muted">{reading.score}/100</span>
        </span>
      </div>
      <div className="panel-body">
        <div className="meter" aria-hidden="true">
          <i style={{ left: reading.score + '%' }} />
        </div>
        <div className="meter-scale">
          <span>Clean</span>
          <span>Watch</span>
          <span>Heavy</span>
        </div>
        <p style={{ margin: '14px 0 10px' }}>{words}</p>
        <div className="kv">
          <span>Bought in the first 2 minutes</span>
          <span>{(reading.earlyShare * 100).toFixed(0)}%</span>
        </div>
        <div className="kv">
          <span>Bought in clusters (within 2s)</span>
          <span>{(reading.clusterShare * 100).toFixed(0)}%</span>
        </div>
        <p className="small" style={{ margin: '10px 0 0' }}>
          Buyers are hidden, timing is not. The meter reads the public curve, so a dev who splits a bundle across private notes still shows up here.
        </p>
      </div>
    </div>
  )
}

function HoldersPanel({ coin }: { coin: Coin }) {
  const now = useNow(60_000)
  const locked = coin.devUnlockAt > now
  return (
    <div className="panel">
      <div className="panel-head">
        <h2 className="h3">Holders</h2>
        <span className="small">{coin.privateHolders.toLocaleString('en-US')} private</span>
      </div>
      <div className="panel-body">
        <div className="kv">
          <span>Dev (public)</span>
          <span>
            {coin.devPct.toFixed(1)}% <span className="dev-tag" style={{ marginLeft: 6 }}>{locked ? `Locked ${until(coin.devUnlockAt, now)}` : 'Unlocked'}</span>
          </span>
        </div>
        <div className="kv">
          <span>{coin.status === 'graduated' ? 'Ekubo pool' : 'Left on the curve'}</span>
          <span>{coin.status === 'graduated' ? '20.0%' : `${(((CURVE.curveSupply * (1 - coin.curvePct / 100)) / CURVE.supply) * 100 + 20).toFixed(1)}%`}</span>
        </div>
        {[0, 1, 2, 3, 4].map((i) => (
          <div className="kv" key={i}>
            <span>
              <Redacted w={120 - i * 12} h={12} label="Private holder" />
            </span>
            <span>
              <Redacted w={44} h={12} label="Hidden amount" />
            </span>
          </div>
        ))}
        <p className="small" style={{ margin: '10px 0 0' }}>
          Holder balances sit in encrypted notes. Nobody, including us, can list who holds this coin.
        </p>
      </div>
    </div>
  )
}

function TradePanel({ coin }: { coin: Coin }) {
  const w = useWallet()
  const [side, setSide] = useState<'buy' | 'sell'>('buy')
  const [sol, setSol] = useState('0.5')
  const [sellPct, setSellPct] = useState(100)
  const [solUsd, setSolUsd] = useState(0)
  const [quote, setQuote] = useState(0)
  const [notes, setNotes] = useState<Note[]>([])
  const [flow, setFlow] = useState<{ kind: 'buy' | 'sell'; progress: FlowProgress; error?: string; result?: string } | null>(null)

  useEffect(() => {
    api.solUsd().then(setSolUsd)
  }, [])

  const loadNotes = useCallback(() => {
    if (!w.starknet) return setNotes([])
    api.notes(w.starknet).then((n) => setNotes(n.filter((x) => x.kind === 'coin' && x.coinId === coin.id)))
  }, [w.starknet, coin.id])
  useEffect(() => {
    loadNotes()
  }, [loadNotes])

  const held = notes.reduce((s, n) => s + n.amount, 0)
  const solN = parseFloat(sol) || 0
  const sellTokens = (held * sellPct) / 100

  useEffect(() => {
    let alive = true
    if (side === 'buy') api.quoteBuy(coin.id, solN * solUsd).then((q) => alive && setQuote(q))
    else api.quoteSell(coin.id, sellTokens).then((q) => alive && setQuote(q))
    return () => {
      alive = false
    }
  }, [side, solN, solUsd, sellTokens, coin.id, coin.priceUsd])

  const fee = side === 'buy' ? solN * solUsd * (FEES.tradePct / 100) : (quote / (1 - FEES.tradePct / 100)) * (FEES.tradePct / 100)

  const run = async () => {
    if (!w.address) return w.connect()
    if (side === 'buy') {
      if (solN <= 0) return
      setFlow({ kind: 'buy', progress: { step: 0, state: 'active' } })
      try {
        const note = await api.buy(coin.id, solN, (p) => setFlow((f) => f && { ...f, progress: p }))
        setFlow((f) => f && { ...f, progress: { step: BUY_STEPS.length - 1, state: 'done' }, result: `You hold ${num(note.amount)} $${coin.ticker} in a private note.` })
      } catch (e) {
        setFlow((f) => f && { ...f, error: (e as Error).message })
      }
    } else {
      const note = notes[0]
      if (!note || sellTokens <= 0) return
      setFlow({ kind: 'sell', progress: { step: 0, state: 'active' } })
      try {
        let left = sellTokens
        let got = 0
        for (const n of notes) {
          if (left <= 0) break
          const take = Math.min(left, n.amount)
          const out = await api.sell(n.id, take, (p) => setFlow((f) => f && { ...f, progress: p }))
          got += out.amount
          left -= take
        }
        setFlow((f) => f && { ...f, progress: { step: SELL_STEPS.length - 1, state: 'done' }, result: `${usd(got, 2)} USDC is waiting in a private note. Withdraw it to Phantom from My notes.` })
      } catch (e) {
        setFlow((f) => f && { ...f, error: (e as Error).message })
      }
    }
    loadNotes()
  }

  return (
    <div className="panel">
      <div className="panel-body">
        <div className="seg" role="tablist">
          <button className={side === 'buy' ? 'on' : ''} onClick={() => setSide('buy')} role="tab" aria-selected={side === 'buy'}>
            Buy
          </button>
          <button className={side === 'sell' ? 'on' : ''} onClick={() => setSide('sell')} role="tab" aria-selected={side === 'sell'}>
            Sell
          </button>
        </div>

        {side === 'buy' ? (
          <label className="field">
            <span>You pay</span>
            <div className="input-wrap">
              <input className="input num" inputMode="decimal" value={sol} onChange={(e) => setSol(e.target.value.replace(/[^0-9.]/g, ''))} aria-label="Amount in SOL" />
              <span className="unit">SOL</span>
            </div>
            <div className="presets">
              {['0.1', '0.5', '1', '5'].map((p) => (
                <button key={p} onClick={() => setSol(p)} type="button">
                  {p} SOL
                </button>
              ))}
            </div>
          </label>
        ) : (
          <div className="field">
            <span>You sell</span>
            <div className="input num" style={{ display: 'flex', justifyContent: 'space-between' }}>
              <b>{num(sellTokens)}</b>
              <span className="muted">${coin.ticker}</span>
            </div>
            <div className="presets">
              {[25, 50, 75, 100].map((p) => (
                <button key={p} onClick={() => setSellPct(p)} type="button" className={sellPct === p ? 'on' : undefined}>
                  {p}%
                </button>
              ))}
            </div>
            <p className="hint">{w.address ? `You hold ${num(held)} $${coin.ticker} in private notes.` : 'Connect Phantom to see your private notes.'}</p>
          </div>
        )}

        <div className="quote">
          <div>
            <span>You get</span>
            <b className="num">{side === 'buy' ? `${num(quote)} $${coin.ticker}` : `${usd(quote, 2)} USDC`}</b>
          </div>
          <div>
            <span>Trading fee ({FEES.tradePct}%)</span>
            <span className="num">{usd(fee, 2)}</span>
          </div>
          {side === 'buy' && (
            <div>
              <span>Bridge and pool, est.</span>
              <span className="num">{usd(FEES.bridgeEstimateUsd, 2)}</span>
            </div>
          )}
          <div>
            <span>Lands in</span>
            <span>A private note</span>
          </div>
        </div>

        <button
          className="btn btn-black"
          style={{ width: '100%', marginTop: 16, padding: '14px 20px' }}
          onClick={run}
          disabled={!!w.address && (side === 'buy' ? solN <= 0 : held <= 0)}
        >
          {!w.address ? 'Connect Phantom' : side === 'buy' ? `Buy $${coin.ticker} unseen` : held > 0 ? `Sell $${coin.ticker} unseen` : 'Nothing to sell'}
        </button>

        <div className="privacy-note">
          <Redacted w={26} h={10} />
          <span>
            The trade shows on the tape. Your wallet does not: your Phantom address is never linked to this coin on chain.
          </span>
        </div>
      </div>

      {flow && (
        <FlowModal
          title={flow.kind === 'buy' ? `Buying $${coin.ticker}` : `Selling $${coin.ticker}`}
          steps={flow.kind === 'buy' ? BUY_STEPS : SELL_STEPS}
          progress={flow.progress}
          error={flow.error}
          result={flow.result}
          onClose={() => setFlow(null)}
        />
      )}
    </div>
  )
}
