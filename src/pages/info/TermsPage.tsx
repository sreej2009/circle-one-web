import { Link } from 'react-router-dom'
import { brand } from '@/config/brand'
import { bookingConfig } from '@/config/booking'
import { routes } from '@/config/site'
import { useSeo } from '@/hooks/useSeo'
import { LegalLayout, type LegalSection } from './LegalLayout'

const sections: LegalSection[] = [
  {
    id: 'scope',
    title: 'Scope',
    body: <p>These terms apply to bookings and event registrations made on {brand.domain} and to your stay at any {brand.name} property. By booking, you agree to them on behalf of everyone in your booking.</p>,
  },
  {
    id: 'eligibility',
    title: 'Eligibility & ID',
    body: (
      <ul>
        <li>All guests must be {bookingConfig.minGuestAge} or older.</li>
        <li>Every guest must show a valid government photo ID at check-in. Foreign nationals must show a passport and valid visa.</li>
        <li>Names on the booking must match the IDs presented. We may refuse check-in if they don’t, and the cancellation policy will apply.</li>
      </ul>
    ),
  },
  {
    id: 'bookings',
    title: 'Bookings & payment',
    body: (
      <>
        <p>Dorm bookings are per bed and private room bookings are per room. A booking is confirmed only when payment succeeds and you receive a booking ID.</p>
        <p>Prices are shown in Indian Rupees and include applicable taxes at checkout. Rates can change until a booking is confirmed.</p>
      </>
    ),
  },
  {
    id: 'stay',
    title: 'During your stay',
    body: (
      <ul>
        <li>Check-in from {bookingConfig.checkInTime}; check-out by {bookingConfig.checkOutTime}. Late check-out may be charged.</li>
        <li>Follow the house rules, including quiet hours, no smoking indoors and no alcohol or drugs on the property.</li>
        <li>Female dorms are restricted to female guests.</li>
        <li>Lockers are provided; you’re responsible for your belongings. We’re not liable for loss of items not stored in a locker.</li>
        <li>Guests are responsible for damage they cause to property or furnishings.</li>
      </ul>
    ),
  },
  {
    id: 'conduct',
    title: 'Conduct & safety',
    body: <p>We have zero tolerance for harassment, discrimination, violence or illegal activity. We may ask any guest who breaks these terms to leave without a refund, and we may involve the authorities.</p>,
  },
  {
    id: 'cancellations',
    title: 'Cancellations',
    body: (
      <p>
        Cancellations and refunds follow our <Link to={routes.cancellation} className="font-medium text-ink underline underline-offset-4">Cancellation & Refund Policy</Link>.
      </p>
    ),
  },
  {
    id: 'events',
    title: 'Events',
    body: <p>Events may be changed or cancelled because of weather, permissions or low turnout. Paid events cancelled by us are refunded in full. Outdoor and adventure events carry inherent risks, and you take part at your own discretion.</p>,
  },
  {
    id: 'liability',
    title: 'Liability',
    body: <p>To the extent permitted by law, our liability for any claim relating to a booking is limited to the amount paid for that booking.</p>,
  },
  {
    id: 'law',
    title: 'Governing law',
    body: <p>These terms are governed by the laws of India. Courts in Coimbatore, Tamil Nadu have exclusive jurisdiction.</p>,
  },
]

export default function TermsPage() {
  useSeo({ title: 'Terms & Conditions', description: `Terms for booking and staying at ${brand.name}.` })
  return (
    <LegalLayout
      current={routes.terms}
      title="Terms & Conditions"
      updated="To be set at launch"
      intro={<p>The short version: be respectful, carry your ID, and look after the place as if it were yours. The full terms are below.</p>}
      sections={sections}
    />
  )
}
