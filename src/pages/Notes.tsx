import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CLAIM_STEPS, WITHDRAW_STEPS, api } from '../lib/backend'
import { ago, num, short, usd } from '../lib/format'
import { useWallet } from '../lib/wallet'
import type { Coin, CreatorFee, FlowProgress, Note } from '../lib/types'
import { CoinAvatar } from '../components/CoinAvatar'
import { FlowModal } from '../components/FlowModal'
import { CopyAddr, Redacted } from '../components/bits'
import { Waves } from '../components/Waves'

export function Notes() {
  const w = useWallet()
  const [notes, setNotes] = useState<Note[]>([])
  const [fees, setFees] = useState<CreatorFee[]>([])
  const [coins, setCoins] = useState<Record<string, Coin>>({})
  const [shown, setShown] = useState(false)
  const [flow, setFlow] = useState<{ title: string; kind: 'withdraw' | 'claim'; progress: FlowProgress; error?: string; result?: string } | null>(null)

  const load = useCallback(() => {
    if (!w.starknet) return
    api.notes(w.starknet).then(setNotes)
    api.fees(w.starknet).then(setFees)
    api.coins().then((l) => setCoins(Object.fromEntries(l.map((c) => [c.id, c]))))
  }, [w.starknet])

  useEffect(() => {
    load()
    const off = api.subscribe(() => load())
    return off
  }, [load])

  const value = notes.reduce((s, n) => {
    if (n.kind === 'usdc') return s + n.amount
    const c = n.coinId ? coins[n.coinId] : undefined
    return s + (c ? n.amount * c.priceUsd : n.usd)
  }, 0)

  const withdraw = async (n: Note) => {
    if (!w.address) return
    setFlow({ title: `Withdrawing ${usd(n.amount, 2)} USDC`, kind: 'withdraw', progress: { step: 0, state: 'active' } })
    try {
      await api.withdraw(n.id, w.address, (p) => setFlow((f) => f && { ...f, progress: p }))
      setFlow((f) => f && { ...f, progress: { step: WITHDRAW_STEPS.length - 1, state: 'done' }, result: `USDC is on its way to ${short(w.address!, 4, 4)} in Phantom.` })
    } catch (e) {
      setFlow((f) => f && { ...f, error: (e as Error).message })
    }
    load()
  }

  const claim = async (f: CreatorFee) => {
    setFlow({ title: 'Claiming creator fees', kind: 'claim', progress: { step: 0, state: 'active' } })
    try {
      await api.claim(f.coinId, (p) => setFlow((x) => x && { ...x, progress: p }))
      setFlow((x) => x && { ...x, progress: { step: CLAIM_STEPS.length - 1, state: 'done' }, result: `${usd(f.unclaimedUsd, 2)} is now a private USDC note.` })
    } catch (e) {
      setFlow((x) => x && { ...x, error: (e as Error).message })
    }
    load()
  }

  return (
    <>
      <section className="page-head">
        <Waves variant="band" />
        <div className="wrap">
          <h1 className="display h2">My notes</h1>
          <p>Your coins and USDC on STRKDARK live as encrypted notes in Starknet's privacy pool. Only your key can open them.</p>
        </div>
      </section>

      {!w.address ? (
        <div className="wrap">
          <div className="panel empty" style={{ margin: '40px 0 96px' }}>
            <h2 className="h3">Connect Phantom to open your notes</h2>
            <p>Your Starknet account is tied to your Phantom wallet. Connect to see what you hold.</p>
            <button className="btn btn-black" onClick={w.connect}>
              {w.hasPhantom ? 'Connect Phantom' : 'Get Phantom'}
            </button>
          </div>
        </div>
      ) : (
        <div className="wrap notes-grid">
          <div>
            <div className="panel">
              <div className="panel-head">
                <h2 className="h3">Private notes</h2>
                <button className="btn btn-line btn-sm" onClick={() => setShown((s) => !s)} aria-pressed={shown}>
                  {shown ? 'Hide amounts' : 'Show amounts'}
                </button>
              </div>
              {notes.length === 0 ? (
                <div className="empty">
                  <h3 className="h3">No notes yet</h3>
                  <p>Buy a coin and it lands here as a private note. Nobody else can see it.</p>
                  <Link to="/coins" className="btn btn-black btn-sm">
                    Browse coins
                  </Link>
                </div>
              ) : (
                notes
                  .slice()
                  .sort((a, b) => b.createdAt - a.createdAt)
                  .map((n) => {
                    const c = n.coinId ? coins[n.coinId] : undefined
                    const now = c ? n.amount * c.priceUsd : n.amount
                    return (
                      <div className="note-row" key={n.id}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          {c ? (
                            <CoinAvatar coin={c} size={36} />
                          ) : (
                            <span style={{ width: 36, height: 36, borderRadius: 8, background: '#2775ca', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 13 }}>
                              $
                            </span>
                          )}
                          <div>
                            <b style={{ display: 'block' }}>{c ? `$${c.ticker}` : 'USDC'}</b>
                            <span className="small">Note {n.id.slice(0, 6)}, {ago(n.createdAt)} old</span>
                          </div>
                        </div>
                        <div className="num">
                          <div className="small">Amount</div>
                          {shown ? (n.kind === 'usdc' ? usd(n.amount, 2) : num(n.amount)) : <span className="masked"><Redacted label="Hidden amount" /></span>}
                        </div>
                        <div className="num">
                          <div className="small">Value</div>
                          {shown ? usd(now, 2) : <span className="masked"><Redacted label="Hidden value" /></span>}
                        </div>
                        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                          {c ? (
                            <Link to={`/coin/${c.id}`} className="btn btn-line btn-sm">
                              Trade
                            </Link>
                          ) : (
                            <button className="btn btn-black btn-sm" onClick={() => withdraw(n)}>
                              Withdraw to Phantom
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  })
              )}
            </div>

            {fees.length > 0 && (
              <div className="panel">
                <div className="panel-head">
                  <h2 className="h3">Creator fees</h2>
                  <span className="small">From coins you launched</span>
                </div>
                {fees.map((f) => {
                  const c = coins[f.coinId]
                  return (
                    <div className="note-row" key={f.coinId}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        {c && <CoinAvatar coin={c} size={36} />}
                        <div>
                          <b style={{ display: 'block' }}>{c ? `$${c.ticker}` : short(f.coinId)}</b>
                          <span className="small">Your coin</span>
                        </div>
                      </div>
                      <div className="num">
                        <div className="small">Unclaimed</div>
                        {usd(f.unclaimedUsd, 2)}
                      </div>
                      <div className="num">
                        <div className="small">Claimed</div>
                        {usd(f.claimedUsd, 2)}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <button className="btn btn-black btn-sm" onClick={() => claim(f)} disabled={f.unclaimedUsd < 0.01}>
                          Claim
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          <aside>
            <div className="panel">
              <div className="panel-head">
                <h2 className="h3">Your account</h2>
              </div>
              <div className="panel-body">
                <div className="kv">
                  <span>Notes value</span>
                  <b>{shown ? usd(value, 2) : <Redacted w={70} h={13} label="Hidden value" />}</b>
                </div>
                <div className="kv">
                  <span>Phantom</span>
                  <CopyAddr value={w.address} label="" a={4} b={4} />
                </div>
                <div className="kv">
                  <span>Starknet account</span>
                  {w.starknet && <CopyAddr value={w.starknet} label="" />}
                </div>
                <p className="small" style={{ margin: '12px 0 0' }}>
                  Your Starknet account is created from a signature in Phantom, so the same wallet always opens the same notes. The account holds your keys to
                  the pool, never your coins in public.
                </p>
              </div>
            </div>
            <div className="privacy-note">
              <Redacted w={26} h={10} />
              <span>Withdrawals leave the pool through the bridge, so the Phantom address that receives them is not linked to what you bought.</span>
            </div>
          </aside>
        </div>
      )}

      {flow && (
        <FlowModal
          title={flow.title}
          steps={flow.kind === 'withdraw' ? WITHDRAW_STEPS : CLAIM_STEPS}
          progress={flow.progress}
          error={flow.error}
          result={flow.result}
          onClose={() => setFlow(null)}
        />
      )}
    </>
  )
}
