import { Link } from 'react-router-dom'
import { LINKS, SITE } from '../config'
import { Wordmark } from './Header'

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="foot-grid">
          <div>
            <Wordmark size={19} />
            <p className="muted" style={{ marginTop: 14, maxWidth: '26em' }}>
              Private launches on Starknet. Pay with SOL from Phantom. The curve is public, the buyers stay in Starknet's privacy pool.
            </p>
          </div>
          <div>
            <h5>Platform</h5>
            <Link to="/coins">Coins</Link>
            <Link to="/launch">Launch a coin</Link>
            <Link to="/notes">My notes</Link>
            <Link to="/docs">How it works</Link>
          </div>
          <div>
            <h5>Starknet</h5>
            <a href={LINKS.strk20} target="_blank" rel="noreferrer">
              STRK20 privacy
            </a>
            <a href={LINKS.starknetPrivacyDocs} target="_blank" rel="noreferrer">
              Privacy pool docs
            </a>
            <a href={LINKS.ekubo} target="_blank" rel="noreferrer">
              Ekubo
            </a>
          </div>
          <div>
            <h5>{SITE.ticker}</h5>
            <span className="muted" style={{ display: 'block', padding: '3px 0', wordBreak: 'break-all' }}>
              {SITE.tokenCA || 'Contract address posted at launch'}
            </span>
            <a href={SITE.x} target="_blank" rel="noreferrer">
              X
            </a>
          </div>
        </div>
        <div className="risk">
          Memecoins are risky and can go to zero. Only use what you can afford to lose. Privacy here means the buyer is not linked on chain; it is not a way
          around the law.
        </div>
      </div>
    </footer>
  )
}
