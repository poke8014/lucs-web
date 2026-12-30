import { NAME_WIDTH, nameLines } from './lib/pillars'
import type { WheelRating } from './lib/types'

/** The height of a line in a pillar's name. */
const LINE = 16

/** Smaller only for a word too long to fit beside the circle on a narrow phone. */
function labelSize(lines: string[]): number {
  const longest = Math.max(...lines.map((line) => line.length))
  return Math.max(10, Math.min(14, (14 * NAME_WIDTH) / longest))
}

/**
 * The life circle: one spoke per pillar, 1-10 outward. The edge is the ideal
 * self, so the shape shows how close today is. A lopsided one is the point. An
 * optional baseline draws dashed underneath for the half-year comparison.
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
  const r = size / 2 - 62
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
      aria-label={`How close each pillar is to your ideal self, out of 10: ${summary}`}
      // A long name on the side runs into the padding around the chart instead of being cut off.
      className="mx-auto block overflow-visible"
    >
      {[2, 4, 6, 8, 10].map((ring) => (
        <circle
          key={ring}
          cx={c}
          cy={c}
          r={(ring / 10) * r}
          fill="none"
          stroke={ring === 10 ? 'var(--zz-accent)' : 'var(--zz-rule)'}
          strokeOpacity={ring === 10 ? 1 : 0.5}
          strokeWidth={ring === 10 ? 2 : 1}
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
        const lx = c + (r + 12) * Math.cos(a)
        const ly = c + (r + 12) * Math.sin(a)
        const cos = Math.cos(a)
        const anchor = Math.abs(cos) < 0.25 ? 'middle' : cos > 0 ? 'start' : 'end'
        const lines = nameLines(x.area)
        return (
          <text
            key={i}
            x={lx}
            // More lines grow away from the circle: down below it, up above it, both ways beside it.
            y={ly - ((lines.length - 1) * LINE * (1 - Math.sin(a))) / 2}
            textAnchor={anchor}
            dominantBaseline="middle"
            fontSize={labelSize(lines)}
            fontWeight={700}
            fill="var(--zz-graphite)"
          >
            {lines.map((line, j) => (
              <tspan key={j} x={lx} dy={j === 0 ? 0 : LINE}>
                {line}
              </tspan>
            ))}
          </text>
        )
      })}
    </svg>
  )
}
