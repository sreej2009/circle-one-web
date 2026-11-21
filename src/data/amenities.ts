import type { Amenity, AmenityId } from '@/types'

export const amenities: Record<AmenityId, Amenity> = {
  wifi: { id: 'wifi', label: 'High-speed Wi-Fi', description: 'Fibre broadband across rooms and common areas', icon: 'wifi' },
  lockers: { id: 'lockers', label: 'Personal lockers', description: 'A secure locker for every bed — bring a padlock or buy one at the desk', icon: 'lock' },
  'reading-lights': { id: 'reading-lights', label: 'Reading lights', description: 'Your own light so you never wake the bunk below', icon: 'lamp' },
  'attached-washroom': { id: 'attached-washroom', label: 'Attached washroom', description: 'Washrooms inside or next to every room, cleaned daily', icon: 'bath' },
  'air-conditioning': { id: 'air-conditioning', label: 'Air conditioning', description: 'Climate-controlled rooms for Coimbatore afternoons', icon: 'snowflake' },
  'common-areas': { id: 'common-areas', label: 'Common lounge', description: 'Sofas, board games and a book swap shelf', icon: 'sofa' },
  'community-spaces': { id: 'community-spaces', label: 'Community spaces', description: 'Event space for open mics, workshops and movie nights', icon: 'users' },
  'charging-points': { id: 'charging-points', label: 'Charging points', description: 'Power socket and USB at every bed', icon: 'plug' },
  linen: { id: 'linen', label: 'Fresh linen', description: 'Clean sheets, pillow and blanket included', icon: 'bed' },
  'hot-water': { id: 'hot-water', label: '24×7 hot water', description: 'Hot showers any time of day', icon: 'droplets' },
  housekeeping: { id: 'housekeeping', label: 'Daily housekeeping', description: 'Rooms and washrooms cleaned every day', icon: 'sparkles' },
  cctv: { id: 'cctv', label: '24×7 security', description: 'Key-card access and CCTV in common areas', icon: 'shield' },
  'work-desk': { id: 'work-desk', label: 'Work-friendly corners', description: 'Desks, plug points and good chairs for remote work', icon: 'laptop' },
  kitchen: { id: 'kitchen', label: 'Shared kitchen', description: 'Fridge, microwave, kettle and basic cookware', icon: 'chef' },
  fan: { id: 'fan', label: 'Ceiling fans', description: 'Fans and cross-ventilation in every room', icon: 'fan' },
  'privacy-curtains': { id: 'privacy-curtains', label: 'Privacy curtains', description: 'Pull a curtain and your bunk becomes a pod', icon: 'curtains' },
  laundry: { id: 'laundry', label: 'Laundry service', description: 'Wash-and-fold on request (chargeable)', icon: 'shirt' },
  'female-only': { id: 'female-only', label: 'Female-only access', description: 'Room access restricted to female guests', icon: 'shieldCheck' },
}

/** The seven amenities highlighted on the homepage and property page. */
export const featuredAmenityIds: AmenityId[] = [
  'wifi',
  'lockers',
  'reading-lights',
  'attached-washroom',
  'air-conditioning',
  'common-areas',
  'community-spaces',
]

export const getAmenities = (ids: AmenityId[]) => ids.map((id) => amenities[id])
