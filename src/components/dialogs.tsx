import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import type { House, PaymentMethod } from '@/types/house'
import { currentMonth } from '@/lib/store'

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</Label>
      {children}
    </div>
  )
}

const inputCls =
  'font-mono text-sm [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none'

/* ---------------- Edit tenant + rent ---------------- */

export function EditTenantDialog({
  house,
  open,
  onOpenChange,
  onSave,
}: {
  house: House
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (patch: { tenant: NonNullable<House['tenant']>; rent: NonNullable<House['rent']> }) => void
}) {
  const t = house.tenant!
  const r = house.rent!
  const [form, setForm] = useState({ ...t, ...r })
  useEffect(() => {
    if (open) setForm({ ...house.tenant!, ...house.rent! })
  }, [open, house])

  const set = (k: string, v: unknown) => setForm((f) => ({ ...f, [k]: v }))

  const submit = () => {
    onSave({
      tenant: {
        name: form.name.trim(),
        phone: form.phone.trim(),
        altPhone: form.altPhone.trim(),
        permanentAddress: form.permanentAddress.trim(),
        occupants: Number(form.occupants) || 1,
        occupation: form.occupation.trim(),
        joiningDate: form.joiningDate,
        expectedLeaving: form.expectedLeaving,
        idVerified: form.idVerified,
      },
      rent: {
        monthlyRent: Number(form.monthlyRent) || 0,
        securityDeposit: Number(form.securityDeposit) || 0,
        dueDay: Math.min(28, Math.max(1, Number(form.dueDay) || 5)),
        lastPaidDate: form.lastPaidDate || null,
        paymentMethod: form.paymentMethod,
        status: form.status,
      },
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>
            Edit tenant &amp; rent — {house.name}
          </DialogTitle>
          <DialogDescription>Update the tenant's details and rent terms. Saved in this browser only.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2 sm:grid-cols-2">
          <Field label="Tenant full name">
            <Input className={inputCls} value={form.name} onChange={(e) => set('name', e.target.value)} />
          </Field>
          <Field label="Contact number">
            <Input className={inputCls} value={form.phone} onChange={(e) => set('phone', e.target.value)} />
          </Field>
          <Field label="Alternative contact">
            <Input className={inputCls} value={form.altPhone} onChange={(e) => set('altPhone', e.target.value)} />
          </Field>
          <Field label="Occupation">
            <Input className={inputCls} value={form.occupation} onChange={(e) => set('occupation', e.target.value)} />
          </Field>
          <Field label="People living in house">
            <Input type="number" min={1} className={inputCls} value={form.occupants} onChange={(e) => set('occupants', e.target.value)} />
          </Field>
          <Field label="Permanent address">
            <Input className={inputCls} value={form.permanentAddress} onChange={(e) => set('permanentAddress', e.target.value)} />
          </Field>
          <Field label="Joining date">
            <Input type="date" className={inputCls} value={form.joiningDate} onChange={(e) => set('joiningDate', e.target.value)} />
          </Field>
          <Field label="Expected leaving date">
            <Input type="date" className={inputCls} value={form.expectedLeaving} onChange={(e) => set('expectedLeaving', e.target.value)} />
          </Field>
          <Field label="Monthly rent (₹)">
            <Input type="number" min={0} className={inputCls} value={form.monthlyRent} onChange={(e) => set('monthlyRent', e.target.value)} />
          </Field>
          <Field label="Security deposit (₹)">
            <Input type="number" min={0} className={inputCls} value={form.securityDeposit} onChange={(e) => set('securityDeposit', e.target.value)} />
          </Field>
          <Field label="Rent due day (of month)">
            <Input type="number" min={1} max={28} className={inputCls} value={form.dueDay} onChange={(e) => set('dueDay', e.target.value)} />
          </Field>
          <Field label="Last rent paid date">
            <Input type="date" className={inputCls} value={form.lastPaidDate ?? ''} onChange={(e) => set('lastPaidDate', e.target.value)} />
          </Field>
          <Field label="Payment method">
            <Select value={form.paymentMethod} onValueChange={(v) => set('paymentMethod', v as PaymentMethod)}>
              <SelectTrigger className={inputCls}><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Cash">Cash</SelectItem>
                <SelectItem value="UPI">UPI</SelectItem>
                <SelectItem value="Bank transfer">Bank transfer</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field label="Rent payment status">
            <Select value={form.status} onValueChange={(v) => set('status', v)}>
              <SelectTrigger className={inputCls}><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        </div>
        <label className="flex items-center gap-2 pt-1 text-sm">
          <Checkbox checked={form.idVerified} onCheckedChange={(v) => set('idVerified', !!v)} />
          ID documents verified
        </label>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={submit}>Save changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/* ---------------- Record payment ---------------- */

export function RecordPaymentDialog({
  house,
  open,
  onOpenChange,
  onSave,
}: {
  house: House
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (month: string, amount: number, paidOn: string, method: PaymentMethod) => void
}) {
  const today = new Date().toISOString().slice(0, 10)
  const [amount, setAmount] = useState<number>(house.rent?.monthlyRent ?? 0)
  const [paidOn, setPaidOn] = useState(today)
  const [method, setMethod] = useState<PaymentMethod>(house.rent?.paymentMethod ?? 'UPI')
  const [month, setMonth] = useState(currentMonth())

  useEffect(() => {
    if (open) {
      setAmount(house.rent?.monthlyRent ?? 0)
      setPaidOn(today)
      setMethod(house.rent?.paymentMethod ?? 'UPI')
      setMonth(currentMonth())
    }
  }, [open, house])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Record rent payment — {house.name}</DialogTitle>
          <DialogDescription>{house.tenant?.name} · logs the payment and marks rent as paid.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2">
          <Field label="For month">
            <Input type="month" className={inputCls} value={month} onChange={(e) => setMonth(e.target.value)} />
          </Field>
          <Field label="Amount received (₹)">
            <Input type="number" min={0} className={inputCls} value={amount} onChange={(e) => setAmount(Number(e.target.value))} />
          </Field>
          <Field label="Paid on">
            <Input type="date" className={inputCls} value={paidOn} onChange={(e) => setPaidOn(e.target.value)} />
          </Field>
          <Field label="Payment method">
            <Select value={method} onValueChange={(v) => setMethod(v as PaymentMethod)}>
              <SelectTrigger className={inputCls}><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="Cash">Cash</SelectItem>
                <SelectItem value="UPI">UPI</SelectItem>
                <SelectItem value="Bank transfer">Bank transfer</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={() => { onSave(month, amount, paidOn, method); onOpenChange(false) }}>Record payment</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/* ---------------- Add previous tenant ---------------- */

export function PreviousTenantDialog({
  house,
  open,
  onOpenChange,
  onSave,
}: {
  house: House
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (record: House['previousTenants'][number]) => void
}) {
  const empty = { name: '', phone: '', joined: '', left: '', monthlyRent: 0, depositAmount: 0, depositSettled: true, note: '' }
  const [form, setForm] = useState(empty)
  useEffect(() => {
    if (open) setForm(empty)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])
  const set = (k: string, v: unknown) => setForm((f) => ({ ...f, [k]: v }))

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add previous tenant — {house.name}</DialogTitle>
          <DialogDescription>Record a past tenant for the history of this house.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2 sm:grid-cols-2">
          <Field label="Full name">
            <Input className={inputCls} value={form.name} onChange={(e) => set('name', e.target.value)} />
          </Field>
          <Field label="Contact number">
            <Input className={inputCls} value={form.phone} onChange={(e) => set('phone', e.target.value)} />
          </Field>
          <Field label="Joined on">
            <Input type="date" className={inputCls} value={form.joined} onChange={(e) => set('joined', e.target.value)} />
          </Field>
          <Field label="Left on">
            <Input type="date" className={inputCls} value={form.left} onChange={(e) => set('left', e.target.value)} />
          </Field>
          <Field label="Monthly rent then (₹)">
            <Input type="number" min={0} className={inputCls} value={form.monthlyRent || ''} onChange={(e) => set('monthlyRent', Number(e.target.value))} />
          </Field>
          <Field label="Deposit amount (₹)">
            <Input type="number" min={0} className={inputCls} value={form.depositAmount || ''} onChange={(e) => set('depositAmount', Number(e.target.value))} />
          </Field>
        </div>
        <Field label="Notes (deposit settlement etc.)">
          <Textarea className="text-sm" value={form.note} onChange={(e) => set('note', e.target.value)} rows={2} />
        </Field>
        <label className="flex items-center gap-2 pt-3 text-sm">
          <Checkbox checked={form.depositSettled} onCheckedChange={(v) => set('depositSettled', !!v)} />
          Deposit fully settled
        </label>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button
            disabled={!form.name.trim() || !form.joined || !form.left}
            onClick={() => { onSave({ ...form, id: `pt-${Date.now()}` }); onOpenChange(false) }}
          >
            Save record
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
