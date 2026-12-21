import type { ReactNode } from 'react'
import { Link, NavLink } from 'react-router'
import type { PropertyStatus, RentStatus } from '@/types/house'
import { PROPERTY_STATUS_LABEL, RENT_STATUS_LABEL } from '@/types/house'
import { cn } from '@/lib/utils'

type Tone = 'paid' | 'pending' | 'overdue' | 'vacant' | 'maintenance'

const toneText: Record<Tone, string> = {
  paid: 'text-paid',
  pending: 'text-pending',
  overdue: 'text-overdue',
  vacant: 'text-vacant',
  maintenance: 'text-maintenance',
}
const toneBg: Record<Tone, string> = {
  paid: 'bg-paid',
  pending: 'bg-pending',
  overdue: 'bg-overdue',
  vacant: 'bg-vacant',
  maintenance: 'bg-maintenance',
}
const toneBorder: Record<Tone, string> = {
  paid: 'border-paid',
  pending: 'border-pending',
  overdue: 'border-overdue',
  vacant: 'border-vacant',
  maintenance: 'border-maintenance',
}

const statusTone = (s: PropertyStatus | RentStatus): Tone =>
  s === 'occupied' ? 'paid' : (s as Tone)

export function StatusBadge({ status }: { status: PropertyStatus | RentStatus }) {
  const tone = statusTone(status)
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-sm border px-2 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider',
        toneText[tone],
        toneBg[tone],
        toneBorder[tone]
      )}
    >
      <span className={cn('inline-block size-1.5 rounded-full', `dot-${status}`)} />
      {status in PROPERTY_STATUS_LABEL ? PROPERTY_STATUS_LABEL[status as PropertyStatus] : RENT_STATUS_LABEL[status as RentStatus]}
    </span>
  )
}

export function Money({ value, className }: { value: number | null | undefined; className?: string }) {
  if (value == null) return <span className="font-mono text-muted-foreground">—</span>
  return <span className={cn('font-mono font-semibold tabular-nums', className)}>{'₹' + value.toLocaleString('en-IN')}</span>
}

export function FieldRow({ label, children, mono }: { label: string; children: ReactNode; mono?: boolean }) {
  return (
    <div className="flex flex-col gap-0.5 py-2.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
      <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className={cn('text-sm text-foreground', mono && 'font-mono tabular-nums')}>{children}</dd>
    </div>
  )
}

export function SectionCard({
  title,
  kicker,
  action,
  children,
}: {
  title: string
  kicker?: string
  action?: ReactNode
  children: ReactNode
}) {
  return (
    <section className="rounded-md border border-border bg-card shadow-xs">
      <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
        <div>
          {kicker && <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">{kicker}</p>}
          <h2 className="text-base font-bold tracking-tight">{title}</h2>
        </div>
        {action}
      </header>
      <div className="px-4 py-2 sm:px-5">{children}</div>
    </section>
  )
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="ledger-bg min-h-100dvh">
      <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4">
          <Link to="/" className="flex items-center gap-2.5 outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm">
            <img src="icons/icon-192.png" alt="" className="size-7 rounded-sm" />
            <span className="text-[15px] font-extrabold tracking-tight">Rent Ledger</span>
            {/* <span className="hidden rounded-sm border border-border px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-muted-foreground sm:inline-block">
              Owners only
            </span> */}
          </Link>
          <nav className="flex items-center gap-1" aria-label="Main">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                cn(
                  'rounded-sm px-3 py-1.5 text-sm font-semibold transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  isActive ? 'bg-secondary text-foreground' : 'text-muted-foreground'
                )
              }
            >
              Dashboard
            </NavLink>
            <NavLink
              to="/tracker"
              className={({ isActive }) =>
                cn(
                  'rounded-sm px-3 py-1.5 text-sm font-semibold transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  isActive ? 'bg-secondary text-foreground' : 'text-muted-foreground'
                )
              }
            >
              Rent tracker
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:py-8">{children}</main>
    </div>
  )
}

export function PageHeader({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="mb-6">
      <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
        {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
      </p>
      <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
      {sub && <p className="mt-1 text-sm text-muted-foreground">{sub}</p>}
    </div>
  )
}
