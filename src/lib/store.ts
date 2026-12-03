import { useEffect, useState } from 'react'
import type { House } from '@/types/house'
import { SEED_HOUSES } from '@/lib/seed'

const STORAGE_KEY = 'rent-ledger-houses-v1'

function load(): House[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed as House[]
    }
  } catch {
    // fall through to seed
  }
  return SEED_HOUSES
}

export function useHouses() {
  const [houses, setHouses] = useState<House[]>(load)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(houses))
    } catch {
      // storage full or unavailable — keep in-memory state
    }
  }, [houses])

  const updateHouse = (id: string, updater: (h: House) => House) => {
    setHouses((prev) => prev.map((h) => (h.id === id ? updater(h) : h)))
  }

  return { houses, updateHouse }
}

// ---- date helpers ----

export function fmtDate(iso: string | null | undefined): string {
  if (!iso) return '—'
  const d = new Date(iso + 'T00:00:00')
  if (isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function fmtMonth(month: string): string {
  const d = new Date(month + '-01T00:00:00')
  return d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
}

export function currentMonth(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

/**
 * Next rent due date. If the rent for the current month is already paid,
 * the due date falls in the next month; otherwise the earliest unpaid month
 * (the month after the last payment) is used, so overdue houses show the date
 * they actually fell behind.
 */
export function nextDueDate(dueDay: number, lastPaidDate: string | null): string {
  const now = new Date()
  let base: Date
  if (lastPaidDate) {
    const ly = Number(lastPaidDate.slice(0, 4))
    const lm = Number(lastPaidDate.slice(5, 7))
    base = new Date(ly, lm, 1) // first day of the month after last payment
  } else {
    base = new Date(now.getFullYear(), now.getMonth(), 1)
  }
  const maxDay = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate()
  const day = Math.min(dueDay, maxDay)
  return `${base.getFullYear()}-${String(base.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

export function daysUntil(iso: string): number {
  const now = new Date()
  now.setHours(0, 0, 0, 0)
  const target = new Date(iso + 'T00:00:00')
  return Math.round((target.getTime() - now.getTime()) / 86400000)
}

export function fmtINR(n: number): string {
  return '₹' + n.toLocaleString('en-IN')
}

export function tenure(joining: string, leaving: string): string {
  const j = new Date(joining)
  const l = new Date(leaving)
  const months = (l.getFullYear() - j.getFullYear()) * 12 + (l.getMonth() - j.getMonth())
  if (months < 1) return '< 1 month'
  const y = Math.floor(months / 12)
  const mo = months % 12
  if (y === 0) return `${mo} mo`
  return mo === 0 ? `${y} yr` : `${y} yr ${mo} mo`
}
