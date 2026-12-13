// Everything a human may want to change lives here.

export const SITE = {
  name: 'STRKDARK',
  ticker: '$STRKDARK',
  tagline: 'Private launches on Starknet.',
  // Solana CA of $STRKDARK (pump.fun). Leave empty until launch.
  tokenCA: 'J91hXsyrzty33xzr4VUcKQYHoruhuCg7RtK6b4j4Jwf1',
  x: 'https://x.com/',
  // When true the whole site runs on the demo backend in src/lib/mock.ts
  // and shows a small "Demo data" marker in the header.
  demoMode: true,
}

export const FEES = {
  launchSol: 0.02, // paid once by the creator
  tradePct: 1.0, // total fee on every curve trade
  creatorPct: 0.5, // share of the trade fee that goes to the creator
  platformPct: 0.5, // share that buys back $STRKDARK
  bridgeEstimateUsd: 0.4, // shown to users as an estimate for the Circle + pool steps
}

export const CURVE = {
  supply: 1_000_000_000,
  curveSupply: 800_000_000, // sold on the curve, the rest seeds the Ekubo pool
  graduationUsd: 69_000, // market cap at which a coin graduates to Ekubo
  devLockDays: 30,
  maxDevBuyPct: 5,
}

export const LINKS = {
  starknetPrivacyDocs: 'https://docs.starknet.io/build/starknet-privacy/overview',
  strk20: 'https://strk20.starknet.io/',
  rfp: 'https://strk20.starknet.io/rfp/confidential-token-launch',
  privacyRepo: 'https://github.com/starkware-libs/starknet-privacy',
  ekubo: 'https://ekubo.org/',
  circle: 'https://www.circle.com/cross-chain-transfer-protocol',
}
