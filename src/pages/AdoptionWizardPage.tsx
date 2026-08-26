import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Badge, type BadgeVariant } from '../components/harmony/Badge'
import { Button } from '../components/harmony/Button'
import { Checkbox } from '../components/harmony/Checkbox'
import { Icon } from '../components/harmony/Icon'
import { ShellLayout } from '../components/harmony/ShellLayout'
import { Stepper } from '../components/harmony/Stepper'
import { CP_LEFT_SECTIONS, CP_RIGHT_SECTIONS, CP_SHELL_PROPS } from '../config/cpShell'
import './AdoptionWizardPage.css'

const ADOPTION_STEPS = [
  { label: 'Release Alert' },
  { label: 'Analyse Impact' },
  { label: 'Review & Test' },
  { label: 'Enable Rollout' },
  { label: 'Confirm' },
]

const PRIORITIES = [
  {
    level: 'HIGH',
    variant: 'error' as const,
    capability: 'DCAA Audit Dashboard',
    score: '98/100',
    detail: 'Supports Q4 audit cycle',
  },
  {
    level: 'MEDIUM',
    variant: 'warning' as const,
    capability: 'Enhanced Cost Allocation',
    score: '79/100',
    detail: 'Simplifies 12 cost pools',
  },
  {
    level: 'LOW',
    variant: 'success' as const,
    capability: 'Conditional Approval Bypass',
    score: '69/100',
    detail: 'Nice-to-have optimization',
  },
]

const CAPABILITIES = PRIORITIES.map((priority) => priority.capability)

type AdoptionRouteState = {
  release?: string
}

export function AdoptionWizardPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const routeState = location.state as AdoptionRouteState | null
  const release = routeState?.release ?? '2026.3'
  const [activeStep, setActiveStep] = useState(0)
  const [selectedCapabilities, setSelectedCapabilities] = useState<string[]>(CAPABILITIES)
  const [rolloutMode, setRolloutMode] = useState<'pilot' | 'all-users'>('pilot')
  const [confirmed, setConfirmed] = useState(false)
  const contentHeadingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    contentHeadingRef.current?.focus()
  }, [activeStep])

  const stepContent = useMemo(() => {
    switch (activeStep) {
      case 0:
        return <ReleaseAlertStep release={release} headingRef={contentHeadingRef} />
      case 1:
        return <ImpactStep headingRef={contentHeadingRef} />
      case 2:
        return (
          <ReviewStep
            headingRef={contentHeadingRef}
            selectedCapabilities={selectedCapabilities}
            onSelectionChange={setSelectedCapabilities}
          />
        )
      case 3:
        return (
          <RolloutStep
            headingRef={contentHeadingRef}
            rolloutMode={rolloutMode}
            onRolloutModeChange={setRolloutMode}
          />
        )
      default:
        return (
          <ConfirmStep
            headingRef={contentHeadingRef}
            release={release}
            selectedCapabilities={selectedCapabilities}
            rolloutMode={rolloutMode}
            confirmed={confirmed}
          />
        )
    }
  }, [activeStep, confirmed, release, rolloutMode, selectedCapabilities])

  const handleNext = () => {
    if (activeStep < ADOPTION_STEPS.length - 1) {
      setActiveStep((step) => step + 1)
      return
    }
    setConfirmed(true)
  }

  return (
    <ShellLayout
      {...CP_SHELL_PROPS}
      className="adoption-wizard-shell"
      pageHeaderTitle=""
      companyName="Company name (system/environment name)"
      leftSidebarSections={CP_LEFT_SECTIONS}
      rightSidebarSections={CP_RIGHT_SECTIONS}
    >
      <main className="adoption-wizard" aria-labelledby="adoption-wizard-title">
        <header className="adoption-wizard__titlebar">
          <h1 id="adoption-wizard-title">Release Adoption</h1>
          <div className="adoption-wizard__title-actions">
            <button
              type="button"
              className="adoption-wizard__icon-btn"
              aria-label="Close and return to Orchestration Center"
              onClick={() => navigate('/')}
            >
              <Icon name="x-mark" size="sm" />
            </button>
          </div>
        </header>

        <header className="adoption-wizard__progress">
          <Stepper
            steps={ADOPTION_STEPS}
            activeStep={activeStep}
            className="adoption-wizard__stepper"
          />
        </header>

        <div className="adoption-wizard__content" aria-live="polite">
          {stepContent}
        </div>

        <footer className="adoption-wizard__footer">
          <span className="adoption-wizard__count">
            Step {activeStep + 1} of {ADOPTION_STEPS.length}
          </span>
          <div className="adoption-wizard__actions">
            {confirmed ? (
              <Button
                variant="primary"
                size="md"
                icon="arrow-left"
                onClick={() => navigate('/')}
              >
                Return to Orchestration Center
              </Button>
            ) : (
              <>
                <Button
                  variant="outline"
                  size="md"
                  icon="arrow-left"
                  disabled={activeStep === 0}
                  onClick={() => setActiveStep((step) => Math.max(0, step - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  icon={activeStep === ADOPTION_STEPS.length - 1 ? 'check' : 'arrow-right'}
                  iconPosition="right"
                  disabled={activeStep === 2 && selectedCapabilities.length === 0}
                  onClick={handleNext}
                >
                  {activeStep === ADOPTION_STEPS.length - 1 ? 'Confirm Adoption' : 'Next'}
                </Button>
              </>
            )}
          </div>
        </footer>
      </main>
    </ShellLayout>
  )
}

function ReleaseAlertStep({
  release,
  headingRef,
}: {
  release: string
  headingRef: RefObject<HTMLHeadingElement>
}) {
  return (
    <section className="adoption-step" aria-labelledby="release-alert-heading">
      <h2 id="release-alert-heading" ref={headingRef} tabIndex={-1}>
        Release Alert
      </h2>
      <p className="adoption-step__intro">
        Release {release} is available. The Adoption Agent has analyzed your configuration and
        identified what&apos;s relevant for you.
      </p>

      <section className="adoption-insights" aria-labelledby="adoption-insights-heading">
        <div className="adoption-insights__heading">
          <Badge variant="info" size="medium" icon="information-circle">
            AGENT ANALYSIS
          </Badge>
          <h3 id="adoption-insights-heading">Your Adoption Insights</h3>
        </div>

        <InsightRow label="YOUR PROFILE">
          <strong>GovCon, 8.5K invoices/month, DCAA compliance required</strong>
          <span> — Using AP, PM, GL modules across 250 users</span>
        </InsightRow>
        <InsightRow label="IN THIS RELEASE">
          <strong>8 capabilities released</strong>
          <span> — Agent found 3 relevant for your setup (5 don&apos;t apply to your configuration)</span>
        </InsightRow>
        <InsightRow label="YOUR PRIORITIES">
          <div className="adoption-priorities">
            {PRIORITIES.map((priority) => (
              <div key={priority.capability} className="adoption-priority">
                <PriorityPill variant={priority.variant} label={priority.level} />
                <span>
                  {priority.capability} (Score: {priority.score}) — {priority.detail}
                </span>
              </div>
            ))}
          </div>
        </InsightRow>
        <InsightRow label="TIME IMPACT">
          Testing all 3: ~7 hours · Admin effort: ~12 hours total · Expected annual time savings:
          240+ hours
        </InsightRow>
      </section>
    </section>
  )
}

function ImpactStep({
  headingRef,
}: {
  headingRef: RefObject<HTMLHeadingElement>
}) {
  return (
    <section className="adoption-step" aria-labelledby="impact-heading">
      <h2 id="impact-heading" ref={headingRef} tabIndex={-1}>
        Analyse Impact
      </h2>
      <p className="adoption-step__intro">
        Review the projected operational impact before choosing which capabilities to test.
      </p>
      <div className="adoption-impact-grid">
        <ImpactMetric icon="users" value="250" label="Users in scope" />
        <ImpactMetric icon="clock" value="240+ hrs" label="Annual time savings" />
        <ImpactMetric icon="check-circle" value="3" label="Relevant capabilities" />
      </div>
      <section className="adoption-analysis-card">
        <h3>Configuration impact summary</h3>
        <ul>
          <li>No changes to your current approval chains are required.</li>
          <li>Two capabilities require sandbox validation before production rollout.</li>
          <li>DCAA Audit Dashboard requires the existing audit role assignment.</li>
        </ul>
      </section>
    </section>
  )
}

function ReviewStep({
  headingRef,
  selectedCapabilities,
  onSelectionChange,
}: {
  headingRef: RefObject<HTMLHeadingElement>
  selectedCapabilities: string[]
  onSelectionChange: (capabilities: string[]) => void
}) {
  const toggleCapability = (capability: string, checked: boolean) => {
    onSelectionChange(
      checked
        ? [...selectedCapabilities, capability]
        : selectedCapabilities.filter((item) => item !== capability),
    )
  }

  return (
    <section className="adoption-step" aria-labelledby="review-heading">
      <h2 id="review-heading" ref={headingRef} tabIndex={-1}>
        Review &amp; Test
      </h2>
      <p className="adoption-step__intro">
        Select at least one capability to include in your test plan.
      </p>
      <div className="adoption-selection-list">
        {PRIORITIES.map((priority) => (
          <div key={priority.capability} className="adoption-selection-row">
            <Checkbox
              checked={selectedCapabilities.includes(priority.capability)}
              onChange={(event) => toggleCapability(priority.capability, event.target.checked)}
              label={priority.capability}
            />
            <PriorityPill variant={priority.variant} label={priority.level} />
            <span>{priority.detail}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

function RolloutStep({
  headingRef,
  rolloutMode,
  onRolloutModeChange,
}: {
  headingRef: RefObject<HTMLHeadingElement>
  rolloutMode: 'pilot' | 'all-users'
  onRolloutModeChange: (mode: 'pilot' | 'all-users') => void
}) {
  return (
    <section className="adoption-step" aria-labelledby="rollout-heading">
      <h2 id="rollout-heading" ref={headingRef} tabIndex={-1}>
        Enable Rollout
      </h2>
      <p className="adoption-step__intro">
        Choose how the selected capabilities will be enabled after testing.
      </p>
      <div className="adoption-rollout-options" role="radiogroup" aria-label="Rollout approach">
        <label className="adoption-rollout-option">
          <input
            type="radio"
            name="rollout"
            value="pilot"
            checked={rolloutMode === 'pilot'}
            onChange={() => onRolloutModeChange('pilot')}
          />
          <span>
            <strong>Pilot group</strong>
            <small>Enable for 25 finance users first, then expand after seven days.</small>
          </span>
        </label>
        <label className="adoption-rollout-option">
          <input
            type="radio"
            name="rollout"
            value="all-users"
            checked={rolloutMode === 'all-users'}
            onChange={() => onRolloutModeChange('all-users')}
          />
          <span>
            <strong>All eligible users</strong>
            <small>Enable for all 250 users immediately after successful testing.</small>
          </span>
        </label>
      </div>
    </section>
  )
}

function ConfirmStep({
  headingRef,
  release,
  selectedCapabilities,
  rolloutMode,
  confirmed,
}: {
  headingRef: RefObject<HTMLHeadingElement>
  release: string
  selectedCapabilities: string[]
  rolloutMode: 'pilot' | 'all-users'
  confirmed: boolean
}) {
  if (confirmed) {
    return (
      <section className="adoption-step adoption-confirmed" aria-labelledby="confirmed-heading">
        <Icon name="check-circle" size="xl" />
        <h2 id="confirmed-heading" ref={headingRef} tabIndex={-1}>
          Adoption plan confirmed
        </h2>
        <p>
          Release {release} is ready for the {rolloutMode === 'pilot' ? 'pilot group' : 'full'} rollout.
        </p>
      </section>
    )
  }

  return (
    <section className="adoption-step" aria-labelledby="confirm-heading">
      <h2 id="confirm-heading" ref={headingRef} tabIndex={-1}>
        Confirm
      </h2>
      <p className="adoption-step__intro">
        Review your adoption plan before enabling the selected release capabilities.
      </p>
      <dl className="adoption-summary">
        <div>
          <dt>Release</dt>
          <dd>{release}</dd>
        </div>
        <div>
          <dt>Capabilities</dt>
          <dd>{selectedCapabilities.join(', ')}</dd>
        </div>
        <div>
          <dt>Rollout</dt>
          <dd>{rolloutMode === 'pilot' ? '25-user pilot group' : 'All 250 eligible users'}</dd>
        </div>
        <div>
          <dt>Estimated testing</dt>
          <dd>Approximately 7 hours</dd>
        </div>
      </dl>
    </section>
  )
}

function PriorityPill({
  variant,
  label,
}: {
  variant: Extract<BadgeVariant, 'error' | 'warning' | 'success'>
  label: string
}) {
  return (
    <Badge variant={variant} size="medium">
      {label}
    </Badge>
  )
}

function InsightRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="adoption-insight-row">
      <div className="adoption-insight-row__label">{label}</div>
      <div className="adoption-insight-row__value">{children}</div>
    </div>
  )
}

function ImpactMetric({ icon, value, label }: { icon: string; value: string; label: string }) {
  return (
    <div className="adoption-impact-metric">
      <Icon name={icon} size="lg" />
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  )
}
