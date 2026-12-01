import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Production is served from https://saidakbar007.github.io/StudentApp/ via GitHub Pages, so every
// root-relative path (manifest start_url/scope, PWA icons, service worker scope) must live under
// this same base. Dev stays at "/" — Vite's dev middleware double-applies a non-root base to
// %BASE_URL% references, which would otherwise break the favicon locally.
const PAGES_BASE = '/StudentApp/'

// https://vite.dev/config/
export default defineConfig(({ command }) => {
  const base = command === 'build' ? PAGES_BASE : '/'

  return {
    base,
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: false,
        includeAssets: ['favicon.svg'],
        manifest: {
          name: 'Автомат.Трекер',
          short_name: 'Автомат',
          lang: 'ru',
          description: 'Трекер успеваемости, ДЗ и расписания для студента',
          theme_color: '#cdbdf0',
          background_color: '#cdbdf0',
          display: 'standalone',
          orientation: 'portrait-primary',
          start_url: base,
          scope: base,
          icons: [
            { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
            { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,svg,png,webp,ico,woff2}'],
          // Without this, a newly-activated service worker only ever takes over tabs opened AFTER
          // it activates — an already-open tab keeps its OLD controller forever, so main.tsx's
          // 'controllerchange' auto-reload listener never fires and a deployed fix never reaches
          // a student who already has the PWA open. clientsClaim makes the new worker claim every
          // open tab the moment it activates, which is what actually triggers that event.
          clientsClaim: true,
          skipWaiting: true,
          runtimeCaching: [
            {
              urlPattern: ({ url }) => url.origin.includes('generativelanguage.googleapis.com'),
              handler: 'NetworkOnly',
            },
          ],
        },
        devOptions: {
          enabled: false,
        },
      }),
    ],
  }
})
