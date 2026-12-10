import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/archivo/wdth.css'
import './index.css'
import App from './App.tsx'
import { WalletProvider } from './lib/wallet'
import { ToastProvider } from './components/bits'
import { api } from './lib/backend'

api.start()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <WalletProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </WalletProvider>
    </BrowserRouter>
  </StrictMode>,
)
