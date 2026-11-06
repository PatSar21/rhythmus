import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// Die Versionsnummer gehoert in die App, nicht nur in den Store: Meldet jemand
// einen Fehler, muss sich feststellen lassen, welcher Stand gemeint ist. Nativ
// liest `appVersion.ts` sie aus dem Paket, im Web kommt sie von hier.
// `scripts/release.sh` schreibt package.json, project.pbxproj und build.gradle
// in einem Zug — es gibt also keine Nummer, die man einzeln pflegen muesste.
// Der Pfad haengt bewusst an import.meta.url und nicht am Arbeitsverzeichnis:
// Vite buendelt diese Datei zum Starten nach node_modules/.vite-temp, und ein
// relatives './package.json' zeigt dann ins Leere. Der Build lief damit noch
// durch, der Dev-Server nicht.
const { version } = JSON.parse(
  readFileSync(fileURLToPath(new URL('./package.json', import.meta.url)), 'utf8'),
)

// https://vite.dev/config/
// Vite liest PORT nicht von selbst. Die Zuweisung von aussen ist noetig, damit
// mehrere Sitzungen parallel arbeiten koennen, ohne sich den Port zu blockieren.
// Wer die Supabase-Anmeldung lokal testen will, braucht dagegen genau 5173 --
// nur der Port ist dort als Weiterleitungsziel hinterlegt. Dann in
// .claude/launch.json "autoPort" auf false setzen.
const port = (fallback: number) => (process.env.PORT ? Number(process.env.PORT) : fallback)

export default defineConfig({
  define: { __APP_VERSION__: JSON.stringify(version) },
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
        globIgnores: ['**/google*.html', 'wissen/**', 'en/**', 'es/**', 'zyklus-app-ohne-konto/**', 'eisprung-berechnen/**', 'periode-berechnen/**', 'presse/**', 'haeufige-fragen/**', 'monats-experimente/**', '404.html'],
        // /wissen sind echte statische Seiten. Ohne diese Ausnahme legt der
        // Service Worker zurueckkehrenden Besucherinnen die App-Huelle darueber,
        // und der Artikel waere weg.
        navigateFallbackDenylist: [/^\/wissen/, /^\/en\//, /^\/es\//, /^\/zyklus-app-ohne-konto/, /^\/eisprung-berechnen/, /^\/periode-berechnen/, /^\/presse/, /^\/haeufige-fragen/, /^\/monats-experimente/],
        navigateFallback: '/index.html',
        // Rezeptfotos (5 MB) und die Schriften des Zyklusberichts gehoeren nicht
        // in den Vorab-Cache; sie werden beim ersten Ansehen gespeichert und
        // sind danach auch offline da.
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.startsWith('/rezepte/') || url.pathname.endsWith('.ttf'),
            handler: 'CacheFirst',
            options: { cacheName: 'rezeptfotos', expiration: { maxEntries: 200 } },
          },
        ],
      },
    }),
  ],
})
