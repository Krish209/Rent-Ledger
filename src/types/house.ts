export type PropertyStatus = 'occupied' | 'vacant' | 'maintenance'
export type RentStatus = 'paid' | 'pending' | 'overdue'
export type PaymentMethod = 'Cash' | 'UPI' | 'Bank transfer'

export interface Tenant {
  name: string
  phone: string
  altPhone: string
  permanentAddress: string
  occupants: number
  occupation: string
  joiningDate: string // ISO date
  expectedLeaving: string // ISO date
  idVerified: boolean
}

export interface RentInfo {
  monthlyRent: number
  securityDeposit: number
  dueDay: number // day of month, e.g. 5
  lastPaidDate: string | null // ISO date
  paymentMethod: PaymentMethod
  status: RentStatus
}

export interface PaymentRecord {
  id: string
  month: string // e.g. "2026-11"
  amount: number
  paidOn: string // ISO date
  method: PaymentMethod
}

export interface PreviousTenant {
  id: string
  name: string
  phone: string
  joined: string
  left: string
  monthlyRent: number
  depositAmount: number
  depositSettled: boolean
  note: string
}

export interface House {
  id: string
  name: string // "House 1"
  address: string
  status: PropertyStatus
  tenant: Tenant | null
  rent: RentInfo | null
  paymentHistory: PaymentRecord[]
  previousTenants: PreviousTenant[]
}

export const PROPERTY_STATUS_LABEL: Record<PropertyStatus, string> = {
  occupied: 'Occupied',
  vacant: 'Vacant',
  maintenance: 'Under maintenance',
}

export const RENT_STATUS_LABEL: Record<RentStatus, string> = {
  paid: 'Paid',
  pending: 'Pending',
  overdue: 'Overdue',
}
