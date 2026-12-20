import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(135deg, #22d3ee 0%, #3b82f6 52%, #6366f1 100%)',
          borderRadius: 42,
        }}
      >
        <div
          style={{
            width: 112,
            height: 112,
            borderRadius: 999,
            border: '8px solid rgba(255,255,255,0.92)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(15,23,42,0.28)',
          }}
        >
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: 999,
              background: '#ffffff',
            }}
          />
        </div>
      </div>
    ),
    size,
  )
}
