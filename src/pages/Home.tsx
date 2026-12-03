import { Link } from 'react-router'
import { ArrowRight, House as HouseIcon, Phone, Users } from 'lucide-react'
import { AppShell, Money, PageHeader, StatusBadge } from '@/components/ui-bits'
import { useHouses, daysUntil, fmtDate, nextDueDate } from '@/lib/store'
import { cn } from '@/lib/utils'

export default function Home() {
  const { houses } = useHouses()
  const occupied = houses.filter((h) => h.status === 'occupied' && h.tenant && h.rent)
  const monthlyTotal = occupied.reduce((s, h) => s + (h.rent?.monthlyRent ?? 0), 0)
  const collected = occupied.filter((h) => h.rent?.status === 'paid').reduce((s, h) => s + (h.rent?.monthlyRent ?? 0), 0)
  const pendingCount = occupied.filter((h) => h.rent?.status === 'pending').length
  const overdueCount = occupied.filter((h) => h.rent?.status === 'overdue').length
  const vacant = houses.filter((h) => h.status === 'vacant').length

  const dueSoon = occupied
    .map((h) => ({ h, due: h.rent ? nextDueDate(h.rent.dueDay, h.rent.lastPaidDate) : '' }))
    .filter((x) => x.due)
    .sort((a, b) => daysUntil(a.due) - daysUntil(b.due))

  return (
    <AppShell>
      <PageHeader title="Dashboard" sub="An overview of every house — tenants, rent and due dates." />

      {/* summary strip */}
      <section aria-label="Summary" className="mb-8 grid grid-cols-2 divide-border overflow-hidden rounded-md border border-border bg-card shadow-xs lg:grid-cols-4 lg:divide-x">
        <Stat label="Expected this month" value={<Money value={monthlyTotal} className="text-xl sm:text-2xl" />} sub={`${occupied.length} occupied house${occupied.length === 1 ? '' : 's'}`} />
        <Stat label="Collected" value={<Money value={collected} className="text-xl sm:text-2xl text-paid" />} sub={`of ${(monthlyTotal - collected).toLocaleString('en-IN')} pending`} highlight={collected > 0 ? 'paid' : undefined} />
        <Stat label="Pending / overdue" value={<span className="font-mono text-xl font-semibold tabular-nums sm:text-2xl text-pending">{pendingCount} / <span className="text-overdue">{overdueCount}</span></span>} sub="awaiting payment" highlight={overdueCount > 0 ? 'overdue' : pendingCount > 0 ? 'pending' : undefined} />
        <Stat label="Vacant houses" value={<span className="font-mono text-xl font-semibold tabular-nums sm:text-2xl">{vacant}</span>} sub={vacant > 0 ? 'ready to rent' : 'none free'} />
      </section>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        {/* houses grid */}
        <section aria-label="Houses">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="text-lg font-bold tracking-tight">Houses</h2>
            <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">{houses.length} total</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {houses.map((h) => (
              <Link
                key={h.id}
                to={`/house/${h.id}`}
                className="group rounded-md border border-border bg-card p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-9 items-center justify-center rounded-sm bg-secondary text-primary">
                      <HouseIcon className="size-4.5" aria-hidden />
                    </span>
                    <div>
                      <p className="text-[15px] font-bold leading-tight">{h.name}</p>
                      <p className="text-xs text-muted-foreground">{h.address}</p>
                    </div>
                  </div>
                  <StatusBadge status={h.status} />
                </div>
                {h.tenant && h.rent ? (
                  <div className="mt-4 space-y-2 border-t border-border pt-3 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-1.5 text-muted-foreground">
                        <Users className="size-3.5 shrink-0" aria-hidden />
                        <span className="truncate font-medium text-foreground">{h.tenant.name}</span>
                      </span>
                      <Money value={h.rent.monthlyRent} />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-1.5 font-mono text-xs text-muted-foreground">
                        <Phone className="size-3.5 shrink-0" aria-hidden />
                        <span className="truncate">{h.tenant.phone}</span>
                      </span>
                      <StatusBadge status={h.rent.status} />
                    </div>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                      Due {fmtDate(nextDueDate(h.rent.dueDay, h.rent.lastPaidDate))}
                    </p>
                  </div>
                ) : (
                  <p className="mt-4 border-t border-border pt-3 text-sm text-muted-foreground">
                    {h.status === 'vacant' ? 'No tenant — house is vacant.' : 'No tenant — under maintenance.'}
                  </p>
                )}
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  View details <ArrowRight className="size-3.5" aria-hidden />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* due soon panel */}
        <aside aria-label="Upcoming due dates">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="text-lg font-bold tracking-tight">Due dates</h2>
            <span className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">nearest first</span>
          </div>
          <div className="rounded-md border border-border bg-card shadow-xs">
            {dueSoon.length === 0 ? (
              <p className="p-4 text-sm text-muted-foreground">No occupied houses yet.</p>
            ) : (
              <ul className="divide-y divide-border">
                {dueSoon.map(({ h, due }) => {
                  const d = daysUntil(due)
                  const tone = h.rent?.status === 'overdue' ? 'text-overdue' : d <= 3 ? 'text-pending' : 'text-muted-foreground'
                  return (
                    <li key={h.id}>
                      <Link to={`/house/${h.id}`} className="flex items-center justify-between gap-2 px-4 py-3 transition-colors hover:bg-secondary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        <div className="min-w-0">
                          <p className="text-sm font-bold">{h.name}</p>
                          <p className="truncate text-xs text-muted-foreground">{h.tenant?.name}</p>
                        </div>
                        <div className="text-right">
                          <Money value={h.rent?.monthlyRent} className="text-sm" />
                          <p className={cn('font-mono text-[11px]', tone)}>
                            {d < 0 ? `${-d}d overdue` : d === 0 ? 'due today' : `in ${d}d · ${fmtDate(due)}`}
                          </p>
                        </div>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </AppShell>
  )
}

function Stat({
  label,
  value,
  sub,
  highlight,
}: {
  label: string
  value: React.ReactNode
  sub: string
  highlight?: 'paid' | 'pending' | 'overdue'
}) {
  return (
    <div className={cn('px-4 py-3.5 sm:px-5', highlight && highlight !== 'paid' && 'bg-pending/40', highlight === 'paid' && 'bg-paid/40')}>
      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">{label}</p>
      <div className="mt-1.5">{value}</div>
      <p className="mt-1 text-xs text-muted-foreground">{sub}</p>
    </div>
  )
}
