import { answersFor } from '../lib/answers'
import type { Goal, StepId } from '../lib/types'
import { CardHead } from '../ui'

/** What was answered about one goal, each with its own way in to change it. */
export default function AnswersPage({ goal, onChange }: { goal: Goal; onChange: (step: StepId) => void }) {
  return (
    <>
      <CardHead
        subject={goal.title}
        title="Your answers"
        lede="Change any of these. If your card is already written, change it there too."
      />
      <dl>
        {answersFor(goal).map(({ step, label, lines }) => (
          <div key={step} className="zz-answer">
            <dt className="zz-label">{label}</dt>
            <dd className="zz-answer-lines">
              {lines.length === 0 ? (
                <p className="zz-hint">Not written yet</p>
              ) : (
                lines.map((line, i) => (
                  <p key={i} className="zz-hand text-lg leading-snug break-words">
                    {line}
                  </p>
                ))
              )}
            </dd>
            <dd>
              <button type="button" className="zz-link" aria-label={`Change: ${label}`} onClick={() => onChange(step)}>
                Change
              </button>
            </dd>
          </div>
        ))}
      </dl>
    </>
  )
}
