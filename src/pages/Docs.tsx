import { Link } from 'react-router-dom'
import { CURVE, FEES, LINKS } from '../config'
import { usd } from '../lib/format'
import { Waves } from '../components/Waves'

const SECTIONS = [
  ['how', 'How it works'],
  ['public', 'Public and private'],
  ['meter', 'Bundle meter'],
  ['curve', 'Curve and graduation'],
  ['fees', 'Fees'],
  ['risks', 'Risks'],
  ['faq', 'Questions'],
] as const

export function Docs() {
  return (
    <>
      <section className="page-head">
        <Waves variant="band" />
        <div className="wrap">
          <h1 className="display h2">How STRKDARK works</h1>
          <p>A launchpad on Starknet where the market stays open and the buyers stay private.</p>
        </div>
      </section>
      <div className="wrap docs-grid">
        <nav className="docs-nav" aria-label="On this page">
          {SECTIONS.map(([id, label]) => (
            <a key={id} href={`#${id}`}>
              {label}
            </a>
          ))}
        </nav>
        <article className="prose">
          <h2 id="how">How it works</h2>
          <p>
            You pay with SOL in Phantom. STRKDARK swaps it to USDC on Solana and sends it to Starknet over Circle's bridge. On Starknet the USDC goes into
            STRK20, the privacy pool Starknet runs on mainnet, where it becomes an encrypted note that only your key can open.
          </p>
          <p>
            When you buy, the pool spends from your note and buys from the coin's bonding curve. The coins come back as a new note. The curve sees a buy from
            the pool, not from you. Selling and withdrawing work the same way in reverse.
          </p>
          <p>
            Your Starknet account is created from a signature in Phantom, so you never install a second wallet. Read more in Starknet's{' '}
            <a href={LINKS.starknetPrivacyDocs} target="_blank" rel="noreferrer">
              privacy pool docs
            </a>
            .
          </p>

          <h2 id="public">Public and private</h2>
          <table>
            <thead>
              <tr>
                <th>Public on Starknet</th>
                <th>Private in the pool</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Price, market cap, volume</td>
                <td>Who bought</td>
              </tr>
              <tr>
                <td>Each trade's size, side and time</td>
                <td>Who holds what</td>
              </tr>
              <tr>
                <td>The creator's address and dev buy</td>
                <td>Your Solana address</td>
              </tr>
              <tr>
                <td>Number of holders</td>
                <td>Your other coins</td>
              </tr>
              <tr>
                <td>Bundle meter</td>
                <td>Where you withdraw to</td>
              </tr>
            </tbody>
          </table>
          <p>
            Privacy covers the buyer, not the market. Starknet's pool also keeps a compliance layer: deposits are screened, and a designated auditor can trace
            activity when the law requires it.
          </p>

          <h2 id="meter">Bundle meter</h2>
          <p>
            Hidden buyers could make bundles harder to spot, so every coin gets a meter built only from public data. It measures how much of the curve was
            bought in the first two minutes and how much was bought in tight clusters, buys landing within two seconds of each other.
          </p>
          <p>
            A dev who splits a bundle across many private notes still has to buy at the same moment to get in first. That timing is on the tape, so the meter
            catches it. Under 25 is clean, 25 to 55 is worth watching, above 55 looks like a bundle.
          </p>

          <h2 id="curve">Curve and graduation</h2>
          <p>
            Every coin has {(CURVE.supply / 1e9).toFixed(0)} billion tokens. {(CURVE.curveSupply / 1e6).toFixed(0)} million are sold on the bonding curve, the
            rest seeds the pool at graduation. When the market cap reaches {usd(CURVE.graduationUsd)}, the curve closes and liquidity locks in an Ekubo pool on
            Starknet for good. Trading carries on there, still through the privacy pool.
          </p>
          <p>
            The creator's dev buy is the one trade that is not private. It is shown on the tape and locked for {CURVE.devLockDays} days. A dev buy can be at
            most {CURVE.maxDevBuyPct}% of supply.
          </p>

          <h2 id="fees">Fees</h2>
          <table>
            <tbody>
              <tr>
                <td>Launching a coin</td>
                <td>{FEES.launchSol} SOL</td>
              </tr>
              <tr>
                <td>Each trade</td>
                <td>{FEES.tradePct}%</td>
              </tr>
              <tr>
                <td>Of that, to the creator</td>
                <td>{FEES.creatorPct}%, claimable as a private note</td>
              </tr>
              <tr>
                <td>Of that, buys back $STRKDARK</td>
                <td>{FEES.platformPct}%</td>
              </tr>
              <tr>
                <td>Bridge and pool costs</td>
                <td>Passed through at cost, about {usd(FEES.bridgeEstimateUsd, 2)} per buy</td>
              </tr>
            </tbody>
          </table>

          <h2 id="risks">Risks</h2>
          <ul>
            <li>Memecoins are risky and most go to zero. Only use what you can afford to lose.</li>
            <li>Privacy hides who you are, not what the coin does. Read the bundle meter and the dev lock before you buy.</li>
            <li>Funds pass through Circle's bridge and Starknet's privacy pool. Both are third-party systems with their own risks.</li>
            <li>Starknet's pool screens deposits and can block an address that fails screening.</li>
          </ul>

          <h2 id="faq">Questions</h2>
          <details className="faq">
            <summary>Do I need a Starknet wallet?</summary>
            <p>No. Phantom is enough. Your Starknet account comes from a signature in Phantom.</p>
          </details>
          <details className="faq">
            <summary>Can STRKDARK see who bought?</summary>
            <p>No. The notes are encrypted to your key. We see the same public tape everyone sees.</p>
          </details>
          <details className="faq">
            <summary>How do I get my money back to Solana?</summary>
            <p>
              Sell to a USDC note, then press Withdraw to Phantom in <Link to="/notes">My notes</Link>. The USDC leaves the pool to the bridge and arrives in
              Phantom.
            </p>
          </details>
          <details className="faq">
            <summary>Why is the dev buy public?</summary>
            <p>So everyone can see how much the creator holds and that it is locked. A private launchpad still needs one honest number.</p>
          </details>
          <details className="faq">
            <summary>Is this a mixer?</summary>
            <p>
              No. STRKDARK uses STRK20, the privacy pool Starknet itself runs, with screened deposits and a compliance layer. Starknet lists bonding-curve
              launches with hidden buyers among its{' '}
              <a href={LINKS.rfp} target="_blank" rel="noreferrer">
                ideas for builders
              </a>
              .
            </p>
          </details>
        </article>
      </div>
    </>
  )
}
