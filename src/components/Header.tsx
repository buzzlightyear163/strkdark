import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { SITE } from '../config'
import { short } from '../lib/format'
import { useWallet } from '../lib/wallet'
import { useToast } from './bits'

export function Wordmark({ size }: { size?: number }) {
  return (
    <Link to="/" className="wordmark" style={size ? { fontSize: size } : undefined} aria-label="STRKDARK home">
      STRK<span className="bar" aria-hidden="true">DARK</span>
    </Link>
  )
}

export function Header() {
  const w = useWallet()
  const toast = useToast()
  const [open, setOpen] = useState(false)

  const copyCA = () => {
    if (!SITE.tokenCA) {
      toast('The contract address is posted at launch.')
      return
    }
    navigator.clipboard?.writeText(SITE.tokenCA)
    toast('Contract address copied')
  }

  return (
    <header className="site-header">
      <div className="wrap">
        <Wordmark />
        <nav className={'nav' + (open ? ' open' : '')} onClick={() => setOpen(false)}>
          <NavLink to="/coins">Coins</NavLink>
          <NavLink to="/launch">Launch</NavLink>
          <NavLink to="/notes">My notes</NavLink>
          <NavLink to="/docs">How it works</NavLink>
        </nav>
        <div className="header-right">
          {SITE.demoMode && (
            <span className="demo-chip" title="The Starknet backend is not connected. Coins and trades are demo data.">
              Demo<span className="full-label"> data</span>
            </span>
          )}
          <button className="ca-chip" onClick={copyCA}>
            <b>{SITE.ticker}</b>
            <span className="muted num">{SITE.tokenCA ? short(SITE.tokenCA, 4, 4) : 'CA at launch'}</span>
          </button>
          {w.address ? (
            <button className="btn btn-line btn-sm" onClick={w.disconnect} title="Disconnect">
              <span className="num">{short(w.address, 4, 4)}</span>
            </button>
          ) : (
            <button className="btn btn-black btn-sm" onClick={w.connect} disabled={w.connecting}>
              {w.connecting ? (
                'Connecting…'
              ) : (
                <>
                  <span className="full-label">{w.hasPhantom ? 'Connect Phantom' : 'Get Phantom'}</span>
                  <span className="short-label">Connect</span>
                </>
              )}
            </button>
          )}
          <button className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path d="M2 5h14M2 9h14M2 13h14" stroke="currentColor" strokeWidth="1.8" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  )
}
