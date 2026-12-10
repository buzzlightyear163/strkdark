import { Link } from 'react-router-dom'
import { Redacted } from '../components/bits'

export function NotFound() {
  return (
    <div className="wrap empty" style={{ padding: '120px 28px' }}>
      <h1 className="display h2">
        This page is <Redacted w={180} h={40} label="redacted" />
      </h1>
      <p>Nothing lives at this address. Head back to the coins.</p>
      <Link to="/coins" className="btn btn-black">
        Browse coins
      </Link>
    </div>
  )
}
