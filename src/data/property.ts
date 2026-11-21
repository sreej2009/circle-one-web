/**
 * MOCK PROPERTY DATA. Address, phone and rating are placeholders to be
 * confirmed by the Circle One team. In production this comes from
 * GET /properties/:slug on the Circle One backend.
 */
import { brand } from '@/config/brand'
import { bookingConfig } from '@/config/booking'
import type { Destination, Property } from '@/types'
import { media } from './media'

export const destinations: Destination[] = [
  { slug: 'coimbatore', city: 'Coimbatore', state: 'Tamil Nadu', status: 'active' },
  { slug: 'ooty', city: 'Ooty', state: 'Tamil Nadu', status: 'coming-soon' },
  { slug: 'kochi', city: 'Kochi', state: 'Kerala', status: 'coming-soon' },
  { slug: 'bengaluru', city: 'Bengaluru', state: 'Karnataka', status: 'coming-soon' },
  { slug: 'pondicherry', city: 'Pondicherry', state: 'Puducherry', status: 'coming-soon' },
]

export const properties: Property[] = [
  {
    id: 'prop_cbe_01',
    slug: 'coimbatore',
    name: brand.propertyName,
    city: 'Coimbatore',
    state: 'Tamil Nadu',
    country: 'India',
    status: 'active',
    headline: 'Your stay in Coimbatore, with a community around it.',
    shortDescription:
      'Dorm beds and private rooms in a sociable hostel, close to the city’s cafés and transit and a short drive from the Western Ghats.',
    description: [
      'Circle One Coimbatore is for travellers who want a clean bed, a good shower and people to talk to. Stay in an 8-bed mixed dorm, a 6-bed female dorm or a private room, and spend the rest of the time in the lounge, the kitchen or at whatever is on that evening.',
      'Coimbatore makes a good base. Ooty and the Nilgiris are a morning drive away, Isha and the Velliangiri foothills are closer than that, and in town there are filter-coffee spots, textile markets and a busy start-up scene. If you’re here for work, a weekend or on the way to the hills, the team can help you plan it.',
    ],
    address: {
      line1: 'Near Race Course Road', // PLACEHOLDER — confirm exact street address
      area: 'Race Course',
      city: 'Coimbatore',
      state: 'Tamil Nadu',
      pincode: '641018',
    },
    geo: { lat: 11.0017, lng: 76.9773 }, // PLACEHOLDER — approximate area centroid
    contact: { phone: brand.supportPhone, email: brand.supportEmail, whatsapp: brand.whatsapp },
    rating: { score: 4.8, count: 0, source: 'Guest reviews', isPlaceholder: true },
    checkInTime: bookingConfig.checkInTime,
    checkOutTime: bookingConfig.checkOutTime,
    images: [media.dormWood, media.lounge, media.dormWindow, media.kitchen, media.privateRoom, media.loungeWhite, media.washroom],
    amenities: [
      'wifi',
      'lockers',
      'reading-lights',
      'attached-washroom',
      'air-conditioning',
      'common-areas',
      'community-spaces',
      'charging-points',
      'hot-water',
      'housekeeping',
      'cctv',
      'work-desk',
      'kitchen',
      'laundry',
    ],
    highlights: [
      { title: 'Built for meeting people', text: 'A lounge, a shared kitchen and weekly events, so you’ll always have someone to talk to.' },
      { title: 'Sleep that works', text: 'Curtained bunks, reading lights, lockers and blackout-friendly rooms.' },
      { title: 'Easy to get around', text: 'Close to the railway junction, city bus routes and the road to Ooty.' },
    ],
    houseRules: [
      `Check-in from ${bookingConfig.checkInTime}, check-out by ${bookingConfig.checkOutTime}.`,
      `Guests must be ${bookingConfig.minGuestAge}+ and carry a valid government photo ID. Foreign nationals need a passport and valid visa.`,
      'Quiet hours in rooms from 10:30 PM to 7:00 AM. The lounge stays open.',
      'No smoking or vaping indoors. Alcohol and drugs are not permitted on the property.',
      'Visitors are welcome in common areas until 9:00 PM. Only registered guests in rooms.',
      'Female dorm access is restricted to female guests.',
      'Please respect fellow guests, staff and the neighbourhood. We have zero tolerance for harassment.',
    ],
    nearby: [
      { name: 'Coimbatore Junction (railway)', distance: '≈ 3 km', kind: 'transit' },
      { name: 'Gandhipuram bus stand', distance: '≈ 5 km', kind: 'transit' },
      { name: 'Coimbatore International Airport', distance: '≈ 11 km', kind: 'transit' },
      { name: 'Race Course walking track', distance: '≈ 0.5 km', kind: 'sight' },
      { name: 'Brookefields Mall', distance: '≈ 3 km', kind: 'food' },
      { name: 'Marudamalai Temple', distance: '≈ 15 km', kind: 'sight' },
      { name: 'Adiyogi, Isha Yoga Centre', distance: '≈ 30 km', kind: 'nature' },
      { name: 'Ooty (Nilgiris)', distance: '≈ 85 km', kind: 'nature' },
    ],
    faqs: [
      {
        question: 'What are the check-in and check-out times?',
        answer: `Check-in is from ${bookingConfig.checkInTime} and check-out is by ${bookingConfig.checkOutTime}. Early check-in and late check-out depend on availability; message us on WhatsApp on the day.`,
      },
      {
        question: 'What ID do I need at check-in?',
        answer:
          'Indian guests can use Aadhaar, passport, driving licence or voter ID. Foreign nationals need a passport with a valid visa. PAN cards are not accepted as address proof.',
      },
      {
        question: 'Is the mixed dorm safe for solo female travellers?',
        answer:
          'Many solo women stay in our mixed dorms. If you’d prefer a women-only room, book the 6-bed female dorm. It has restricted access and its own washroom.',
      },
      {
        question: 'Are towels and linen provided?',
        answer: 'Fresh bed linen is included with every bed. Towels are available at the front desk for a small rental fee.',
      },
      {
        question: 'Can I store luggage before check-in or after check-out?',
        answer: 'Yes. Luggage storage at the front desk is free on your check-in and check-out days.',
      },
      {
        question: 'Do non-guests get to join events?',
        answer:
          'Most events are open to the public. Check the event page for details; some are guests-only because of space.',
      },
      {
        question: 'Is there parking?',
        answer: 'There is limited two-wheeler parking on site. For cars, there’s paid street parking nearby.',
      },
    ],
  },
]
