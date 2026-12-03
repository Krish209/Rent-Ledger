import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ArrowLeft, BadgeCheck, BadgeX, IndianRupee, Pencil, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { AppShell, FieldRow, Money, StatusBadge } from '@/components/ui-bits'
import { EditTenantDialog, PreviousTenantDialog, RecordPaymentDialog } from '@/components/dialogs'
import { useHouses, fmtDate, fmtMonth, nextDueDate, tenure } from '@/lib/store'
import type { PaymentMethod, PropertyStatus } from '@/types/house'
import { PROPERTY_STATUS_LABEL } from '@/types/house'
import { cn } from '@/lib/utils'

export default function HouseDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { houses, updateHouse } = useHouses()
  const house = houses.find((h) => h.id === id)

  const [editOpen, setEditOpen] = useState(false)
  const [payOpen, setPayOpen] = useState(false)
  const [histOpen, setHistOpen] = useState(false)

  const nextDue = useMemo(
    () => (house?.rent ? nextDueDate(house.rent.dueDay, house.rent.lastPaidDate) : null),
    [house]
  )

  if (!house) {
    return (
      <AppShell>
        <div className="py-20 text-center">
          <p className="text-lg font-bold">House not found</p>
          <Link to="/" className="mt-2 inline-block text-sm font-semibold text-primary hover:underline">
            Back to dashboard
          </Link>
        </div>
      </AppShell>
    )
  }

  const occupied = house.status === 'occupied' && house.tenant && house.rent

  return (
    <AppShell>
      <div className="mb-6">
        <button
          onClick={() => navigate(-1)}
          className="mb-4 inline-flex items-center gap-1.5 rounded-sm px-2 py-1 text-sm font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="size-4" aria-hidden /> Back
        </button>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{house.name}</h1>
          <StatusBadge status={house.status} />
          {house.rent && <StatusBadge status={house.rent.status} />}
        </div>
        <p className="mt-1 font-mono text-sm text-muted-foreground">{house.address}</p>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-2">
        {/* A. Property details */}
        <section className="rounded-md border border-border bg-card shadow-xs">
          <header className="border-b border-border px-4 py-3 sm:px-5">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">A</p>
            <h2 className="text-base font-bold tracking-tight">Property details</h2>
          </header>
          <dl className="divide-y divide-border px-4 sm:px-5">
            <FieldRow label="Property ID" mono>{house.id.toUpperCase()}</FieldRow>
            <FieldRow label="Address">{house.address}</FieldRow>
            <FieldRow label="Status">
              <Select
                value={house.status}
                onValueChange={(v) => updateHouse(house.id, (h) => ({ ...h, status: v as PropertyStatus }))}
              >
                <SelectTrigger className="h-8 w-52 font-mono text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(PROPERTY_STATUS_LABEL) as PropertyStatus[]).map((s) => (
                    <SelectItem key={s} value={s}>{PROPERTY_STATUS_LABEL[s]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FieldRow>
          </dl>
        </section>

        {/* B. Tenant details */}
        <section className="rounded-md border border-border bg-card shadow-xs">
          <header className="flex items-center justify-between border-b border-border px-4 py-3 sm:px-5">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">B</p>
              <h2 className="text-base font-bold tracking-tight">Tenant details</h2>
            </div>
            {occupied && (
              <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
                <Pencil className="size-3.5" aria-hidden /> Edit
              </Button>
            )}
          </header>
          {house.tenant ? (
            <dl className="divide-y divide-border px-4 sm:px-5">
              <FieldRow label="Full name">{house.tenant.name}</FieldRow>
              <FieldRow label="Contact number" mono>{house.tenant.phone}</FieldRow>
              <FieldRow label="Alternative contact" mono>{house.tenant.altPhone || '—'}</FieldRow>
              <FieldRow label="Permanent address">{house.tenant.permanentAddress}</FieldRow>
              <FieldRow label="People living in house" mono>{house.tenant.occupants}</FieldRow>
              <FieldRow label="Occupation">{house.tenant.occupation}</FieldRow>
              <FieldRow label="Joined on" mono>{fmtDate(house.tenant.joiningDate)}</FieldRow>
              <FieldRow label="Expected leaving" mono>{fmtDate(house.tenant.expectedLeaving)}</FieldRow>
              <FieldRow label="Tenancy length" mono>{tenure(house.tenant.joiningDate, house.tenant.expectedLeaving)}</FieldRow>
              <FieldRow label="ID verification">
                <span className={cn('inline-flex items-center gap-1.5 text-sm font-semibold', house.tenant.idVerified ? 'text-paid' : 'text-pending')}>
                  {house.tenant.idVerified ? <BadgeCheck className="size-4" aria-hidden /> : <BadgeX className="size-4" aria-hidden />}
                  {house.tenant.idVerified ? 'Verified' : 'Pending'}
                </span>
              </FieldRow>
            </dl>
          ) : (
            <p className="px-4 py-6 text-sm text-muted-foreground sm:px-5">
              {house.status === 'vacant' ? 'No tenant — this house is vacant.' : 'No tenant — this house is under maintenance.'}
            </p>
          )}
        </section>

        {/* C. Rent details */}
        <section className="rounded-md border border-border bg-card shadow-xs">
          <header className="flex items-center justify-between border-b border-border px-4 py-3 sm:px-5">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">C</p>
              <h2 className="text-base font-bold tracking-tight">Rent details</h2>
            </div>
            {occupied && (
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
                  <Pencil className="size-3.5" aria-hidden /> Edit
                </Button>
                <Button size="sm" onClick={() => setPayOpen(true)}>
                  <IndianRupee className="size-3.5" aria-hidden /> Record payment
                </Button>
              </div>
            )}
          </header>
          {house.rent ? (
            <dl className="divide-y divide-border px-4 sm:px-5">
              <FieldRow label="Monthly rent"><Money value={house.rent.monthlyRent} /></FieldRow>
              <FieldRow label="Security deposit"><Money value={house.rent.securityDeposit} /></FieldRow>
              <FieldRow label="Rent due day" mono>{house.rent.dueDay}th of every month</FieldRow>
              <FieldRow label="Last rent paid" mono>{fmtDate(house.rent.lastPaidDate)}</FieldRow>
              <FieldRow label="Next rent due" mono>{fmtDate(nextDue)}</FieldRow>
              <FieldRow label="Payment method">{house.rent.paymentMethod}</FieldRow>
              <FieldRow label="Payment status"><StatusBadge status={house.rent.status} /></FieldRow>
              <FieldRow label="Next expected amount"><Money value={house.rent.monthlyRent} /></FieldRow>
            </dl>
          ) : (
            <p className="px-4 py-6 text-sm text-muted-foreground sm:px-5">No rent set for this house.</p>
          )}
        </section>

        {/* Payment history */}
        <section className="rounded-md border border-border bg-card shadow-xs lg:col-span-2">
          <header className="border-b border-border px-4 py-3 sm:px-5">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Rent payment tracker</p>
            <h2 className="text-base font-bold tracking-tight">Payment history</h2>
          </header>
          {house.paymentHistory.length === 0 ? (
            <p className="px-4 py-6 text-sm text-muted-foreground sm:px-5">No payments recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="font-mono text-[11px] uppercase tracking-[0.15em]">Month</TableHead>
                  <TableHead className="text-right font-mono text-[11px] uppercase tracking-[0.15em]">Amount</TableHead>
                  <TableHead className="font-mono text-[11px] uppercase tracking-[0.15em]">Paid on</TableHead>
                  <TableHead className="font-mono text-[11px] uppercase tracking-[0.15em]">Method</TableHead>
                  <TableHead className="font-mono text-[11px] uppercase tracking-[0.15em]">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {[...house.paymentHistory]
                  .sort((a, b) => b.month.localeCompare(a.month))
                  .map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-mono text-sm font-semibold tabular-nums">{fmtMonth(p.month)}</TableCell>
                      <TableCell className="text-right"><Money value={p.amount} /></TableCell>
                      <TableCell className="font-mono text-sm tabular-nums">{fmtDate(p.paidOn)}</TableCell>
                      <TableCell className="text-sm">{p.method}</TableCell>
                      <TableCell><StatusBadge status="paid" /></TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
            </div>
          )}
        </section>

        {/* Previous tenants */}
        <section className="rounded-md border border-border bg-card shadow-xs lg:col-span-2">
          <header className="flex items-center justify-between border-b border-border px-4 py-3 sm:px-5">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">History</p>
              <h2 className="text-base font-bold tracking-tight">Previous tenants</h2>
            </div>
            <Button variant="outline" size="sm" onClick={() => setHistOpen(true)}>
              <Plus className="size-3.5" aria-hidden /> Add record
            </Button>
          </header>
          {house.previousTenants.length === 0 ? (
            <p className="px-4 py-6 text-sm text-muted-foreground sm:px-5">No previous tenant records.</p>
          ) : (
            <ul className="divide-y divide-border">
              {house.previousTenants.map((pt) => (
                <li key={pt.id} className="px-4 py-4 sm:px-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-sm font-bold">
                      {pt.name}
                      <span className="ml-2 font-mono text-xs font-normal text-muted-foreground">{pt.phone}</span>
                    </p>
                    <span className={cn('inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider', pt.depositSettled ? 'text-paid' : 'text-pending')}>
                      {pt.depositSettled ? 'Deposit settled' : 'Deposit pending'}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-xs text-muted-foreground tabular-nums">
                    {fmtDate(pt.joined)} → {fmtDate(pt.left)} · rent <Money value={pt.monthlyRent} /> · deposit <Money value={pt.depositAmount} />
                  </p>
                  {pt.note && <p className="mt-1 text-sm text-muted-foreground">{pt.note}</p>}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {occupied && (
        <>
          <EditTenantDialog
            house={house}
            open={editOpen}
            onOpenChange={setEditOpen}
            onSave={({ tenant, rent }) =>
              updateHouse(house.id, (h) => ({ ...h, tenant, rent }))
            }
          />
          <RecordPaymentDialog
            house={house}
            open={payOpen}
            onOpenChange={setPayOpen}
            onSave={(month, amount, paidOn, method: PaymentMethod) =>
              updateHouse(house.id, (h) => ({
                ...h,
                rent: h.rent ? { ...h.rent, status: 'paid', lastPaidDate: paidOn, paymentMethod: method } : h.rent,
                paymentHistory: [
                  ...h.paymentHistory,
                  { id: `pay-${Date.now()}`, month, amount, paidOn, method },
                ],
              }))
            }
          />
        </>
      )}
      <PreviousTenantDialog
        house={house}
        open={histOpen}
        onOpenChange={setHistOpen}
        onSave={(record) => updateHouse(house.id, (h) => ({ ...h, previousTenants: [...h.previousTenants, record] }))}
      />
    </AppShell>
  )
}
