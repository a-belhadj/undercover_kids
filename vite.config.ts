/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({ command }) => {
  const isDev = command === 'serve' && !process.argv.includes('preview')
  const base = isDev ? '/' : '/undercover_kids/'

  return {
    base,
    resolve: process.env.VITEST ? { conditions: ['browser'] } : undefined, // runtime Svelte navigateur : $effect actif en test
    test: { environment: 'jsdom', include: ['src/**/*.test.ts'] },
    server: { host: true, port: 5173 }, // accessible via l'IP réseau local
    preview: { host: true, port: 4173 },
    plugins: [
      svelte(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.svg'],
        manifest: {
          name: 'Undercover Kids',
          short_name: 'Undercover',
          description: 'Jeu Undercover adapté aux enfants avec des emojis',
          theme_color: '#6C4CF1',
          background_color: '#FFF6E5',
          display: 'standalone',
          orientation: 'portrait',
          scope: base,
          start_url: base,
          icons: [
            { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
            { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
            { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
          ],
        },
        workbox: { globPatterns: ['**/*.{js,css,html,svg,png}'] },
      }),
    ],
  }
})
