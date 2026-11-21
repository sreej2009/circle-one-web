import type { Gender } from '@/types'

export const genderOptions: { value: Gender; label: string }[] = [
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
  { value: 'non-binary', label: 'Non-binary' },
  { value: 'prefer-not', label: 'Prefer not to say' },
]

export const nationalities = [
  'Indian',
  'American',
  'Australian',
  'Bangladeshi',
  'British',
  'Canadian',
  'Dutch',
  'French',
  'German',
  'Israeli',
  'Italian',
  'Japanese',
  'Malaysian',
  'Nepali',
  'New Zealander',
  'Singaporean',
  'South African',
  'Spanish',
  'Sri Lankan',
  'Swiss',
  'Emirati',
  'Other',
]

export const netBankingBanks = [
  'State Bank of India',
  'HDFC Bank',
  'ICICI Bank',
  'Axis Bank',
  'Kotak Mahindra Bank',
  'Indian Bank',
  'Canara Bank',
  'Bank of Baroda',
  'Punjab National Bank',
  'Karur Vysya Bank',
  'City Union Bank',
  'Other bank',
]
