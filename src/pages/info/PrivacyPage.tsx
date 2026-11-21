import { brand } from '@/config/brand'
import { routes } from '@/config/site'
import { useSeo } from '@/hooks/useSeo'
import { LegalLayout, type LegalSection } from './LegalLayout'

const sections: LegalSection[] = [
  {
    id: 'collect',
    title: 'Information we collect',
    body: (
      <>
        <p>We collect only what we need to run your stay and keep guests safe:</p>
        <ul>
          <li><strong>Identity and contact details:</strong> name, mobile number, email, date of birth, gender and nationality.</li>
          <li><strong>Check-in records:</strong> government ID details as required by law. Foreign nationals’ passport and visa details are used for Form C registration.</li>
          <li><strong>Booking and payment information:</strong> dates, room, amount, payment status and the transaction reference returned by our payment partner. We do not see or store full card numbers.</li>
          <li><strong>Usage data:</strong> basic device, browser and page-visit information to keep the website secure and working well.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'use',
    title: 'How we use it',
    body: (
      <ul>
        <li>To create, confirm and manage your bookings and event registrations.</li>
        <li>To verify your mobile number with a one-time password (OTP).</li>
        <li>To send booking confirmations and service messages by SMS, WhatsApp or email.</li>
        <li>To meet legal obligations, including guest registers and police and FRRO reporting.</li>
        <li>With your consent only: to send news about events and offers. You can opt out at any time.</li>
      </ul>
    ),
  },
  {
    id: 'share',
    title: 'Who we share it with',
    body: (
      <>
        <p>We never sell your personal data. We share it only with:</p>
        <ul>
          <li>Service providers who help us operate: property management and booking software, payment gateways, and SMS, WhatsApp and email providers. Each is bound by a contract to protect it.</li>
          <li>Government authorities where the law requires it.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'retention',
    title: 'How long we keep it',
    body: <p>We keep booking records for as long as tax, accounting and hospitality regulations require, then delete or anonymise them. Marketing preferences are kept until you withdraw consent.</p>,
  },
  {
    id: 'rights',
    title: 'Your rights',
    body: (
      <>
        <p>Under India’s Digital Personal Data Protection Act, 2023, you may ask to access, correct or erase your personal data, withdraw consent, and nominate someone to act for you. You can also raise a grievance with us.</p>
        <p>To make a request, email {brand.supportEmail} from the address on your booking, or write to us from your registered mobile number.</p>
      </>
    ),
  },
  {
    id: 'security',
    title: 'Security',
    body: <p>All data is transmitted over encrypted connections. Access to guest records is restricted to staff who need it, and payments are processed by PCI-DSS compliant partners.</p>,
  },
  {
    id: 'cookies',
    title: 'Cookies',
    body: <p>We use essential cookies to keep you signed in and to remember your booking in progress. If we add analytics cookies later, we will ask for your consent first.</p>,
  },
  {
    id: 'grievance',
    title: 'Grievance officer',
    body: <p>Grievance Officer, {brand.legalEntity}. Email: {brand.supportEmail}. We aim to acknowledge requests within 48 hours and resolve them within 30 days.</p>,
  },
]

export default function PrivacyPage() {
  useSeo({ title: 'Privacy Policy', description: `How ${brand.name} collects, uses and protects your personal data.` })
  return (
    <LegalLayout
      current={routes.privacy}
      title="Privacy Policy"
      updated="To be set at launch"
      intro={
        <p>
          This policy explains how {brand.parentBrand} (“{brand.name}”, “we”) handles personal data when you visit {brand.domain}, book a stay or attend an event. We collect as little as we can and protect what we hold.
        </p>
      }
      sections={sections}
    />
  )
}
