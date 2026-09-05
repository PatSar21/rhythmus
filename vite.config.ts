import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
// Vite liest PORT nicht von selbst. Die Zuweisung von aussen ist noetig, damit
// mehrere Sitzungen parallel arbeiten koennen, ohne sich den Port zu blockieren.
// Wer die Supabase-Anmeldung lokal testen will, braucht dagegen genau 5173 --
// nur der Port ist dort als Weiterleitungsziel hinterlegt. Dann in
// .claude/launch.json "autoPort" auf false setzen.
const port = (fallback: number) => (process.env.PORT ? Number(process.env.PORT) : fallback)

export default defineConfig({
  server: { port: port(5173) },
  preview: { port: port(4173) },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.png', 'apple-touch-icon.png'],
      manifest: {
        name: 'Rhythmus',
        short_name: 'Rhythmus',
        description: 'Sport, Ernährung und Energie abgestimmt auf deine Lebensphase und deinen Zyklus.',
        lang: 'de',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#faf3ec',
        theme_color: '#faf3ec',
        icons: [
          { src: '/pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // App-Shell + zuletzt besuchte Seiten funktionieren offline; private Supabase-Daten werden nie gecacht.
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        // Die Google-Bestaetigungsdatei gehoert nicht in den Offline-Cache:
        // Googlebot ruft sie direkt vom Server ab, ein Service Worker laeuft dort nie.
        globIgnores: ['**/google*.html', 'wissen/**', 'zyklus-app-ohne-konto/**', 'eisprung-berechnen/**'],
        // /wissen sind echte statische Seiten. Ohne diese Ausnahme legt der
        // Service Worker zurueckkehrenden Besucherinnen die App-Huelle darueber,
        // und der Artikel waere weg.
        navigateFallbackDenylist: [/^\/wissen/, /^\/zyklus-app-ohne-konto/, /^\/eisprung-berechnen/],
        navigateFallback: '/index.html',
      },
    }),
  ],
})
