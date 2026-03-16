export type VerificationStatus = 'none' | 'pending' | 'verified' | 'rejected'

export interface Profile {
  id: string
  email: string
  full_name: string
  avatar_url?: string
  bio?: string
  location?: string
  children_ages?: string[]
  credits: number
  is_verified: boolean
  is_admin: boolean
  is_super_admin: boolean
  admin_roles: string[]
  admin_permissions: string[]
  verification_status: VerificationStatus
  created_at: string
  updated_at: string
}

export interface Playdate {
  id: string
  host_id: string
  title: string
  description?: string
  location: string
  date: string
  max_children: number
  age_range_min: number
  age_range_max: number
  credits_required: number
  status: 'open' | 'closed' | 'cancelled'
  created_at: string
  host?: Profile
  attendee_count?: number
}

export interface CreditTransaction {
  id: string
  user_id: string
  amount: number
  type: 'earned' | 'spent' | 'bonus' | 'registration'
  description: string
  created_at: string
}
