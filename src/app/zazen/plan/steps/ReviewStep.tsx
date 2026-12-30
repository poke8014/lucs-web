import type { AskId } from '../../lib/asks'
import { answersFor } from '../../lib/answers'
import type { StepId } from '../../lib/types'
import { CardHead } from '../../ui'
import type { GoalStepProps } from '../stepTypes'

export type ChangeAnswer = (step: StepId, ask?: AskId) => void

/** Tells the planner which answer to return to after changing it. */
export function answerKey(step: StepId, ask?: AskId): string {
  return ask ?? step
}

/** Every question about one goal and its answer, in one place, each with a way to change it. */
export function ReviewStep({
  goal,
  plan,
  finishing,
  onChange,
}: GoalStepProps & {
  /** It ends setting up a goal, instead of being opened from the deck. */
  finishing: boolean
  onChange: ChangeAnswer
}) {
  return (
    <>
      <CardHead title={finishing ? 'You have a plan.' : 'Your answers'} />
      <dl>
        {answersFor(goal, plan.company === 'friends').map(({ step, ask, question, groups }, i) => (
          <div key={i} data-answer={answerKey(step, ask)} tabIndex={-1} className="zz-answer">
            <dt className="zz-label">{question}</dt>
            <dd className="zz-answer-lines">
              {groups.length === 0 ? (
                <p className="zz-hint">Not answered</p>
              ) : (
                groups.map((group, g) => (
                  <div key={g}>
                    {group.map(({ label, text }, n) => (
                      <p key={n} className="break-words">
                        {label && <span className="text-[var(--zz-muted)]">{label} </span>}
                        <span className="zz-hand">{text}</span>
                      </p>
                    ))}
                  </div>
                ))
              )}
            </dd>
            <dd>
              <button
                type="button"
                className="zz-link"
                aria-label={`${groups.length === 0 ? 'Answer' : 'Change'}: ${question}`}
                onClick={() => onChange(step, ask)}
              >
                {groups.length === 0 ? 'Answer' : 'Change'}
              </button>
            </dd>
          </div>
        ))}
      </dl>
    </>
  )
}
