import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'GamerToolLab — outils pour joueurs',
    short_name: 'GamerToolLab',
    description: 'Les outils pratiques pour les joueurs, accessibles depuis votre écran d’accueil.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#f4faff',
    theme_color: '#005986',
    icons: [
      { src: '/pwa/icon-192-v2.png', sizes: '192x192', type: 'image/png' },
      { src: '/pwa/icon-512-v2.png', sizes: '512x512', type: 'image/png' },
      { src: '/pwa/icon-maskable-512-v2.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}

