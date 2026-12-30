import type { WheelRating } from './lib/types'

/** Split a long area name over two lines at the space nearest its middle. */
function labelLines(area: string): string[] {
  const text = area.length > 24 ? `${area.slice(0, 23)}…` : area
  if (text.length <= 10 || !text.includes(' ')) return [text]
  const mid = text.length / 2
  let best = -1
  for (let i = 0; i < text.length; i++) {
    if (text[i] === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i
  }
  return [text.slice(0, best), text.slice(best + 1)]
}

/**
 * The life-areas wheel as a radar: one spoke per area, 1-10 outward. A
 * lopsided shape is the point. An optional baseline draws dashed underneath
 * for the half-year comparison.
 */
export default function WheelChart({
  ratings,
  baseline,
  size = 280,
}: {
  ratings: WheelRating[]
  baseline?: WheelRating[]
  size?: number
}) {
  const n = ratings.length
  if (n < 3) return null
  const c = size / 2
  const r = size / 2 - 58
  const angle = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / n
  const point = (i: number, score: number) => {
    const d = (Math.max(0, Math.min(10, score)) / 10) * r
    return [c + d * Math.cos(angle(i)), c + d * Math.sin(angle(i))] as const
  }
  const poly = (rs: WheelRating[]) =>
    rs.map((x, i) => point(i, x.score).map((v) => v.toFixed(1)).join(',')).join(' ')

  const baseByArea = baseline ? new Map(baseline.map((b) => [b.area, b.score])) : null
  const baseAligned = baseByArea
    ? ratings.map((x) => ({ area: x.area, score: baseByArea.get(x.area) ?? 0 }))
    : null

  const summary = ratings.map((x) => `${x.area} ${x.score}`).join(', ')

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      width="100%"
      style={{ maxWidth: size }}
      role="img"
      aria-label={`Life areas: ${summary}`}
      // A long name on the side runs into the padding around the chart instead of being cut off.
      className="mx-auto block overflow-visible"
    >
      {[2, 4, 6, 8, 10].map((ring) => (
        <polygon
          key={ring}
          points={ratings.map((_, i) => point(i, ring).join(',')).join(' ')}
          fill="none"
          stroke="var(--zz-rule)"
          strokeOpacity={0.5}
          strokeWidth={ring === 10 ? 1.5 : 1}
        />
      ))}
      {ratings.map((_, i) => {
        const [x, y] = point(i, 10)
        return <line key={i} x1={c} y1={c} x2={x} y2={y} stroke="var(--zz-rule)" strokeOpacity={0.5} strokeWidth={1} />
      })}
      {baseAligned && (
        <polygon
          points={poly(baseAligned)}
          fill="none"
          stroke="var(--zz-muted)"
          strokeWidth={1.5}
          strokeDasharray="4 4"
        />
      )}
      <polygon
        points={poly(ratings)}
        fill="var(--zz-ink-soft)"
        fillOpacity={0.85}
        stroke="var(--zz-ink)"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      {ratings.map((x, i) => {
        if (x.score <= 0) return null
        const [px, py] = point(i, x.score)
        return <circle key={i} cx={px} cy={py} r={3.5} fill="var(--zz-ink)" />
      })}
      {ratings.map((x, i) => {
        const a = angle(i)
        const lx = c + (r + 14) * Math.cos(a)
        const ly = c + (r + 14) * Math.sin(a)
        const cos = Math.cos(a)
        const anchor = Math.abs(cos) < 0.25 ? 'middle' : cos > 0 ? 'start' : 'end'
        const lines = labelLines(x.area)
        return (
          <text
            key={i}
            x={lx}
            y={ly - ((lines.length - 1) * 13) / 2}
            textAnchor={anchor}
            dominantBaseline="middle"
            fontSize={11.5}
            fontWeight={700}
            fill="var(--zz-graphite)"
          >
            {lines.map((line, j) => (
              <tspan key={j} x={lx} dy={j === 0 ? 0 : 13}>
                {line}
              </tspan>
            ))}
          </text>
        )
      })}
    </svg>
  )
}
