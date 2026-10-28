import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Capacitor } from '@capacitor/core'
import { App as CapApp } from '@capacitor/app'
import { TextZoom } from '@capacitor/text-zoom'
import './index.css'
import { applyPreference, getStoredPreference, watchSystemTheme } from './lib/theme'
import App from './App.tsx'
import { starteNetzprotokoll } from './lib/netzprotokoll'

// Vor allem anderen: Die Seite "Was Rhythmus über dich weiß" zeigt jeden
// Netzwerkzugriff dieser Sitzung, also muss die Aufzeichnung zuerst laufen.
starteNetzprotokoll()

// In der nativen Huelle Zoom sperren. `touch-action: manipulation` allein reicht
// hier nicht: WKWebView zoomt trotzdem beim Doppeltipp, und die Ansicht bleibt
// danach dauerhaft vergroessert — der Inhalt ist rechts abgeschnitten. Nur die
// Viewport-Grenzen greifen zuverlaessig, und WKWebView beachtet sie (anders als
// Safari im Web). Deshalb ausschliesslich nativ, damit die Website weiterhin
// zoombar bleibt.
if (Capacitor.isNativePlatform()) {
  document
    .querySelector('meta[name="viewport"]')
    ?.setAttribute(
      'content',
      'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover',
    )
}

// Weil der Zoom nativ gesperrt ist, folgt die Schrift dort der Systemeinstellung
// (iOS: Dynamic Type, Android: Schriftgröße). Bei der Standardgröße ist der Wert 1,
// es ändert sich also nichts. Gedeckelt bei 200 %: bis dahin ist jeder Bildschirm
// geprüft. Beim Zurückkehren in die App erneut, falls die Einstellung geändert wurde.
if (Capacitor.isNativePlatform()) {
  const schriftAnpassen = async () => {
    try {
      const { value } = await TextZoom.getPreferred()
      await TextZoom.set({ value: Math.min(Math.max(value, 1), 2) })
    } catch {
      /* ohne Plugin bleibt es bei 100 % */
    }
  }
  void schriftAnpassen()
  void CapApp.addListener('resume', schriftAnpassen)
}

// Der Service Worker übernimmt bei jedem Deploy automatisch die Kontrolle (skipWaiting +
// clientsClaim), lädt aber bereits offene Tabs nicht von selbst neu — ohne diesen Listener
// bleiben Nutzerinnen auf einem veralteten, zwischengespeicherten Stand hängen.
if ('serviceWorker' in navigator) {
  let reloading = false
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloading) return
    reloading = true
    window.location.reload()
  })
}

// Gespeicherte Wahl anwenden und bei "Automatisch" auf Systemwechsel reagieren.
applyPreference(getStoredPreference())
watchSystemTheme()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
