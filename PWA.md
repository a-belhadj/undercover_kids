# Mise en place PWA (Vite + React)

Guide basé sur undercover_kids. Adapte les valeurs à ton projet.

---

## 1. Dépendance

```bash
npm install -D vite-plugin-pwa
```

---

## 2. `vite.config.ts`

```ts
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'Mon App',
        short_name: 'App',
        description: 'Description de mon app',
        theme_color: '#6C5CE7',       // couleur barre navigateur mobile
        background_color: '#FFFFFF',
        display: 'standalone',         // plein écran, sans barre d'adresse
        orientation: 'portrait',       // ou 'any'
        scope: '/',
        start_url: '/',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png}'],
      },
    }),
  ],
})
```

> Si l'app est déployée sous un sous-chemin (ex: GitHub Pages `/mon-repo/`), remplace `/` par ce chemin dans `scope` et `start_url`.

---

## 3. `index.html`

```html
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <meta name="theme-color" content="#6C5CE7" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <link rel="apple-touch-icon" href="/icon-192.png" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
</head>
```

---

## 4. Icônes — `public/`

Fichiers requis :
- `icon-192.png` — icône Android / manifest
- `icon-512.png` — icône haute résolution + maskable
- `favicon.svg` — favicon navigateur

Outil recommandé : [realfavicongenerator.net](https://realfavicongenerator.net) pour générer toutes les tailles.

---

## 5. CSS mobile (`global.css`)

```css
html, body {
  height: 100%;
  overflow: hidden;
  overscroll-behavior: none;       /* désactive le bounce iOS */
}

body {
  -webkit-tap-highlight-color: transparent;  /* supprime le flash au tap */
  user-select: none;
  -webkit-user-select: none;
}
```

---

## Vérification

1. `npm run build && npm run preview`
2. Ouvrir DevTools → onglet **Application** → vérifie Manifest et Service Worker
3. Sur mobile : "Ajouter à l'écran d'accueil" → doit se lancer en standalone
