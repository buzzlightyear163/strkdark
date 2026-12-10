import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { api } from '../lib/backend'
import { ago, num, usd } from '../lib/format'
import { useNow, useTape } from '../lib/hooks'
import type { Coin } from '../lib/types'
import { CoinAvatar } from './CoinAvatar'
import { ExampleNote, Redacted } from './bits'

// The public tape. Every column is on chain and visible to anyone, except
// who made the trade: that is the privacy pool, shown as a redaction bar.
export function Tape({ coinId, limit = 12, title, showCoin = true }: { coinId?: string; limit?: number; title?: string; showCoin?: boolean }) {
  const { rows, fresh } = useTape(coinId, limit)
  const now = useNow(1000)
  const [coins, setCoins] = useState<Record<string, Coin>>({})

  useEffect(() => {
    if (!showCoin) return
    api.coins().then((list) => setCoins(Object.fromEntries(list.map((c) => [c.id, c]))))
  }, [showCoin, rows.length])

  return (
    <div className="ledger">
      <div className="ledger-head">
        <h2 className="h3">{title ?? 'Live tape'}</h2>
        <span className="live">Public on Starknet</span>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table className="tape">
          <thead>
            <tr>
              <th>Age</th>
              {showCoin && <th>Coin</th>}
              <th>Side</th>
              <th className="r">Value</th>
              <th className="r hide-sm">Tokens</th>
              <th>Buyer</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((t) => {
              const c = coins[t.coinId]
              const isFresh = fresh.has(t.id)
              return (
                <tr key={t.id} className={isFresh ? 'fresh' : undefined}>
                  <td className="muted">{ago(t.at, now)}</td>
                  {showCoin && (
                    <td>
                      {c ? (
                        <Link to={`/coin/${c.id}`} className="coin-cell">
                          <CoinAvatar coin={c} size={20} />${c.ticker}
                        </Link>
                      ) : (
                        '…'
                      )}
                    </td>
                  )}
                  <td className={t.side === 'buy' ? 'side-buy' : 'side-sell'}>{t.side === 'buy' ? 'Buy' : 'Sell'}</td>
                  <td className="r">{usd(t.usd)}</td>
                  <td className="r hide-sm muted">{num(t.tokens)}</td>
                  <td>
                    {t.actor === 'dev' ? (
                      <span className="who">
                        <span className="dev-tag">Dev buy, locked</span>
                      </span>
                    ) : (
                      <span className="who">
                        <Redacted ink={isFresh} label="Buyer hidden in the privacy pool" />
                      </span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <div className="ledger-foot">
        Amounts, prices and times are public. Who traded stays inside Starknet's privacy pool. <ExampleNote />
      </div>
    </div>
  )
}
