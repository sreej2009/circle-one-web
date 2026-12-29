/**
 * MOCK PROPERTY DATA. Address, phone, house rules and FAQs are placeholders to be
 * confirmed by the Circle One team. In production this comes from
 * GET /properties/:slug on the Circle One backend.
 */
import { brand } from '@/config/brand'
import { bookingConfig } from '@/config/booking'
import type { Destination, ImageAsset, Property } from '@/types'
import { media } from './media'

const localImage = (file: string, alt: string): ImageAsset => ({ src: `${import.meta.env.BASE_URL}locations/${file}`, alt })

/** Open house first, then upcoming ones. Upcoming areas and copy are to be confirmed as sites are signed. */
export const destinations: Destination[] = [
  {
    slug: 'coimbatore',
    city: 'Coimbatore',
    state: 'Tamil Nadu',
    status: 'active',
    area: 'Race Course, Tamil Nadu',
    blurb: 'Dorm beds, private rooms and a lounge full of people heading for the hills.',
    image: media.dormWood,
  },
  {
    slug: 'anaikatti',
    city: 'Anaikatti',
    state: 'Tamil Nadu',
    status: 'coming-soon',
    area: 'On the Tamil Nadu–Kerala border',
    blurb: 'Forest roads and quiet hills, close enough to Coimbatore for a weekend.',
    image: localImage('anaikatti.webp', 'Road curving through dense green forest in the Attappadi hills, near Anaikatti'),
    imageCredit: {
      author: 'Nativeplants garden',
      source: 'https://commons.wikimedia.org/wiki/File:Attappadi_ghat_road_(92772).jpg',
      license: 'CC BY-SA 3.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/',
    },
    roadKm: 30,
  },
  {
    slug: 'ooty',
    city: 'Ooty',
    state: 'Tamil Nadu',
    status: 'coming-soon',
    area: 'The Nilgiris, Tamil Nadu',
    blurb: 'Tea slopes, cold mornings and the toy train up from Mettupalayam.',
    image: localImage('ooty.webp', 'Rows of tea bushes running up to tall trees near Ooty'),
    imageCredit: {
      author: 'Timothy A. Gonsalves',
      source: 'https://commons.wikimedia.org/wiki/File:Tea_Rows_Monarch_Ooty_Nilgiris_Mar21_A7C_00291.jpg',
      license: 'CC BY-SA 4.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    },
    roadKm: 85,
  },
  {
    slug: 'kodaikanal',
    city: 'Kodaikanal',
    state: 'Tamil Nadu',
    status: 'coming-soon',
    area: 'Poombarai village, Palani Hills',
    blurb: 'A hill village above terraced fields, about 18 km past Kodaikanal town.',
    image: localImage('kodaikanal.webp', 'Terraced fields below a hill village near Kodaikanal'),
    imageCredit: {
      author: 'Ramkumar',
      source: 'https://commons.wikimedia.org/wiki/File:Terraced_farming-_Kodaikanal.jpg',
      license: 'CC BY-SA 2.0',
      licenseUrl: 'https://creativecommons.org/licenses/by-sa/2.0/',
    },
    roadKm: 170,
  },
  {
    slug: 'kerala',
    city: 'Kerala',
    state: 'India',
    status: 'coming-soon',
    area: 'Town to be announced',
    blurb: 'Our first house across the border. We’ll share the exact spot soon.',
    image: media.keralaBackwaters,
  },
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
      'Dorm beds and private rooms in Coimbatore, with common areas and community events that make it easy to meet people.',
    description: [
      'Circle One Coimbatore has 8-bed mixed dorms with and without AC, a 6-bed female dorm and private rooms. Every bed comes with a locker and a reading light, and the common areas and community spaces are where the house comes together.',
      'Coimbatore makes a good base: temples, markets and food in the city, with the Nilgiris and the Western Ghats within easy reach.',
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
    checkInTime: bookingConfig.checkInTime,
    checkOutTime: bookingConfig.checkOutTime,
    images: [media.dormWood, media.lounge, media.dormWindow, media.kitchen, media.privateRoom, media.loungeWhite, media.washroom],
    amenities: ['wifi', 'lockers', 'reading-lights', 'attached-washroom', 'air-conditioning', 'common-areas', 'community-spaces'],
    highlights: [
      { title: 'Made for meeting people', text: 'Common areas and community events, so company is never far away.' },
      { title: 'Simple, comfortable rooms', text: 'Lockers, reading lights and attached washrooms across the house.' },
      { title: 'A base for the region', text: 'See Coimbatore, then head for the hills.' },
    ],
    houseRules: [
      `Guests must be ${bookingConfig.minGuestAge}+ and carry a valid government photo ID. Foreign nationals need a passport and valid visa.`,
      'Quiet hours in rooms from 10:30 PM to 7:00 AM.',
      'No smoking or vaping indoors. No alcohol or drugs on the property.',
      'Only registered guests in rooms. Visitors are welcome in common areas.',
      'The female dorm is for female guests only.',
      'Respect fellow guests, staff and the neighbourhood. Harassment of any kind is not tolerated.',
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
        answer: `Check-in is from ${bookingConfig.checkInTime} and check-out is by ${bookingConfig.checkOutTime}. For early check-in or late check-out, contact the property before you arrive.`,
      },
      {
        question: 'What ID do I need at check-in?',
        answer: 'Indian guests can use Aadhaar, passport, driving licence or voter ID. Foreign nationals need a passport with a valid visa.',
      },
      {
        question: 'Is there a women-only option?',
        answer: 'Yes. The 6-bed female dorm is reserved for female guests. Women are also welcome in the mixed dorms and private rooms.',
      },
      {
        question: 'Can non-guests join events?',
        answer: 'Some events are open to the public and some are for in-house guests. Each event page says who can attend.',
      },
    ],
  },
]
