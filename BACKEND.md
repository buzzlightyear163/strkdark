# STRKDARK backend plan

The frontend is complete and runs on a demo backend (`src/lib/mock.ts`).
Every call the UI makes goes through one interface, `Backend` in
`src/lib/backend.ts`. To go live: implement `live` in that file with the same
shapes, then set `SITE.demoMode = false` in `src/config.ts`. The UI does not
change.

## What each call must do

| Call | On chain |
|---|---|
| `coins()`, `coin(id)` | Read coins from our factory contract on Starknet (indexer over factory + curve events). |
| `trades()`, `allTrades()`, `series()`, `subscribe()` | Index curve `Buy`/`Sell` events and Ekubo swaps after graduation. Push new trades over a websocket. Buyer is always the privacy pool, never a user. |
| `quoteBuy()`, `quoteSell()` | Call the curve contract's quote view (same math as `src/lib/curve.ts`). |
| `buy()` | 1. Phantom signs a Solana tx: SOL → USDC (Jupiter) and Circle CCTP burn to Starknet. 2. USDC mints on Starknet into the STRK20 privacy pool via the CCTP inbound route (exempt from deposit screening). 3. Private invoke: pool withdraws USDC to our curve anonymizer, which buys and returns the coins as an open note to the user. |
| `sell()` | Private invoke with the coin note: anonymizer sells to the curve, returns a USDC note. |
| `withdraw()` | Pool → Bridge OutboundAnonymizer → CCTP to Solana → user's Phantom address. |
| `launch()` | Phantom pays fee + dev buy over CCTP. Factory deploys the token (base: keep-starknet-strange/unruggable.meme), opens the curve, records the public dev buy with a 30 day lock. |
| `notes()` | Discover the user's notes with their viewing key (STRK20 discovery service). |
| `fees()`, `claim()` | Read creator fee accrual from the curve; claim into a private USDC note. |

## Starknet account from Phantom

The user's Starknet account is derived from a Phantom `signMessage`
(deterministic key from the signature), the same pattern STRKFUN uses. The
frontend already shows it; replace `starknetAccountFor()` in
`src/lib/wallet.tsx` with the real derivation.

## Open questions to settle first

1. **Screening.** Every deposit into the STRK20 pool from a Starknet address
   needs a fresh signature from the pool's screener, which only serves
   credentialed partners. The CCTP bridge route is listed as exempt. Test a
   real small deposit through that route before anything else.
2. **Proving.** The privacy SDK needs a proving service. Self-hosting needs
   heavy hardware; the hosted gateway's terms for third-party apps are not
   documented. Ask Starknet (they invite teams on the RFP page).
3. **Token support.** Check that new coins can be held as notes in the pool,
   or whether governance has to add each token.
4. **Curve anonymizer.** Check whether a new Invoke Anonymizer (our curve
   helper) can be called by the pool without an allowlist.

References:
- https://docs.starknet.io/build/starknet-privacy/overview
- https://strk20.starknet.io/docs
- https://github.com/starkware-libs/starknet-privacy
- https://strk20.starknet.io/rfp/confidential-token-launch
