export function usd(n: number, digits?: number): string {
  if (!isFinite(n)) return '$0'
  const a = Math.abs(n)
  if (a >= 1_000_000) return '$' + (n / 1_000_000).toFixed(2) + 'M'
  if (a >= 10_000) return '$' + (n / 1_000).toFixed(1) + 'K'
  if (a >= 1_000) return '$' + (n / 1_000).toFixed(2) + 'K'
  return '$' + n.toFixed(digits ?? (a < 10 ? 2 : 0))
}

export function price(n: number): string {
  if (!n) return '$0'
  if (n >= 0.01) return '$' + n.toFixed(4)
  // 0.0000123 → $0.0₄123
  const s = n.toFixed(14)
  const m = s.match(/^0\.(0+)(\d{3})/)
  if (!m) return '$' + n.toPrecision(3)
  const subs = '₀₁₂₃₄₅₆₇₈₉'
  const zeros = String(m[1].length)
    .split('')
    .map((d) => subs[Number(d)])
    .join('')
  return `$0.0${zeros}${m[2]}`
}

export function num(n: number): string {
  const a = Math.abs(n)
  if (a >= 1_000_000_000) return (n / 1_000_000_000).toFixed(2) + 'B'
  if (a >= 1_000_000) return (n / 1_000_000).toFixed(2) + 'M'
  if (a >= 1_000) return (n / 1_000).toFixed(1) + 'K'
  return n.toFixed(a < 10 ? 2 : 0)
}

export function pct(n: number, signed = true): string {
  const s = n.toFixed(Math.abs(n) < 10 ? 1 : 0) + '%'
  return signed && n > 0 ? '+' + s : s
}

export function ago(ms: number, now = Date.now()): string {
  const s = Math.max(0, Math.floor((now - ms) / 1000))
  if (s < 60) return s + 's'
  const m = Math.floor(s / 60)
  if (m < 60) return m + 'm'
  const h = Math.floor(m / 60)
  if (h < 48) return h + 'h'
  return Math.floor(h / 24) + 'd'
}

export function short(addr: string, a = 6, b = 4): string {
  if (!addr) return ''
  return addr.length <= a + b + 1 ? addr : `${addr.slice(0, a)}…${addr.slice(-b)}`
}

export function until(ms: number, now = Date.now()): string {
  const d = Math.max(0, ms - now)
  const days = Math.floor(d / 86_400_000)
  const hours = Math.floor((d % 86_400_000) / 3_600_000)
  return days > 0 ? `${days}d ${hours}h` : `${hours}h`
}
