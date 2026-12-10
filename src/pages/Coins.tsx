import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CoinAvatar } from '../components/CoinAvatar'
import { CurveBar, ExampleNote, MeterDot } from '../components/bits'
import { Waves } from '../components/Waves'
import { ago, pct, usd } from '../lib/format'
import { useCoins, useNow } from '../lib/hooks'
import type { Coin } from '../lib/types'

type Filter = 'trending' | 'new' | 'graduating' | 'graduated'
type SortKey = 'mcap' | 'vol' | 'change' | 'age' | 'holders' | 'meter'

const FILTERS: Array<{ key: Filter; label: string }> = [
  { key: 'trending', label: 'Trending' },
  { key: 'new', label: 'New' },
  { key: 'graduating', label: 'About to graduate' },
  { key: 'graduated', label: 'On Ekubo' },
]

export function Coins() {
  const coins = useCoins()
  const nav = useNavigate()
  const now = useNow(5000)
  const [filter, setFilter] = useState<Filter>('trending')
  const [q, setQ] = useState('')
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 } | null>(null)

  const list = useMemo(() => {
    let l = [...coins]
    const s = q.trim().toLowerCase()
    if (s) l = l.filter((c) => c.name.toLowerCase().includes(s) || c.ticker.toLowerCase().includes(s) || c.id.toLowerCase().startsWith(s))
    if (filter === 'new') l.sort((a, b) => b.createdAt - a.createdAt)
    if (filter === 'trending') l.sort((a, b) => b.vol24hUsd - a.vol24hUsd)
    if (filter === 'graduating') l = l.filter((c) => c.status === 'curve').sort((a, b) => b.curvePct - a.curvePct)
    if (filter === 'graduated') l = l.filter((c) => c.status === 'graduated').sort((a, b) => b.mcapUsd - a.mcapUsd)
    if (sort) {
      const val = (c: Coin) =>
        ({ mcap: c.mcapUsd, vol: c.vol24hUsd, change: c.change24h, age: -c.createdAt, holders: c.privateHolders, meter: c.bundleScore })[sort.key]
      l.sort((a, b) => (val(a) - val(b)) * sort.dir)
    }
    return l
  }, [coins, filter, q, sort])

  const head = (key: SortKey, label: string, cls = '') => (
    <th className={cls}>
      <button
        className={sort?.key === key ? 'on' : ''}
        onClick={() => setSort((s) => (s?.key === key ? (s.dir === -1 ? { key, dir: 1 } : null) : { key, dir: -1 }))}
        aria-label={`Sort by ${label}`}
      >
        {label}
        {sort?.key === key ? (sort.dir === -1 ? ' ↓' : ' ↑') : ''}
      </button>
    </th>
  )

  return (
    <>
      <section className="page-head">
        <Waves variant="band" />
        <div className="wrap">
          <h1 className="display h2">Coins</h1>
          <p>
            Every coin on STRKDARK lives on Starknet. Prices, trades and the bundle meter are public. Holders are counted, never named. <ExampleNote />
          </p>
        </div>
      </section>
      <section className="wrap" style={{ padding: '28px 28px 96px' }}>
        <div className="filters">
          {FILTERS.map((f) => (
            <button key={f.key} className={'tab' + (filter === f.key ? ' on' : '')} onClick={() => setFilter(f.key)}>
              {f.label}
            </button>
          ))}
          <input className="search" placeholder="Search name, ticker or address" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search coins" />
        </div>
        <div className="ledger">
          <div style={{ overflowX: 'auto' }}>
            <table className="coin-table">
              <thead>
                <tr>
                  <th>Coin</th>
                  {head('mcap', 'Market cap', 'r')}
                  {head('change', '24h', 'r hide-sm')}
                  {head('vol', 'Volume 24h', 'r hide-sm')}
                  <th className="hide-sm">Curve</th>
                  {head('holders', 'Holders', 'r hide-sm')}
                  {head('meter', 'Bundle meter', 'hide-sm')}
                  {head('age', 'Age', 'r hide-sm')}
                </tr>
              </thead>
              <tbody>
                {list.map((c) => (
                  <tr key={c.id} className="row" onClick={() => nav(`/coin/${c.id}`)}>
                    <td>
                      <Link to={`/coin/${c.id}`} className="coin-name" onClick={(e) => e.stopPropagation()}>
                        <CoinAvatar coin={c} size={38} />
                        <span>
                          <b>{c.name}</b>
                          <span>${c.ticker}</span>
                        </span>
                      </Link>
                    </td>
                    <td className="r">{usd(c.mcapUsd)}</td>
                    <td className={'r hide-sm ' + (c.change24h >= 0 ? 'up' : 'down')}>{pct(c.change24h)}</td>
                    <td className="r hide-sm">{usd(c.vol24hUsd)}</td>
                    <td className="hide-sm" style={{ minWidth: 150 }}>
                      <CurveBar pct={c.curvePct} graduated={c.status === 'graduated'} />
                      <div className="small" style={{ marginTop: 5 }}>
                        {c.status === 'graduated' ? 'On Ekubo' : `${c.curvePct.toFixed(0)}% to Ekubo`}
                      </div>
                    </td>
                    <td className="r hide-sm">{c.privateHolders.toLocaleString('en-US')}</td>
                    <td className="hide-sm">
                      <MeterDot score={c.bundleScore} />
                    </td>
                    <td className="r hide-sm muted">{ago(c.createdAt, now)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!list.length && (
            <div className="empty">
              <h3 className="h3">No coins match</h3>
              <p>Try another name or ticker, or launch the coin yourself.</p>
              <Link to="/launch" className="btn btn-black btn-sm">
                Launch a coin
              </Link>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
