import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Le sas de Zak', short_name: 'Le sas', description: 'Le sas : espace privé.',
    start_url: '/', display: 'standalone', orientation: 'any', lang: 'fr',
    background_color: '#0B0B10', theme_color: '#0B0B10',
    icons: [
      { src: '/icone-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icone-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icone-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
