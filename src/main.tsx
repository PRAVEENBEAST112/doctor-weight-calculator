import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    let refreshing = false
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (refreshing) return
      refreshing = true
      window.location.reload()
    })

    navigator.serviceWorker
      .register('./sw.js', { updateViaCache: 'none' })
      .then((reg) => {
        const notifyUpdate = (worker: ServiceWorker | null) => {
          if (!worker) return
          window.dispatchEvent(
            new CustomEvent('dwc:sw-update', { detail: worker })
          )
        }

        if (reg.waiting) {
          notifyUpdate(reg.waiting)
        }

        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing
          if (!newWorker) return
          newWorker.addEventListener('statechange', () => {
            if (
              newWorker.state === 'installed' &&
              navigator.serviceWorker.controller
            ) {
              notifyUpdate(newWorker)
            }
          })
        })

        // Re-check for updates whenever user reopens the installed app
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') {
            reg.update().catch(() => {})
          }
        })
        setInterval(() => {
          reg.update().catch(() => {})
        }, 60 * 1000)
      })
      .catch(() => {})
  })
}
