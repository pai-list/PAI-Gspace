import React, { type ReactNode } from 'react'
import type { Metadata, Viewport } from 'next'
import { IBM_Plex_Sans_Arabic, JetBrains_Mono, Space_Grotesk } from 'next/font/google'
import { ThemeProvider } from 'next-themes'
import './globals.css'

const grotesk = Space_Grotesk({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-space',
})

const jetBrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-jetbrains',
})

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-arabic',
})

const title = 'PAI Gspace — Global Workspace | مساحة العمل العالمية'
const description =
  'Real-time Global Workspace Theory (GWT) consciousness bus, live edge latency telemetry, and *.axiomid.app sovereign protocol constellation — EN / AR / ZH / HI.'

export const metadata: Metadata = {
  metadataBase: new URL('https://gspace.axiomid.app'),
  title: {
    default: title,
    template: '%s | PAI Gspace',
  },
  description,
  applicationName: 'PAI Gspace',
  category: 'technology',
  keywords: [
    'PAI Gspace',
    'Global Workspace',
    'AxiomID',
    'AuraOS',
    'AI agents',
    'Pi Network',
    'MCP',
    'Edge Telemetry',
  ],
  authors: [{ name: 'PAI Universe', url: 'https://www.axiomid.app' }],
  creator: 'PAI Universe',
  publisher: 'PAI Universe',
  manifest: '/manifest.webmanifest',
  alternates: {
    canonical: 'https://gspace.axiomid.app',
  },
  icons: {
    icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
    shortcut: ['/icon.svg'],
    apple: [{ url: '/apple-icon', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    title,
    description,
    url: 'https://gspace.axiomid.app',
    siteName: 'PAI Gspace',
    type: 'website',
    locale: 'en_US',
    alternateLocale: ['ar_SA', 'zh_CN', 'hi_IN'],
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'PAI Gspace — Global Workspace Mesh on gspace.axiomid.app',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: ['/opengraph-image'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#030712' },
    { media: '(prefers-color-scheme: dark)', color: '#030712' },
  ],
}

export default function RootLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${grotesk.variable} ${jetBrainsMono.variable} ${ibmPlexArabic.variable} antialiased bg-[#030712] text-slate-100 min-h-screen`}
      >
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
