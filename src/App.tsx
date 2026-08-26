import { useEffect, useMemo, useState, type MouseEvent } from 'react'
import { createPortal } from 'react-dom'
import clsx from 'clsx'
import { Routes, Route, useNavigate } from 'react-router-dom'
import { ShellLayout } from './components/harmony/ShellLayout'
import type { ShellLayoutProps } from './components/harmony/ShellLayout'
import { Alert } from './components/harmony/Alert'
import { Card } from './components/harmony/Card'
import { Button } from './components/harmony/Button'
import { TabStrip } from './components/harmony/TabStrip'
import { Table } from './components/harmony/Table'
import type { LifecycleBarChartBar } from './components/harmony/LifecycleBarChart'
import { Dropdown, type Option } from './components/harmony/Dropdown'
import { NotificationBadge } from './components/harmony/NotificationBadge'
import { Link } from './components/harmony/Link'
import { Icon } from './components/harmony/Icon'
import { ComponentGalleryPage } from './pages/ComponentGalleryPage'
import { ComponentDemoPage } from './pages/ComponentDemoPage'
import { RightSidebarPanelDemosPage } from './pages/RightSidebarPanelDemosPage'
import { AdoptionWizardPage } from './pages/AdoptionWizardPage'
import { CP_LEFT_SECTIONS, CP_RIGHT_SECTIONS, CP_SHELL_PROPS } from './config/cpShell'

/** Default product theme for the designer preview (change via document.documentElement.classList if needed). */
const DEFAULT_THEME = 'theme-cp'

/**
 * Per-theme ShellLayout prop defaults.
 * When DEFAULT_THEME changes, HomeShell automatically picks up the correct
 * footer visibility, floating nav, sidebar variant, product name, and logo.
 */
const THEME_SHELL_PROPS: Record<string, Partial<ShellLayoutProps>> = {
  'theme-cp': {
    ...CP_SHELL_PROPS,
  },
  'theme-vp': {
    productName: 'VP',
    logoSrc: '/logos/CPVPLogo.svg',
    showFooter: true,
    leftSidebarVariant: 'vp',
    rightSidebarVariant: 'vp',
  },
  'theme-ppm': {
    productName: 'PPM',
    logoSrc: '/logos/PPMLogo.svg',
    showFooter: true,
    leftSidebarVariant: 'ppm',
    rightSidebarVariant: 'ppm',
  },
  'theme-maconomy': {
    productName: 'Maconomy',
    logoSrc: '/logos/MacLogo.svg',
    showFooter: true,
    leftSidebarVariant: 'maconomy',
    rightSidebarVariant: 'maconomy',
  },
}

/** Orchestration Center primary tabs. */
const CURRENT_RELEASE = '2026.3'

const RELEASE_OPTIONS: Option[] = [
  { value: '2026.3', label: '2026.3' },
  { value: '2026.2', label: '2026.2' },
  { value: '2026.1', label: '2026.1' },
  { value: '2025.4', label: '2025.4' },
  { value: '2025.3', label: '2025.3' },
]

const OC_MAIN_TAB_IDS = ['overview', 'exceptions'] as const

const OC_TAB_LABELS: Record<(typeof OC_MAIN_TAB_IDS)[number], string> = {
  overview: 'Overview',
  exceptions: 'Exceptions Management',
}

type OrchestratorMetric = {
  id: string
  label: string
  value: string
}

const ORCHESTRATOR_METRICS: OrchestratorMetric[] = [
  { id: 'active-agents', label: 'Active Agents', value: '10' },
  { id: 'automation-rate', label: 'Automation Rate', value: '75%' },
  { id: 'ai-suggestions-applied', label: 'AI Suggestions Applied', value: '80%' },
  { id: 'close-duration', label: 'Close Duration', value: '1 Day' },
  { id: 'prior-period-close-duration', label: 'Prior Period Close Duration', value: '3 Days' },
]

type OrchestratorAgentStatus = 'completed' | 'review' | 'exception'

const ORCHESTRATOR_STATUS_META: Record<
  OrchestratorAgentStatus,
  { label: string; icon: string }
> = {
  completed: { label: 'All Processes Completed', icon: 'check-circle' },
  review: { label: 'Review', icon: 'exclamation-triangle' },
  exception: { label: 'Exception', icon: 'exclamation-circle' },
}

type OrchestratorTaskMetric = {
  count: number
  label: string
  /** Flagged counts link to the Exceptions Management queue when non-zero. */
  flagged?: boolean
}

type OrchestratorTask = {
  id: string
  label: string
  metrics: OrchestratorTaskMetric[]
}

type OrchestratorAgent = {
  id: string
  name: string
  icon: string
  status: OrchestratorAgentStatus
  tasks: OrchestratorTask[]
}

type OrchestratorStage = {
  id: string
  label: string
  description: string
  agents: OrchestratorAgent[]
}

const ORCHESTRATOR_STAGES: OrchestratorStage[] = [
  {
    id: 'stage-1',
    label: 'Stage 1',
    description: 'Day-to-Day Transactions',
    agents: [
      {
        id: 'transaction-review-agent',
        name: 'Transaction Review Agent',
        icon: 'arrow-path',
        status: 'completed',
        tasks: [
          {
            id: 'scan-unposted-transactions',
            label: 'Scan for Unposted Transactions',
            metrics: [{ count: 25, label: 'Auto-Posted' }],
          },
          {
            id: 'review-journal-entries',
            label: 'Review Journal Entries',
            metrics: [
              { count: 5, label: 'Reviewed' },
              { count: 2, label: 'Flagged', flagged: true },
            ],
          },
          {
            id: 'review-po-vouchers',
            label: 'Review PO Vouchers',
            metrics: [
              { count: 5, label: 'Reviewed' },
              { count: 0, label: 'Flagged', flagged: true },
            ],
          },
          {
            id: 'review-ap-vouchers',
            label: 'Review AP Vouchers',
            metrics: [
              { count: 15, label: 'Reviewed' },
              { count: 5, label: 'Flagged', flagged: true },
            ],
          },
        ],
      },
      {
        id: 'billing-review-agent',
        name: 'Billing Review Agent',
        icon: 'book-open',
        status: 'completed',
        tasks: [
          {
            id: 'scan-unposted-bills',
            label: 'Scan for Unposted Bills',
            metrics: [{ count: 25, label: 'Auto-Posted' }],
          },
          {
            id: 'review-of-bills',
            label: 'Review of Bills',
            metrics: [
              { count: 10, label: 'Reviewed' },
              { count: 1, label: 'Flagged', flagged: true },
            ],
          },
        ],
      },
      {
        id: 'time-expense-auditor',
        name: 'Time & Expense Auditor',
        icon: 'chart-bar',
        status: 'completed',
        tasks: [
          {
            id: 'review-timesheet-submissions',
            label: 'Review Timesheet Submissions',
            metrics: [
              { count: 50, label: 'Reviewed' },
              { count: 0, label: 'Flagged', flagged: true },
            ],
          },
          {
            id: 'check-expense-report-approvals',
            label: 'Check Expense Report Approvals',
            metrics: [
              { count: 5, label: 'Reviewed' },
              { count: 0, label: 'Flagged', flagged: true },
            ],
          },
          {
            id: 'scan-unposted-labor',
            label: 'Scan for Unposted Labor',
            metrics: [{ count: 25, label: 'Auto-Posted' }],
          },
        ],
      },
    ],
  },
  {
    id: 'stage-2',
    label: 'Stage 2',
    description: 'Accounting Entries and Analysis',
    agents: [
      {
        id: 'journal-entry-agent',
        name: 'Journal Entry Agent',
        icon: 'book-open',
        status: 'review',
        tasks: [
          {
            id: 'generate-recurring-journal-entries',
            label: 'Generate Recurring Journal Entries',
            metrics: [
              { count: 5, label: 'Created' },
              { count: 5, label: 'Reviewed' },
            ],
          },
        ],
      },
      {
        id: 'project-analysis-agent',
        name: 'Project Analysis Agent',
        icon: 'book-open',
        status: 'exception',
        tasks: [
          {
            id: 'analyze-revenue',
            label: 'Analyze Revenue',
            metrics: [
              { count: 10, label: 'Reviewed' },
              { count: 1, label: 'Flagged', flagged: true },
            ],
          },
        ],
      },
      {
        id: 'bank-reconciliation-agent',
        name: 'Bank Reconciliation Agent',
        icon: 'book-open',
        status: 'review',
        tasks: [
          {
            id: 'download-bank-statements',
            label: 'Download Bank Statements',
            metrics: [{ count: 15, label: 'Imported' }],
          },
        ],
      },
    ],
  },
]

function orchestratorTaskFlaggedCount(task: OrchestratorTask): number {
  return task.metrics.reduce((total, m) => total + (m.flagged ? m.count : 0), 0)
}

type OrchestratorExceptionRow = {
  id: string
  stage: string
  agent: string
  task: string
  flagged: number
  status: OrchestratorAgentStatus
}

/** Flattens every task carrying a non-zero flagged count into the exceptions queue. */
function orchestratorExceptionRows(stages: OrchestratorStage[]): OrchestratorExceptionRow[] {
  const rows: OrchestratorExceptionRow[] = []
  for (const stage of stages) {
    for (const agent of stage.agents) {
      for (const task of agent.tasks) {
        const flagged = orchestratorTaskFlaggedCount(task)
        if (flagged === 0) continue
        rows.push({
          id: `${agent.id}--${task.id}`,
          stage: stage.label,
          agent: agent.name,
          task: task.label,
          flagged,
          status: agent.status,
        })
      }
    }
  }
  return rows
}

function OrchestratorAgentStatusPill({ status }: { status: OrchestratorAgentStatus }) {
  const { label, icon } = ORCHESTRATOR_STATUS_META[status]
  return (
    <span className={`agent-card__status agent-card__status--${status}`}>
      <Icon name={icon} size="sm" className="agent-card__status-icon" />
      <span className="agent-card__status-label">{label}</span>
    </span>
  )
}

function OrchestratorTaskMetricLine({
  task,
  agentName,
  exception,
}: {
  task: OrchestratorTask
  agentName: string
  exception: boolean
}) {
  return (
    <p className={clsx('agent-task__metrics', exception && 'agent-task__metrics--exception')}>
      {task.metrics.map((metric, index) => (
        <span key={metric.label}>
          {index > 0 && (
            <span className="agent-task__metric-separator" aria-hidden>
              {' / '}
            </span>
          )}
          {metric.flagged && metric.count > 0 ? (
            <Link
              href="#"
              size="small"
              title={`Review ${metric.count} flagged items from ${task.label}`}
              aria-label={`${agentName}: review ${metric.count} flagged items from ${task.label}`}
              onClick={(e: MouseEvent<HTMLAnchorElement>) => {
                e.preventDefault()
              }}
            >
              {metric.count} {metric.label}
            </Link>
          ) : (
            `${metric.count} ${metric.label}`
          )}
        </span>
      ))}
    </p>
  )
}

function OrchestratorAgentCard({ agent }: { agent: OrchestratorAgent }) {
  const exception = agent.status === 'exception'
  return (
    <article
      className="agent-card"
      aria-label={`${agent.name}: ${ORCHESTRATOR_STATUS_META[agent.status].label}`}
    >
      <header className="agent-card__header">
        <span className="agent-card__identity">
          <Icon name={agent.icon} size="sm" className="agent-card__icon" />
          <h3 className="agent-card__name">{agent.name}</h3>
        </span>
        <OrchestratorAgentStatusPill status={agent.status} />
      </header>
      <ul className="agent-card__tasks">
        {agent.tasks.map((task) => (
          <li key={task.id} className="agent-task">
            <p className="agent-task__label">{task.label}</p>
            <OrchestratorTaskMetricLine
              task={task}
              agentName={agent.name}
              exception={exception}
            />
          </li>
        ))}
      </ul>
    </article>
  )
}

function OrchestratorStageSection({ stage }: { stage: OrchestratorStage }) {
  const headingId = `oc-${stage.id}-heading`
  return (
    <section className="orchestrator-stage" aria-labelledby={headingId}>
      <h2 id={headingId} className="orchestrator-stage__title">
        {stage.label}
      </h2>
      <p className="orchestrator-stage__description">{stage.description}</p>
      <div className="orchestrator-stage__agents">
        {stage.agents.map((agent) => (
          <OrchestratorAgentCard key={agent.id} agent={agent} />
        ))}
      </div>
    </section>
  )
}

function OrchestratorExceptionsTableBody({ rows }: { rows: OrchestratorExceptionRow[] }) {
  return (
    <tbody>
      {rows.length === 0 ? (
        <tr>
          <td colSpan={5} className="text-left text-secondary">
            No exceptions are awaiting review.
          </td>
        </tr>
      ) : (
        rows.map((row) => (
          <tr key={row.id}>
            <td className="text-left">{row.stage}</td>
            <td className="text-left">{row.agent}</td>
            <td className="text-left">{row.task}</td>
            <td className="text-right">{row.flagged}</td>
            <td className="text-left">
              <OrchestratorAgentStatusPill status={row.status} />
            </td>
          </tr>
        ))
      )}
    </tbody>
  )
}

const PO_DETAIL_TAB_PREFIX = 'po-detail:' as const

export function poDetailTabId(poId: string) {
  return `${PO_DETAIL_TAB_PREFIX}${poId}`
}

function isPoDetailTabId(id: string) {
  return id.startsWith(PO_DETAIL_TAB_PREFIX)
}

export function poIdFromDetailTabId(id: string): string | null {
  if (!isPoDetailTabId(id)) return null
  return id.slice(PO_DETAIL_TAB_PREFIX.length)
}

const PR_DETAIL_TAB_PREFIX = 'pr-detail:' as const

export function prDetailTabId(prId: string) {
  return `${PR_DETAIL_TAB_PREFIX}${prId}`
}

function isPrDetailTabId(id: string) {
  return id.startsWith(PR_DETAIL_TAB_PREFIX)
}

export function prIdFromDetailTabId(id: string): string | null {
  if (!isPrDetailTabId(id)) return null
  return id.slice(PR_DETAIL_TAB_PREFIX.length)
}

type RequisitionRow = {
  id: string
  vendorId: string
  vendor: string
  amount: string
  statusLabel: string
  stageIndices: readonly number[]
  overdue: string
  overdueUrgent?: boolean
  requestedBy: string
  organization: string
  createdDate: string
  needBy: string
  /** Optional copy for the yellow stat strip above Summary (empty hides the line). */
  bannerMessage: string
  /** Lines assigned to the logged-in buyer (Summary). */
  buyerAssignedLineCount: number
  /** Late lines per lifecycle stage for Late Items panel (indices match REQ_STATUS_STAGE_LABELS). */
  lateItemsStageCounts: readonly [number, number, number, number]
  requisitionerName: string
  requisitionerEmail: string
}

type RequisitionLineRow = {
  line: string
  status: string
  projectId: string
  projectName: string
  item: string
  rev: string
  itemDesc: string
  lnStatus: string
  preferredVendor: string
  targetPlaceDate: string
  daysUntilTarget: number
  nextApprover: string
  qty: string
  unitCost: string
  lineTotalCost: string
  accountId: string
  accountName: string
  orgId: string
  orgName: string
}

const REQUISITION_ROWS: RequisitionRow[] = [
  {
    id: 'PR-2041',
    vendorId: 'VND-900101',
    vendor: 'Acme Office Supplies',
    amount: '$1,250.00',
    statusLabel: 'In-Approval',
    stageIndices: [0, 2],
    overdue: '2/5',
    overdueUrgent: true,
    requestedBy: 'Alex Rivera',
    organization: 'HQ — Procurement',
    createdDate: 'Apr 2, 2025',
    needBy: 'Apr 18, 2025',
    bannerMessage: '',
    buyerAssignedLineCount: 4,
    lateItemsStageCounts: [1, 0, 1, 0],
    requisitionerName: 'Jamie Chen',
    requisitionerEmail: 'jamie.chen@contoso.com',
  },
  {
    id: 'PR-2045',
    vendorId: 'VND-900205',
    vendor: 'Litware Medical Devices',
    amount: '$3,890.25',
    statusLabel: 'In-Approval',
    stageIndices: [0, 2],
    overdue: '1/6',
    overdueUrgent: true,
    requestedBy: 'Sam Lee',
    organization: 'Region NA — Ops',
    createdDate: 'Mar 28, 2025',
    needBy: 'Apr 22, 2025',
    bannerMessage: '',
    buyerAssignedLineCount: 6,
    lateItemsStageCounts: [0, 0, 1, 0],
    requisitionerName: 'Sam Lee',
    requisitionerEmail: 'sam.lee@contoso.com',
  },
  {
    id: 'PR-2042',
    vendorId: 'VND-900302',
    vendor: 'Northwind Logistics LLC',
    amount: '$8,420.50',
    statusLabel: 'Pending PO Creation',
    stageIndices: [0, 2, 3],
    overdue: '1/4',
    overdueUrgent: true,
    requestedBy: 'Jordan Smith',
    organization: 'HQ — Finance',
    createdDate: 'Mar 15, 2025',
    needBy: 'Apr 10, 2025',
    bannerMessage: '',
    buyerAssignedLineCount: 3,
    lateItemsStageCounts: [0, 0, 0, 1],
    requisitionerName: 'Jordan Smith',
    requisitionerEmail: 'jordan.smith@contoso.com',
  },
  {
    id: 'PR-2048',
    vendorId: 'VND-900448',
    vendor: 'Wide World Importers',
    amount: '$22,150.00',
    statusLabel: 'Pending PO Creation',
    stageIndices: [0, 2, 3],
    overdue: '4/9',
    overdueUrgent: true,
    requestedBy: 'Priya Nair',
    organization: 'EMEA — Supply',
    createdDate: 'Mar 20, 2025',
    needBy: 'Apr 5, 2025',
    bannerMessage: '',
    buyerAssignedLineCount: 5,
    lateItemsStageCounts: [1, 0, 2, 1],
    requisitionerName: 'Priya Nair',
    requisitionerEmail: 'priya.nair@contoso.com',
  },
  {
    id: 'PR-2043',
    vendorId: 'VND-900503',
    vendor: 'Contoso Training Group',
    amount: '$2,100.00',
    statusLabel: 'Pending',
    stageIndices: [0],
    overdue: '1/3',
    overdueUrgent: true,
    requestedBy: 'Morgan Chen',
    organization: 'HQ — L&D',
    createdDate: 'Apr 8, 2025',
    needBy: 'Apr 25, 2025',
    bannerMessage: '',
    buyerAssignedLineCount: 2,
    lateItemsStageCounts: [1, 0, 0, 0],
    requisitionerName: 'Morgan Chen',
    requisitionerEmail: 'morgan.chen@contoso.com',
  },
  {
    id: 'PR-2046',
    vendorId: 'VND-900606',
    vendor: 'Adventure Works IT',
    amount: '$475.90',
    statusLabel: 'Pending',
    stageIndices: [0],
    overdue: '0/2',
    requestedBy: 'Casey Brooks',
    organization: 'IT — Infrastructure',
    createdDate: 'Apr 1, 2025',
    needBy: 'Apr 30, 2025',
    bannerMessage: '',
    buyerAssignedLineCount: 1,
    lateItemsStageCounts: [0, 0, 0, 0],
    requisitionerName: 'Casey Brooks',
    requisitionerEmail: 'casey.brooks@contoso.com',
  },
  {
    id: 'PR-2044',
    vendorId: 'VND-900704',
    vendor: 'Fabrikam Facilities Inc.',
    amount: '$640.00',
    statusLabel: 'Rejected',
    stageIndices: [0, 1],
    overdue: '1/2',
    overdueUrgent: true,
    requestedBy: 'Riley Ortiz',
    organization: 'Facilities — West',
    createdDate: 'Feb 10, 2025',
    needBy: 'Mar 1, 2025',
    bannerMessage: '',
    buyerAssignedLineCount: 0,
    lateItemsStageCounts: [0, 1, 0, 0],
    requisitionerName: 'Riley Ortiz',
    requisitionerEmail: 'riley.ortiz@contoso.com',
  },
  {
    id: 'PR-2047',
    vendorId: 'VND-900807',
    vendor: 'Blue Yonder Analytics',
    amount: '$9,999.00',
    statusLabel: 'Rejected',
    stageIndices: [0, 2, 1],
    overdue: '3/3',
    overdueUrgent: true,
    requestedBy: 'Taylor Kim',
    organization: 'HQ — Analytics',
    createdDate: 'Jan 22, 2025',
    needBy: 'Feb 28, 2025',
    bannerMessage: '',
    buyerAssignedLineCount: 8,
    lateItemsStageCounts: [0, 1, 1, 1],
    requisitionerName: 'Taylor Kim',
    requisitionerEmail: 'taylor.kim@contoso.com',
  },
]

function requisitionLineRowsForPr(row: RequisitionRow): RequisitionLineRow[] {
  const preferredVendor = `${row.vendorId} — ${row.vendor}`
  const lineCount = Math.max(10, row.buyerAssignedLineCount)
  return Array.from({ length: lineCount }, (_, i) => {
    const n = i + 1
    const statusEmpty = n === 2
    const qty = n + 1
    const unit = 125.5 * n
    const total = unit * qty
    const itemDescShort =
      n === 1
        ? `Workstation bundle — ${row.vendor}`
        : n % 3 === 0
          ? 'Office supplies kit — catalog'
          : 'Standard hardware line — non-stock'
    return {
      line: String(n),
      status: statusEmpty ? '' : n === 1 ? 'In-Approval' : 'Buyer Review',
      projectId: `PRJ-${2400 + n}`,
      projectName: n % 2 === 0 ? 'HQ Facilities Refresh' : 'Field Services Expansion',
      item: `ITM-${row.id.replace(/^PR-/, '')}-${String(n).padStart(2, '0')}`,
      rev: n === 1 ? 'A' : 'B',
      itemDesc: itemDescShort,
      lnStatus: n === 1 ? 'Open' : 'Submitted',
      preferredVendor,
      targetPlaceDate: row.needBy,
      daysUntilTarget: 22 - n * 7,
      nextApprover: n === 1 ? row.requestedBy : 'Jamie Chen',
      qty: String(qty),
      unitCost: `$${unit.toFixed(2)}`,
      lineTotalCost: `$${total.toFixed(2)}`,
      accountId: 'ACC-4400',
      accountName: 'Operating Expense',
      orgId: 'ORG-HQ',
      orgName: row.organization,
    }
  })
}

function requisitionReportHref(prId: string) {
  return `#/report/requisition/${encodeURIComponent(prId)}`
}

/** Parses table overdue cell like `2/5` → late vs total counts. */
function parseOverdueFraction(overdue: string): { late: number; total: number } | null {
  const m = /^(\d+)\s*\/\s*(\d+)$/.exec(overdue.trim())
  if (!m) return null
  const late = Number(m[1])
  const total = Number(m[2])
  if (!Number.isFinite(late) || !Number.isFinite(total) || total <= 0) return null
  return { late, total }
}

/** Parses table overdue cell like `2/5` → 40% for the side panel. */
function overdueLinesPercent(overdue: string): number | null {
  const p = parseOverdueFraction(overdue)
  if (!p) return null
  return Math.round((p.late / p.total) * 100)
}

/** Bar colors aligned with PO Command Center reference; requisitions use the first four tones. */
const REQ_LIFECYCLE_COLORS = {
  pendingSubmittal: '#f97316',
  rejected: '#dc2626',
  pendingApproval: '#ec4899',
  pendingPoCreation: '#1d4ed8',
} as const

export const REQUISITION_CHART_BARS: LifecycleBarChartBar[] = [
  {
    id: 'pending-submittal',
    label: 'Pending',
    value: 100,
    color: REQ_LIFECYCLE_COLORS.pendingSubmittal,
    description:
      'PR has been assigned to the Buyer and in Pending status',
  },
  {
    id: 'rejected',
    label: 'Rejected',
    value: 20,
    color: REQ_LIFECYCLE_COLORS.rejected,
    description: 'PR has been assigned to the Buyer and in Rejected status',
  },
  {
    id: 'pending-approval',
    label: 'In-Approval',
    value: 45,
    color: REQ_LIFECYCLE_COLORS.pendingApproval,
    description:
      'PR has been assigned to the Buyer and In-Approval',
  },
  {
    id: 'pending-po-creation',
    label: 'Pending PO Creation',
    value: 60,
    color: REQ_LIFECYCLE_COLORS.pendingPoCreation,
    description:
      'PR has been assigned to the Buyer and Approved',
  },
]

const PO_CHART_BARS: LifecycleBarChartBar[] = [
  { id: 'po-pending-approval', label: 'In-Approval', value: 168, color: '#f97316' },
  { id: 'po-pending-receipt', label: 'Pending Receipt', value: 166, color: '#dc2626' },
  { id: 'po-pending-inspection', label: 'Pending Inspection', value: 40, color: '#ec4899' },
  { id: 'po-awaiting-inv', label: 'Awaiting Invoice', value: 29, color: '#1d4ed8' },
  { id: 'po-pending-inv-approval', label: 'Pending Inv Approval', value: 54, color: '#38bdf8' },
  { id: 'po-awaiting-payment', label: 'Awaiting Payment', value: 39, color: '#9ca3af' },
]

/**
 * Command Center status column (reference: PO / PR lifecycle table).
 * — Solid rounded rectangles (14×14px, 4px radius), not circles.
 * — 6px gap between markers; left-aligned in cell.
 * — Only the relevant lifecycle stages for that row (multi-status = several markers).
 * — Colors match the lifecycle bar chart order (left → right).
 */
const STATUS_COLUMN_VISUAL_SPEC = {
  markerSizePx: 14,
  markerGapPx: 6,
  markerRadiusPx: 4,
} as const

/** Stage index order matches `REQUISITION_CHART_BARS` / bar chart left → right. */
const REQ_STATUS_DOT_COLORS = [
  REQ_LIFECYCLE_COLORS.pendingSubmittal,
  REQ_LIFECYCLE_COLORS.rejected,
  REQ_LIFECYCLE_COLORS.pendingApproval,
  REQ_LIFECYCLE_COLORS.pendingPoCreation,
] as const

const REQ_STATUS_STAGE_LABELS = [
  'Pending',
  'Rejected',
  'In-Approval',
  'Pending PO Creation',
] as const

const PO_LIFECYCLE_STAGE_COLORS = PO_CHART_BARS.map((b) => b.color) as readonly string[]
const PO_LIFECYCLE_STAGE_LABELS = PO_CHART_BARS.map((b) => b.label) as readonly string[]

function commandCenterLifecycleStatusCell(
  entity: 'PR' | 'PO',
  summaryLabel: string,
  colors: readonly string[],
  stageLabels: readonly string[],
  /** Stage indices to render, left → right (subset of lifecycle; order preserved). */
  stageIndicesInDisplayOrder: readonly number[],
) {
  const described = stageIndicesInDisplayOrder.map((i) => stageLabels[i] ?? `Stage ${i}`)
  const { markerSizePx, markerGapPx, markerRadiusPx } = STATUS_COLUMN_VISUAL_SPEC
  return (
    <td className="text-left">
      <span
        role="img"
        aria-label={`${entity} status: ${summaryLabel}. Lifecycle indicators (left to right): ${described.join(', ')}.`}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'flex-start',
          gap: `${markerGapPx}px`,
        }}
      >
        {stageIndicesInDisplayOrder.map((i, slot) => (
          <span
            key={`${i}-${slot}`}
            style={{
              width: `${markerSizePx}px`,
              height: `${markerSizePx}px`,
              borderRadius: `${markerRadiusPx}px`,
              flexShrink: 0,
              backgroundColor: colors[i],
            }}
          />
        ))}
      </span>
    </td>
  )
}

function reqStatusTrailCell(
  statusLabel: string,
  stageIndicesInDisplayOrder: readonly number[],
  lifecycleChartFilterStageIndices: readonly number[] | null,
) {
  const useChartFilter =
    lifecycleChartFilterStageIndices != null && lifecycleChartFilterStageIndices.length > 0
  const displayIndices = useChartFilter
    ? [...new Set(lifecycleChartFilterStageIndices)].sort((a, b) => a - b)
    : stageIndicesInDisplayOrder
  const summaryLabel = useChartFilter
    ? displayIndices.map((i) => REQ_STATUS_STAGE_LABELS[i] ?? `Stage ${i}`).join(', ')
    : statusLabel
  return commandCenterLifecycleStatusCell(
    'PR',
    summaryLabel,
    REQ_STATUS_DOT_COLORS,
    REQ_STATUS_STAGE_LABELS,
    displayIndices,
  )
}

function poLifecycleStatusCell(
  summaryLabel: string,
  stageIndicesInDisplayOrder: readonly number[],
  lifecycleChartFilterStageIndices: readonly number[] | null,
) {
  const useChartFilter =
    lifecycleChartFilterStageIndices != null && lifecycleChartFilterStageIndices.length > 0
  const displayIndices = useChartFilter
    ? [...new Set(lifecycleChartFilterStageIndices)].sort((a, b) => a - b)
    : stageIndicesInDisplayOrder
  const label = useChartFilter
    ? displayIndices.map((i) => PO_LIFECYCLE_STAGE_LABELS[i] ?? `Stage ${i}`).join(', ')
    : summaryLabel
  return commandCenterLifecycleStatusCell(
    'PO',
    label,
    PO_LIFECYCLE_STAGE_COLORS,
    PO_LIFECYCLE_STAGE_LABELS,
    displayIndices,
  )
}

function prIdCell(id: string) {
  return (
    <td>
      <Link
        href="#"
        size="small"
        title="Apply PO Info to Purchase Requisitions"
        aria-label={`${id}: Apply PO Info to Purchase Requisitions`}
        onClick={(e) => {
          e.preventDefault()
        }}
      >
        {id}
      </Link>
    </td>
  )
}

function commandCenterHeaderTh(
  label: string,
  align: 'left' | 'right' = 'left',
  title?: string,
) {
  const alignClass = align === 'right' ? 'text-right' : 'text-left'
  const icons = (
    <span className="command-center-th__actions" aria-hidden>
      <Icon name="chevron-up-down" size="xs" />
      <Icon name="funnel" size="xs" />
    </span>
  )
  return (
    <th className={alignClass} scope="col" title={title}>
      <span
        className={
          align === 'right'
            ? 'command-center-th command-center-th--end'
            : 'command-center-th'
        }
      >
        <span className="command-center-th__label">{label}</span>
        {icons}
      </span>
    </th>
  )
}

export const REQUISITION_TABLE_HEADER = (
  <thead>
    <tr>
      {commandCenterHeaderTh(
        'PR ID',
        'left',
        'PR ID — link to Apply PO Info to Purchase Requisitions',
      )}
      {commandCenterHeaderTh('Preferred Vendor Name')}
      {commandCenterHeaderTh('Total Amount', 'right')}
      {commandCenterHeaderTh('Status')}
      {commandCenterHeaderTh('Overdue')}
    </tr>
  </thead>
)

const PR_LINE_DETAILS_TABLE_HEADER = (
  <thead>
    <tr>
      {commandCenterHeaderTh('Line')}
      {commandCenterHeaderTh('Status')}
      {commandCenterHeaderTh('Projects')}
      {commandCenterHeaderTh('Item')}
      {commandCenterHeaderTh('Rev')}
      {commandCenterHeaderTh('Item Desc')}
      {commandCenterHeaderTh('Ln Status')}
      {commandCenterHeaderTh('Preferred Vendor')}
      {commandCenterHeaderTh('Target Place date')}
      {commandCenterHeaderTh('Days Until Target Place Date', 'right')}
      {commandCenterHeaderTh('Next Approver')}
      {commandCenterHeaderTh('Qty', 'right')}
      {commandCenterHeaderTh('Unit Cost', 'right')}
      {commandCenterHeaderTh('Line Total Cost', 'right')}
      {commandCenterHeaderTh('Accounts')}
      {commandCenterHeaderTh('Orgs')}
    </tr>
  </thead>
)

function PrLineDetailsTableBody({ rows }: { rows: RequisitionLineRow[] }) {
  const cell = 'command-center-pr-line-details-table__cell'
  return (
    <tbody>
      {rows.map((r) => (
        <tr key={`${r.line}-${r.item}`}>
          <td className={clsx('text-left', cell)}>{r.line}</td>
          <td className={clsx('text-left', cell)}>{r.status ? r.status : '\u00A0'}</td>
          <td className={clsx('text-left', cell)}>
            {r.projectId} — {r.projectName}
          </td>
          <td className={clsx('text-left', cell)}>{r.item}</td>
          <td className={clsx('text-left', cell)}>{r.rev}</td>
          <td className={clsx('text-left', cell)}>{r.itemDesc}</td>
          <td className={clsx('text-left', cell)}>{r.lnStatus}</td>
          <td className={clsx('text-left', cell)}>{r.preferredVendor}</td>
          <td className={clsx('text-left', cell)}>{r.targetPlaceDate}</td>
          <td
            className={clsx('text-right', cell)}
            style={r.daysUntilTarget < 0 ? { color: 'var(--color-error)' } : undefined}
          >
            {r.daysUntilTarget}
          </td>
          <td className={clsx('text-left', cell)}>{r.nextApprover}</td>
          <td className={clsx('text-right', cell)}>{r.qty}</td>
          <td className={clsx('text-right', cell)}>{r.unitCost}</td>
          <td className={clsx('text-right', cell)}>{r.lineTotalCost}</td>
          <td className={clsx('text-left', cell)}>
            {r.accountId} — {r.accountName}
          </td>
          <td className={clsx('text-left', cell)}>
            {r.orgId} — {r.orgName}
          </td>
        </tr>
      ))}
    </tbody>
  )
}

export function RequisitionTableBody({
  rows,
  selectedId,
  onSelectRow,
  lifecycleChartFilterStageIndices = null,
}: {
  rows: RequisitionRow[]
  selectedId: string | null
  onSelectRow: (id: string) => void
  /** When non-empty (bar chart filter), status column shows one marker per selected stage. */
  lifecycleChartFilterStageIndices?: readonly number[] | null
}) {
  return (
    <tbody>
      {rows.map((row) => (
        <tr
          key={row.id}
          className={clsx(
            'command-center-table-row--selectable',
            selectedId === row.id && 'table-row--selected',
          )}
          tabIndex={0}
          aria-selected={selectedId === row.id ? 'true' : 'false'}
          onClick={() => onSelectRow(row.id)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              onSelectRow(row.id)
            }
          }}
        >
          {prIdCell(row.id)}
          <td>{row.vendor}</td>
          <td className="text-right">{row.amount}</td>
          {reqStatusTrailCell(row.statusLabel, row.stageIndices, lifecycleChartFilterStageIndices ?? null)}
          <td style={row.overdueUrgent ? { color: 'var(--color-error)' } : undefined}>{row.overdue}</td>
        </tr>
      ))}
    </tbody>
  )
}

export function RequisitionSidePanel({
  row,
  onClose,
  onOpenRequisitionReportTab,
}: {
  row: RequisitionRow
  onClose: () => void
  onOpenRequisitionReportTab: (prId: string) => void
}) {
  const reportHref = requisitionReportHref(row.id)
  const frac = parseOverdueFraction(row.overdue)
  const overduePct = overdueLinesPercent(row.overdue)
  return (
    <aside
      className="command-center-requisition-panel"
      aria-label={`Requisition details for ${row.id}`}
      aria-labelledby="cc-req-panel-title"
    >
      <header className="command-center-requisition-panel__header">
        <h2 className="command-center-requisition-panel__title" id="cc-req-panel-title">
          Purchase Requisitions
        </h2>
        <button
          type="button"
          className="command-center-requisition-panel__close"
          aria-label="Close panel"
          onClick={onClose}
        >
          <Icon name="x-mark" size="sm" />
        </button>
      </header>
      <div className="command-center-requisition-panel__intro">
        <div className="command-center-requisition-panel__pr-row">
          <span className="command-center-requisition-panel__pr-id">{row.id}</span>
          <Link
            href={reportHref}
            size="small"
            title="Open Purchase Requisition Report in a Command Center tab"
            onClick={(e) => {
              e.preventDefault()
              onOpenRequisitionReportTab(row.id)
            }}
          >
            Purchase Requisition Report
          </Link>
        </div>
      </div>
      <div className="command-center-requisition-panel__overdue-strip">
        <div
          className="command-center-requisition-panel__stat-callout"
          aria-label={(() => {
            const base =
              frac != null && overduePct != null
                ? `Overdue lines ${frac.late} of ${frac.total}, ${overduePct} percent`
                : `Overdue lines ${row.overdue}`
            const extra = row.bannerMessage.trim()
            return extra !== '' ? `${base}. ${extra}` : base
          })()}
        >
          <p className="command-center-requisition-panel__stat-callout-pct">
            {overduePct != null ? `${overduePct}%` : row.overdue}
          </p>
          <p className="command-center-requisition-panel__stat-callout-label">Overdue lines</p>
          {row.bannerMessage.trim() !== '' && (
            <p className="command-center-requisition-panel__stat-callout-desc">{row.bannerMessage}</p>
          )}
        </div>
      </div>
      <div className="command-center-requisition-panel__body">
        <RequisitionDetailSummary row={row} />
        <RequisitionLateItemsSection row={row} />
      </div>
    </aside>
  )
}

const SUMMARY_LINES_LABEL_TITLE =
  'Only lines assigned to the logged in Buyer' as const

function RequisitionDetailSummary({ row }: { row: RequisitionRow }) {
  const mailtoHref = `mailto:${row.requisitionerEmail}`
  const [summaryOpen, setSummaryOpen] = useState(true)

  useEffect(() => {
    setSummaryOpen(true)
  }, [row.id])

  return (
    <details
      className="command-center-requisition-accordion"
      open={summaryOpen}
      onToggle={(event) => setSummaryOpen(event.currentTarget.open)}
    >
      <summary className="command-center-requisition-accordion__summary">
        <span className="command-center-requisition-accordion__summary-main">
          <Icon
            name="chevron-right"
            size="sm"
            className="command-center-requisition-accordion__expand-icon"
            aria-hidden
          />
          <span className="command-center-requisition-accordion__summary-text">Summary</span>
        </span>
      </summary>
      <div className="command-center-requisition-accordion__content">
        <div className="command-center-requisition-summary__grid">
          <div className="command-center-requisition-summary__field">
            <div className="command-center-requisition-summary__label">PR ID</div>
            <div className="command-center-requisition-summary__value">{row.id}</div>
          </div>
          <div className="command-center-requisition-summary__field">
            <div className="command-center-requisition-summary__label">Preferred Vendor Name</div>
            <div className="command-center-requisition-summary__value">{row.vendor}</div>
          </div>
          <div className="command-center-requisition-summary__field" title={SUMMARY_LINES_LABEL_TITLE}>
            <div className="command-center-requisition-summary__label">No. of Lines</div>
            <div className="command-center-requisition-summary__value">{row.buyerAssignedLineCount}</div>
          </div>
          <div className="command-center-requisition-summary__field">
            <div className="command-center-requisition-summary__label">Requisitioner Name</div>
            <div className="command-center-requisition-summary__value">
              <Link
                href={mailtoHref}
                size="medium"
                title={row.requisitionerEmail}
                aria-label={`Email ${row.requisitionerName} at ${row.requisitionerEmail}`}
              >
                {row.requisitionerName}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </details>
  )
}

function RequisitionLateItemsSection({ row }: { row: RequisitionRow }) {
  const [lateOpen, setLateOpen] = useState(true)

  useEffect(() => {
    setLateOpen(true)
  }, [row.id])

  const frac = parseOverdueFraction(row.overdue)
  const lateStatusEntries = row.lateItemsStageCounts
    .map((count, stageIndex) => ({ count, stageIndex }))
    .filter(({ count }) => count > 0)

  return (
    <details
      className="command-center-requisition-accordion"
      open={lateOpen}
      onToggle={(event) => setLateOpen(event.currentTarget.open)}
    >
      <summary className="command-center-requisition-accordion__summary">
        <span className="command-center-requisition-accordion__summary-main">
          <Icon
            name="chevron-right"
            size="sm"
            className="command-center-requisition-accordion__expand-icon"
            aria-hidden
          />
          <span className="command-center-requisition-accordion__summary-text">Late Items</span>
        </span>
      </summary>
      <div className="command-center-requisition-accordion__content">
        <div className="command-center-requisition-late-items">
          <div
            className="command-center-requisition-late-items__vs-value"
            aria-label={frac != null ? `Late ${frac.late} of ${frac.total} lines` : `Overdue lines ${row.overdue}`}
          >
            {frac != null ? (
              <>
                <span className="command-center-requisition-late-items__vs-segment">
                  <span className="command-center-requisition-late-items__vs-num command-center-requisition-late-items__vs-num--overdue">
                    {frac.late}
                  </span>
                  <sub className="command-center-requisition-late-items__vs-sub">Overdue</sub>
                </span>
                <span className="command-center-requisition-late-items__vs-divider" aria-hidden />
                <span className="command-center-requisition-late-items__vs-segment">
                  <span className="command-center-requisition-late-items__vs-num command-center-requisition-late-items__vs-num--total">
                    {frac.total}
                  </span>
                  <sub className="command-center-requisition-late-items__vs-sub">Total</sub>
                </span>
              </>
            ) : (
              row.overdue.trim()
            )}
          </div>
          {lateStatusEntries.length > 0 && (
            <div className="command-center-requisition-late-items__sections" role="list">
              {lateStatusEntries.map(({ count, stageIndex }) => {
                const label = REQ_STATUS_STAGE_LABELS[stageIndex] ?? `Stage ${stageIndex}`
                const color = REQ_STATUS_DOT_COLORS[stageIndex] ?? '#94a3b8'
                return (
                  <section
                    key={label}
                    className="command-center-requisition-late-items__status-section"
                    role="listitem"
                    aria-label={`${label}, ${count} overdue lines`}
                  >
                    <div className="command-center-requisition-late-items__status-section-inner">
                      <div className="command-center-requisition-late-items__status-top-row">
                        <div className="command-center-requisition-late-items__status-title-row">
                          <span
                            className="command-center-requisition-late-items__swatch"
                            style={{ backgroundColor: color }}
                            aria-hidden
                          />
                          <span className="command-center-requisition-late-items__status-name">{label}</span>
                        </div>
                        <Link
                          href="#"
                          size="medium"
                          className="command-center-requisition-late-items__followup"
                          title={`Follow up on ${label}`}
                          aria-label={`Follow up on ${label}`}
                          onClick={(e: MouseEvent<HTMLAnchorElement>) => {
                            e.preventDefault()
                          }}
                        >
                          Follow up
                        </Link>
                      </div>
                      <div className="command-center-requisition-late-items__status-count-below">{count}</div>
                    </div>
                  </section>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </details>
  )
}

type PoOrderSummaryFields = {
  release: string
  buyer: string
  type: string
  numberOfLines: number
  vendorName: string
  dueDate: string
  dpasRating: string
}

/** PR Summary fields for order detail (reference layout). */
const PO_ORDER_SUMMARY_BY_ID: Record<string, PoOrderSummaryFields> = {
  'PO-1039': {
    release: 'REL-2024-001',
    buyer: 'John Smith',
    type: 'Standard',
    numberOfLines: 24,
    vendorName: 'Industrial Supply Co.',
    dueDate: '11/15/2024',
    dpasRating: 'Y',
  },
  'PO-1040': {
    release: 'REL-2024-014',
    buyer: 'Alex Rivera',
    type: 'Blanket',
    numberOfLines: 12,
    vendorName: 'Northwind Logistics',
    dueDate: '12/02/2024',
    dpasRating: 'N',
  },
  'PO-1041': {
    release: 'REL-2024-022',
    buyer: 'Priya Nair',
    type: 'Sub Contract',
    numberOfLines: 8,
    vendorName: 'Contoso Services',
    dueDate: '01/08/2025',
    dpasRating: 'Y',
  },
}

type PoTableRowData = {
  id: string
  release: string
  type: string
  vendor: string
  amount: string
  statusLabel: string
  stageIndices: readonly number[]
  overdueLines: string
  overdueUrgent?: boolean
}

export const PO_TABLE_ROWS: PoTableRowData[] = [
  {
    id: 'PO-1039',
    release: 'REL-2024-001',
    type: 'Standard PO',
    vendor: 'Acme Office Co.',
    amount: '$12,400.00',
    statusLabel: 'Awaiting invoice, receipt, pending approval',
    stageIndices: [3, 1, 0],
    overdueLines: '5/7',
    overdueUrgent: true,
  },
  {
    id: 'PO-1040',
    release: 'REL-2024-014',
    type: 'Blanket PO',
    vendor: 'Northwind Logistics',
    amount: '$3,210.50',
    statusLabel: 'Awaiting invoice and receipt',
    stageIndices: [3, 1],
    overdueLines: '2/4',
    overdueUrgent: true,
  },
  {
    id: 'PO-1041',
    release: 'REL-2024-022',
    type: 'Sub Contract',
    vendor: 'Contoso Services',
    amount: '$18,990.00',
    statusLabel: 'Inspection, receipt, pending approval',
    stageIndices: [2, 1, 0],
    overdueLines: '0/3',
  },
]

export const PO_TABLE_HEADER = (
  <thead>
    <tr>
      {commandCenterHeaderTh('PO ID')}
      {commandCenterHeaderTh('Release')}
      {commandCenterHeaderTh('Type')}
      {commandCenterHeaderTh('Vendor Name')}
      {commandCenterHeaderTh('Total Amt', 'right')}
      {commandCenterHeaderTh('Status')}
      {commandCenterHeaderTh('Overdue Lines', 'right')}
    </tr>
  </thead>
)

export function PoPurchaseOrdersTableBody({
  rows,
  onOpenOrder,
  lifecycleChartFilterStageIndices = null,
}: {
  rows: PoTableRowData[]
  onOpenOrder: (poId: string) => void
  lifecycleChartFilterStageIndices?: readonly number[] | null
}) {
  return (
    <tbody>
      {rows.map((row) => (
        <tr key={row.id}>
          <td>
            <Link
              href="#"
              size="small"
              title={`Open order details for ${row.id}`}
              aria-label={`Open order details for ${row.id}`}
              onClick={(e: MouseEvent<HTMLAnchorElement>) => {
                e.preventDefault()
                onOpenOrder(row.id)
              }}
            >
              {row.id}
            </Link>
          </td>
          <td>{row.release}</td>
          <td>{row.type}</td>
          <td>{row.vendor}</td>
          <td className="text-right">{row.amount}</td>
          {poLifecycleStatusCell(row.statusLabel, row.stageIndices, lifecycleChartFilterStageIndices ?? null)}
          <td
            className="text-right"
            style={row.overdueUrgent ? { color: 'var(--color-error)' } : undefined}
          >
            {row.overdueLines}
          </td>
        </tr>
      ))}
    </tbody>
  )
}

function PoOrderPrSummaryAccordion({ poId }: { poId: string }) {
  const summary = PO_ORDER_SUMMARY_BY_ID[poId] ?? PO_ORDER_SUMMARY_BY_ID['PO-1039']
  const [open, setOpen] = useState(true)

  useEffect(() => {
    setOpen(true)
  }, [poId])

  return (
    <details
      className="command-center-requisition-accordion"
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary className="command-center-requisition-accordion__summary">
        <span className="command-center-requisition-accordion__summary-main">
          <Icon
            name="chevron-right"
            size="sm"
            className="command-center-requisition-accordion__expand-icon"
            aria-hidden
          />
          <span className="command-center-requisition-accordion__summary-text">PR Summary: {poId}</span>
        </span>
      </summary>
      <div className="command-center-requisition-accordion__content">
        <div className="command-center-requisition-summary__grid">
          <div className="command-center-requisition-summary__field">
            <div className="command-center-requisition-summary__label">Release</div>
            <div className="command-center-requisition-summary__value">{summary.release}</div>
          </div>
          <div className="command-center-requisition-summary__field">
            <div className="command-center-requisition-summary__label">Buyer</div>
            <div className="command-center-requisition-summary__value">{summary.buyer}</div>
          </div>
          <div className="command-center-requisition-summary__field">
            <div className="command-center-requisition-summary__label">Type</div>
            <div className="command-center-requisition-summary__value">{summary.type}</div>
          </div>
          <div className="command-center-requisition-summary__field">
            <div className="command-center-requisition-summary__label">Number of Lines</div>
            <div className="command-center-requisition-summary__value">{summary.numberOfLines}</div>
          </div>
          <div className="command-center-requisition-summary__field">
            <div className="command-center-requisition-summary__label">Vendor Name</div>
            <div className="command-center-requisition-summary__value">{summary.vendorName}</div>
          </div>
          <div className="command-center-requisition-summary__field">
            <div className="command-center-requisition-summary__label">Due Date</div>
            <div className="command-center-requisition-summary__value">{summary.dueDate}</div>
          </div>
          <div className="command-center-requisition-summary__field">
            <div className="command-center-requisition-summary__label">DPAS Rating</div>
            <div className="command-center-requisition-summary__value">{summary.dpasRating}</div>
          </div>
        </div>
      </div>
    </details>
  )
}

export function PoOrderDetailView({ poId }: { poId: string }) {
  return (
    <div className="command-center-order-detail">
      <PoOrderPrSummaryAccordion poId={poId} />
      <div className="command-center-order-detail__line-details">
        <h2 className="command-center-order-detail__section-title">Line Details</h2>
        <p className="command-center-order-detail__placeholder">Table rows can be wired to live data next.</p>
      </div>
    </div>
  )
}

export function RequisitionDetailsTabView({ prId }: { prId: string }) {
  const row = REQUISITION_ROWS.find((r) => r.id === prId)
  const lineRows = useMemo(() => (row != null ? requisitionLineRowsForPr(row) : []), [row])
  if (row == null) {
    return (
      <div className="command-center-order-detail-wrap">
        <p className="command-center-order-detail__placeholder">Requisition {prId} was not found.</p>
      </div>
    )
  }
  return (
    <section className="command-center-pr-report-section" aria-label="Requisition report">
      <div className="command-center-pr-summary-panel">
        <h2 id="cc-pr-summary-heading" className="command-center-pr-summary-panel__heading">
          PR Summary : {row.id}
        </h2>
        <div className="command-center-pr-summary-panel__row" role="group" aria-label="Requisition summary fields">
          <div className="command-center-pr-summary-panel__cell">
            <div className="command-center-pr-summary-panel__label">PR ID</div>
            <div className="command-center-pr-summary-panel__value">{row.id}</div>
          </div>
          <div className="command-center-pr-summary-panel__cell">
            <div className="command-center-pr-summary-panel__label">Preferred Vendor</div>
            <div className="command-center-pr-summary-panel__value">
              {row.vendorId} — {row.vendor}
            </div>
          </div>
          <div className="command-center-pr-summary-panel__cell">
            <div className="command-center-pr-summary-panel__label">No. of Lines</div>
            <div className="command-center-pr-summary-panel__value">{row.buyerAssignedLineCount}</div>
          </div>
          <div className="command-center-pr-summary-panel__cell">
            <div className="command-center-pr-summary-panel__label">Target Place Date</div>
            <div className="command-center-pr-summary-panel__value">{row.needBy}</div>
          </div>
          <div className="command-center-pr-summary-panel__cell">
            <div className="command-center-pr-summary-panel__label">Total Amt</div>
            <div className="command-center-pr-summary-panel__value">{row.amount}</div>
          </div>
        </div>
      </div>

      <div className="command-center-pr-line-details-panel" aria-labelledby="cc-pr-line-details-heading">
        <h2 id="cc-pr-line-details-heading" className="command-center-pr-line-details-panel__heading">
          Line details
        </h2>
        <div className="command-center-pr-line-details-panel__table-scroll">
          <Table
            headerVariant="white"
            striped
            className="command-center-data-table command-center-pr-line-details-table"
            header={PR_LINE_DETAILS_TABLE_HEADER}
            body={<PrLineDetailsTableBody rows={lineRows} />}
          />
        </div>
      </div>
    </section>
  )
}

function HomeShell() {
  const navigate = useNavigate()
  const [activeTabId, setActiveTabId] = useState<string>('overview')
  const [refreshTick, setRefreshTick] = useState(0)
  const [selectedRelease, setSelectedRelease] = useState(CURRENT_RELEASE)
  const themeProps = THEME_SHELL_PROPS[DEFAULT_THEME] ?? THEME_SHELL_PROPS['theme-cp']

  const exceptionRows = useMemo(() => orchestratorExceptionRows(ORCHESTRATOR_STAGES), [])

  const exceptionCount = useMemo(
    () => exceptionRows.reduce((total, row) => total + row.flagged, 0),
    [exceptionRows],
  )

  const orchestrationTabs = useMemo(
    () =>
      OC_MAIN_TAB_IDS.map((id) => ({
        id,
        label: OC_TAB_LABELS[id],
        badge:
          id === 'exceptions' && exceptionCount > 0 ? (
            <NotificationBadge type="number" size="sm" variant="error" value={exceptionCount} />
          ) : undefined,
        active: activeTabId === id,
        showClose: false as const,
      })),
    [activeTabId, exceptionCount],
  )

  const floatingNavActions = (
    <>
      <div className="floating-nav__buttons">
        <button type="button" className="floating-nav__btn floating-nav__btn--secondary">
          Full Screen
        </button>
        <button type="button" className="floating-nav__btn floating-nav__btn--secondary">
          Close Command Center
        </button>
      </div>
      <div className="floating-nav__divider" />
      <button type="button" className="floating-nav__pin" aria-label="Pin navigation">
        <Icon name="pin" size="md" className="floating-nav__pin-icon" />
      </button>
    </>
  )

  return (
    <ShellLayout
      {...themeProps}
      className="command-center-shell"
      pageHeaderTitle="Orchestration Center"
      pageHeaderShowDefaultButtons={false}
      companyName="Company name (system/environment name)"
      floatingNavActions={floatingNavActions}
      leftSidebarSections={CP_LEFT_SECTIONS}
      rightSidebarSections={CP_RIGHT_SECTIONS}
    >
      <Card primary elevated className="command-center-home">
        <div className="card__body">
          <Alert
            variant="info"
            style="enhanced"
            className="orchestrator-banner"
            title="Release features are available"
            actionsPrefix={
              <div className="orchestrator-banner-release" role="group" aria-label="Release">
                <Dropdown
                  options={RELEASE_OPTIONS}
                  value={selectedRelease}
                  onChange={setSelectedRelease}
                  triggerFixedWidth="7.5rem"
                />
              </div>
            }
            primaryButton={{
              text: 'Start Adoption',
              onClick: () => navigate('/adoption', { state: { release: selectedRelease } }),
            }}
          >
            Review what's new and choose the features you want to adopt.
          </Alert>

          <div className="command-center-tab-row">
            <TabStrip
              tabs={orchestrationTabs}
              onTabSelected={(id: string) => {
                if ((OC_MAIN_TAB_IDS as readonly string[]).includes(id)) {
                  setActiveTabId(id)
                }
              }}
              overflowMode="none"
              className="tabstrip--command-center-tabs"
            />
            <div className="command-center-toolbar-cluster" aria-label="Orchestration actions">
              <Button
                type="button"
                variant="outline"
                size="md"
                icon="arrow-path"
                ariaLabel="Refresh"
                onClick={() => setRefreshTick((t) => t + 1)}
              />
            </div>
          </div>

          {activeTabId === 'overview' && (
            <div key={refreshTick}>
              <section className="orchestrator-section" aria-labelledby="orchestrator-metrics-heading">
                <h2 id="orchestrator-metrics-heading" className="orchestrator-section__title">
                  Orchestrator Metrics
                </h2>
                <div className="orchestrator-metrics-row">
                  {ORCHESTRATOR_METRICS.map((metric) => (
                    <div key={metric.id} className="orchestrator-metric-card">
                      <div className="orchestrator-metric-card__label">{metric.label}</div>
                      <div className="orchestrator-metric-card__value">{metric.value}</div>
                    </div>
                  ))}
                </div>
              </section>

              {ORCHESTRATOR_STAGES.map((stage) => (
                <OrchestratorStageSection key={stage.id} stage={stage} />
              ))}
            </div>
          )}

          {activeTabId === 'exceptions' && (
            <section className="orchestrator-section" aria-labelledby="orchestrator-exceptions-heading">
              <h2 id="orchestrator-exceptions-heading" className="orchestrator-section__title">
                Flagged Exceptions
              </h2>
              <Table
                headerVariant="white"
                striped
                className="command-center-data-table orchestrator-exceptions-table"
                header={
                  <thead>
                    <tr>
                      {commandCenterHeaderTh('Stage')}
                      {commandCenterHeaderTh('Agent')}
                      {commandCenterHeaderTh('Task')}
                      {commandCenterHeaderTh('Flagged', 'right')}
                      {commandCenterHeaderTh('Status')}
                    </tr>
                  </thead>
                }
                body={<OrchestratorExceptionsTableBody rows={exceptionRows} />}
              />
            </section>
          )}
        </div>
      </Card>
    </ShellLayout>
  )
}

function shortBuildStampLabel(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(iso)
  if (!m) return iso.slice(0, 14)
  return `${m[2]}-${m[3]} ${m[4]}:${m[5]}`
}

/** Tiny on-screen + console proof of which bundle loaded (`vite.config` `__APP_BUILD_ID__`). */
function AppBuildStamp() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    console.info('[Costpoint Command Center] bundle', {
      buildId: __APP_BUILD_ID__,
      mode: import.meta.env.MODE,
    })
  }, [])

  const modeTag = import.meta.env.DEV ? 'dev' : 'prod'
  const short = shortBuildStampLabel(__APP_BUILD_ID__)

  const el = (
    <div
      className="app-build-stamp"
      data-app-build-stamp
      title={`Build: ${__APP_BUILD_ID__}\nMODE: ${import.meta.env.MODE}`}
      aria-label={`Application bundle ${modeTag} ${short}`}
    >
      <span className="app-build-stamp__mode">{modeTag}</span>
      <span className="app-build-stamp__sep" aria-hidden>
        ·
      </span>
      <span className="app-build-stamp__time">{short}</span>
    </div>
  )

  if (!mounted || typeof document === 'undefined') return null
  return createPortal(el, document.body)
}

function App() {
  useEffect(() => {
    document.documentElement.classList.remove(
      'theme-cp',
      'theme-ppm',
      'theme-vp',
      'theme-maconomy',
    )
    document.documentElement.classList.add(DEFAULT_THEME)
    document.documentElement.classList.remove('dark')
  }, [])

  return (
    <>
      <Routes>
        <Route path="/" element={<HomeShell />} />
        <Route path="/adoption" element={<AdoptionWizardPage />} />
        <Route path="/components" element={<ComponentGalleryPage />} />
        <Route path="/components/:componentName" element={<ComponentDemoPage />} />
        <Route path="/demos/right-sidebar-panels" element={<RightSidebarPanelDemosPage />} />
      </Routes>
      <AppBuildStamp />
    </>
  )
}

export default App
