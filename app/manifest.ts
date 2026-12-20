import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'PAI Gspace — Global Workspace',
    short_name: 'PAI Gspace',
    description:
      'Real-time Global Workspace Theory (GWT) consciousness bus, live edge telemetry, and *.axiomid.app protocol control plane.',
    start_url: '/',
    display: 'standalone',
    background_color: '#030712',
    theme_color: '#030712',
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
      { src: '/apple-icon', sizes: '180x180', type: 'image/png' },
    ],
  }
}
