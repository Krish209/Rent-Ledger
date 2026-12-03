import { Link, useNavigate } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { AppShell, Money, PageHeader, StatusBadge } from '@/components/ui-bits'
import { useHouses, fmtDate, nextDueDate } from '@/lib/store'
import type { House } from '@/types/house'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'

export default function Tracker() {
  const { houses } = useHouses()
  const rows = houses.filter((h) => h.tenant && h.rent)
  const total = rows.reduce((s, h) => s + (h.rent?.monthlyRent ?? 0), 0)

  return (
    <AppShell>
      <PageHeader title="Rent tracker" sub="Payment status for every rented house this month." />

      <div className="overflow-x-auto rounded-md border border-border bg-card shadow-xs">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead className="font-mono text-[11px] uppercase tracking-[0.15em]">House</TableHead>
              <TableHead className="font-mono text-[11px] uppercase tracking-[0.15em]">Tenant</TableHead>
              <TableHead className="text-right font-mono text-[11px] uppercase tracking-[0.15em]">Monthly rent</TableHead>
              <TableHead className="font-mono text-[11px] uppercase tracking-[0.15em]">Due day</TableHead>
              <TableHead className="font-mono text-[11px] uppercase tracking-[0.15em]">Next due date</TableHead>
              <TableHead className="font-mono text-[11px] uppercase tracking-[0.15em]">Status</TableHead>
              <TableHead className="w-10" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((h) => (
              <TrackerRow key={h.id} house={h} />
            ))}
          </TableBody>
        </Table>
        <div className="flex items-center justify-between border-t border-border px-4 py-3">
          <p className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            {rows.length} rented · {rows.filter((h) => h.rent?.status === 'paid').length} paid
          </p>
          <p className="font-mono text-sm font-bold tabular-nums">Total <Money value={total} /></p>
        </div>
      </div>
    </AppShell>
  )
}

function TrackerRow({ house }: { house: House }) {
  const r = house.rent!
  const navigate = useNavigate()
  return (
    <TableRow className="cursor-pointer" onClick={() => navigate(`/house/${house.id}`)}>
      <TableCell className="font-bold">{house.name}</TableCell>
      <TableCell>
        <p className="font-medium">{house.tenant?.name}</p>
        <p className="font-mono text-xs text-muted-foreground">{house.tenant?.phone}</p>
      </TableCell>
      <TableCell className="text-right"><Money value={r.monthlyRent} /></TableCell>
      <TableCell className="font-mono text-sm tabular-nums">{r.dueDay}{ordinal(r.dueDay)} of month</TableCell>
      <TableCell className="font-mono text-sm tabular-nums">{fmtDate(nextDueDate(r.dueDay, r.lastPaidDate))}</TableCell>
      <TableCell><StatusBadge status={r.status} /></TableCell>
      <TableCell>
        <Link
          to={`/house/${house.id}`}
          aria-label={`Open ${house.name}`}
          className="inline-flex size-8 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </TableCell>
    </TableRow>
  )
}

function ordinal(d: number): string {
  if (d >= 11 && d <= 13) return 'th'
  switch (d % 10) {
    case 1: return 'st'
    case 2: return 'nd'
    case 3: return 'rd'
    default: return 'th'
  }
}
