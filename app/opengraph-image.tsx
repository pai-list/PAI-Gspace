import { ImageResponse } from 'next/og'

export const alt = 'PAI Gspace — Global Workspace Mesh | gspace.axiomid.app'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 24,
          padding: 64,
          color: '#f8fafc',
          background: 'radial-gradient(circle at 20% 20%, #0b2d4d 0%, #030712 58%, #111827 100%)',
        }}
      >
        <div
          style={{
            width: 116,
            height: 116,
            borderRadius: 28,
            background: 'linear-gradient(135deg, #22d3ee 0%, #3b82f6 52%, #6366f1 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '2px solid rgba(255,255,255,0.35)',
          }}
        >
          <div
            style={{
              width: 68,
              height: 68,
              borderRadius: 999,
              border: '5px solid #ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div style={{ width: 18, height: 18, borderRadius: 999, background: '#ffffff' }} />
          </div>
        </div>
        <div style={{ fontSize: 64, fontWeight: 700, letterSpacing: '-0.03em' }}>PAI Gspace</div>
        <div style={{ fontSize: 28, color: '#cbd5e1', textAlign: 'center', maxWidth: 880 }}>
          Global Workspace Theory (GWT) Consciousness Bus &amp; Live *.axiomid.app Constellation
        </div>
        <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
          <div
            style={{
              borderRadius: 999,
              border: '1px solid rgba(34,211,238,0.45)',
              background: 'rgba(34,211,238,0.14)',
              color: '#67e8f9',
              fontSize: 20,
              padding: '8px 22px',
            }}
          >
            gspace.axiomid.app
          </div>
          <div
            style={{
              borderRadius: 999,
              border: '1px solid rgba(52,211,153,0.45)',
              background: 'rgba(16,185,129,0.14)',
              color: '#6ee7b7',
              fontSize: 20,
              padding: '8px 22px',
            }}
          >
            EN · AR · ZH · HI · Live Edge Telemetry
          </div>
        </div>
      </div>
    ),
    size,
  )
}
