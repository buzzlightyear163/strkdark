import { Link, useNavigate } from 'react-router-dom'
import { CURVE, FEES, LINKS, SITE } from '../config'
import { usd, pct, ago } from '../lib/format'
import { useCoins, useNow } from '../lib/hooks'
import { Tape } from '../components/Tape'
import { CoinAvatar } from '../components/CoinAvatar'
import { CurveBar, ExampleNote, MeterDot, Redacted } from '../components/bits'
import { Waves } from '../components/Waves'

export function Home() {
  const coins = useCoins()
  const nav = useNavigate()
  const now = useNow(5000)
  const live = coins.filter((c) => c.status === 'curve')
  const vol = coins.reduce((s, c) => s + c.vol24hUsd, 0)
  const holders = coins.reduce((s, c) => s + c.privateHolders, 0)
  const trending = [...coins].sort((a, b) => b.vol24hUsd - a.vol24hUsd).slice(0, 6)

  return (
    <>
      <section className="hero">
        <Waves />
        <div className="wrap">
          <h1 className="display h1 hero-title">
            <span>The curve is public.</span>
            <span>The buyers aren't.</span>
          </h1>
        </div>
        <div className="wrap hero-grid">
          <div>
            <p className="lead">
              Launch and buy coins on Starknet with SOL from Phantom. Every trade runs through Starknet's privacy pool, so trackers and copy bots see the
              price move, never who moved it.
            </p>
            <div className="hero-actions">
              <Link to="/launch" className="btn btn-black">
                Launch a coin
              </Link>
              <Link to="/coins" className="btn btn-line">
                Browse coins
              </Link>
            </div>
            {SITE.demoMode ? (
              <div className="hero-facts">
                <div>
                  <b>{FEES.tradePct}%</b>
                  trading fee, half to the creator
                </div>
                <div>
                  <b>{usd(CURVE.graduationUsd)}</b>
                  graduates to Ekubo
                </div>
                <div>
                  <b>{CURVE.devLockDays} days</b>
                  dev buy locked
                </div>
              </div>
            ) : (
              <div className="hero-facts">
                <div>
                  <b>{live.length}</b>
                  coins on the curve
                </div>
                <div>
                  <b>{usd(vol)}</b>
                  traded in 24h
                </div>
                <div>
                  <b className="num">{holders.toLocaleString('en-US')}</b>
                  private holders
                </div>
              </div>
            )}
          </div>
          <Tape limit={11} />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <div>
              <h2 className="display h2">How a private buy works</h2>
              <p>You only sign once in Phantom. Everything after that happens on Starknet, and your Solana address is never linked to the coin.</p>
            </div>
          </div>
          <ol className="route">
            <li>
              <div className="step-n">1</div>
              <span className="where">Solana</span>
              <h4>Pay with SOL</h4>
              <p>Pick a coin and an amount. Approve one transaction in Phantom.</p>
            </li>
            <li>
              <div className="step-n">2</div>
              <span className="where">Circle</span>
              <h4>Cross to Starknet</h4>
              <p>Your SOL becomes USDC and moves to Starknet over Circle's bridge.</p>
            </li>
            <li className="dark">
              <div className="step-n">3</div>
              <span className="where dark">Privacy pool</span>
              <h4>Go dark</h4>
              <p>The USDC lands in Starknet's privacy pool as a note only you can open.</p>
            </li>
            <li className="dark">
              <div className="step-n">4</div>
              <span className="where dark">Privacy pool</span>
              <h4>Buy from the curve</h4>
              <p>The pool buys for you. The trade is public, the buyer is not.</p>
            </li>
            <li className="dark">
              <div className="step-n">5</div>
              <span className="where dark">Your note</span>
              <h4>Hold unseen</h4>
              <p>Your coins sit in a private note. Sell or withdraw to Phantom any time.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <div>
              <h2 className="display h2">What everyone sees</h2>
              <p>Privacy for buyers should not mean a blind market. The curve, the dev and the timing stay public, so bundles still show.</p>
            </div>
          </div>
          <div className="split">
            <div>
              <h3 className="h3">Public on Starknet</h3>
              <ul>
                <li>
                  Price, volume and market cap <span className="val">Live</span>
                </li>
                <li>
                  Every trade: size, time, side <span className="val">On the tape</span>
                </li>
                <li>
                  Dev buy <span className="val">Locked {CURVE.devLockDays} days</span>
                </li>
                <li>
                  Bundle meter <span className="val">On every coin</span>
                </li>
                <li>
                  Number of holders <span className="val">Counted</span>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="h3">
                Private in the pool
              </h3>
              <ul>
                <li>
                  Who bought <Redacted w={110} />
                </li>
                <li>
                  Who holds what <Redacted w={110} />
                </li>
                <li>
                  Your Solana address <Redacted w={110} />
                </li>
                <li>
                  Your other coins <Redacted w={110} />
                </li>
                <li>
                  Where you withdraw <Redacted w={110} />
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <div>
              <h2 className="display h2">Trading now</h2>
              <p>
                Ranked by 24h volume. Click a coin to buy it unseen. <ExampleNote />
              </p>
            </div>
          </div>
          <div className="ledger">
            <div style={{ overflowX: 'auto' }}>
              <table className="coin-table">
                <thead>
                  <tr>
                    <th>Coin</th>
                    <th className="r">Market cap</th>
                    <th className="r hide-sm">24h</th>
                    <th className="hide-sm">Curve</th>
                    <th className="hide-sm">Bundle meter</th>
                    <th className="r hide-sm">Age</th>
                  </tr>
                </thead>
                <tbody>
                  {trending.map((c) => (
                    <tr key={c.id} className="row" onClick={() => nav(`/coin/${c.id}`)}>
                      <td>
                        <Link to={`/coin/${c.id}`} className="coin-name" onClick={(e) => e.stopPropagation()}>
                          <CoinAvatar coin={c} size={36} />
                          <span>
                            <b>{c.name}</b>
                            <span>${c.ticker}</span>
                          </span>
                        </Link>
                      </td>
                      <td className="r num">{usd(c.mcapUsd)}</td>
                      <td className={'r hide-sm ' + (c.change24h >= 0 ? 'up' : 'down')}>{pct(c.change24h)}</td>
                      <td className="hide-sm" style={{ minWidth: 140 }}>
                        <CurveBar pct={c.curvePct} graduated={c.status === 'graduated'} />
                        <div className="small" style={{ marginTop: 5 }}>
                          {c.status === 'graduated' ? 'On Ekubo' : `${c.curvePct.toFixed(0)}% to Ekubo`}
                        </div>
                      </td>
                      <td className="hide-sm">
                        <MeterDot score={c.bundleScore} />
                      </td>
                      <td className="r hide-sm muted">{ago(c.createdAt, now)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
            <Link to="/coins" className="btn btn-line btn-sm">
              See all coins
            </Link>
          </div>
        </div>
      </section>

      <section className="starknet-band">
        <Waves variant="band" />
        <div className="wrap">
          <h2 className="display h2">Built on Starknet's privacy pool</h2>
          <p className="lead" style={{ marginTop: 18 }}>
            STRKDARK does not run its own mixer. Buyers are hidden by STRK20, the privacy pool that Starknet runs on mainnet for any token.
          </p>
          <div className="sn-grid">
            <div>
              <h4>A pool, not a mixer</h4>
              <p>Every shielded asset on Starknet shares one pool, so the crowd you hide in grows with all of Starknet, not just this site.</p>
            </div>
            <div>
              <h4>Starknet asked for this</h4>
              <p>
                Bonding-curve launches with hidden buyers are on Starknet's own{' '}
                <a href={LINKS.rfp} target="_blank" rel="noreferrer">
                  list of ideas for builders
                </a>
                .
              </p>
            </div>
            <div>
              <h4>Graduates to Ekubo</h4>
              <p>
                At {usd(CURVE.graduationUsd)} market cap the curve closes and liquidity locks in an Ekubo pool. Trading fee {FEES.tradePct}%, half to the
                creator.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
