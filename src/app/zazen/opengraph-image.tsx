import { ImageResponse } from 'next/og'
import { HALFWAY, WEEKS } from './lib/card'

export const alt = 'Zazen. Consistent effort, lasting momentum.'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

/** The picture under a shared link: the start screen, as an index card with its thirteen boxes. */
export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#e3e7e3' }}>
        <div
          style={{
            width: 980,
            height: 470,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '44px 60px 52px',
            background: '#fffefa',
            borderRadius: 8,
            boxShadow: '0 24px 40px rgba(28, 40, 36, 0.22)',
            transform: 'rotate(-1.2deg)',
            color: '#25282d',
          }}
        >
          <div style={{ display: 'flex', fontSize: 150, letterSpacing: -6, borderBottom: '5px solid #d4524b', paddingBottom: 14 }}>
            Zazen
          </div>
          <div style={{ display: 'flex', fontSize: 44, color: '#5f656d' }}>Consistent effort, lasting momentum.</div>
          <div style={{ display: 'flex', gap: 14 }}>
            {Array.from({ length: WEEKS }, (_, i) => (
              <div
                key={i}
                style={{
                  width: 46,
                  height: 46,
                  marginLeft: i === HALFWAY ? 14 : 0,
                  border: '3px solid #5f656d',
                  borderRadius: 5,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    ),
    size,
  )
}
