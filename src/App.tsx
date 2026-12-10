import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { Home } from './pages/Home'
import { Coins } from './pages/Coins'
import { CoinPage } from './pages/CoinPage'
import { Launch } from './pages/Launch'
import { Notes } from './pages/Notes'
import { Docs } from './pages/Docs'
import { NotFound } from './pages/NotFound'

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <>
      <ScrollTop />
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/coins" element={<Coins />} />
          <Route path="/coin/:id" element={<CoinPage />} />
          <Route path="/launch" element={<Launch />} />
          <Route path="/notes" element={<Notes />} />
          <Route path="/docs" element={<Docs />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}
