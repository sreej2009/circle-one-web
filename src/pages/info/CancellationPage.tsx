import { brand } from '@/config/brand'
import { bookingConfig } from '@/config/booking'
import { routes } from '@/config/site'
import { useSeo } from '@/hooks/useSeo'
import { LegalLayout, type LegalSection } from './LegalLayout'

const { cancellation } = bookingConfig

const sections: LegalSection[] = [
  {
    id: 'stays',
    title: 'Cancelling a stay',
    body: (
      <>
        <p>Refunds depend on how far ahead of check-in ({bookingConfig.checkInTime}, property local time) you cancel:</p>
        <div className="not-prose my-5 overflow-hidden rounded-2xl border border-line">
          <table className="w-full text-left text-sm">
            <thead className="bg-sand">
              <tr>
                <th scope="col" className="p-4 font-semibold">When you cancel</th>
                <th scope="col" className="p-4 font-semibold">Refund</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {cancellation.tiers.map((t) => (
                <tr key={t.window}>
                  <td className="p-4 text-muted">{t.window}</td>
                  <td className="p-4 font-semibold">{t.refund}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>
    ),
  },
  {
    id: 'how',
    title: 'How to cancel',
    body: (
      <ul>
        <li>Log in, go to <strong>My account → Bookings</strong>, open the booking and choose <strong>Cancel booking</strong>.</li>
        <li>Or WhatsApp the front desk on {brand.supportPhone} with your booking ID.</li>
      </ul>
    ),
  },
  {
    id: 'refunds',
    title: 'Refund timelines',
    body: <p>{cancellation.refundTimeline} Payment gateway charges, if any, may not be refundable. You will get a confirmation once the refund is issued.</p>,
  },
  {
    id: 'changes',
    title: 'Date changes',
    body: <p>You can change dates free of charge up to 72 hours before check-in, subject to availability and any difference in rate. Changes within 72 hours are treated as a cancellation and a new booking.</p>,
  },
  {
    id: 'early',
    title: 'Early departure & no-shows',
    body: <p>Nights not used after check-in are non-refundable. If you don’t arrive by noon the day after check-in and haven’t told us, we treat the booking as a no-show and may release the bed.</p>,
  },
  {
    id: 'us',
    title: 'If we cancel',
    body: <p>If we have to cancel your booking (for example, for maintenance or reasons beyond our control), you will receive a full refund. Where possible we will also help you find somewhere else to stay.</p>,
  },
  {
    id: 'events',
    title: 'Event registrations',
    body: <p>Free events can be cancelled any time from your account. Paid events are refundable up to 24 hours before the start time.</p>,
  },
]

export default function CancellationPage() {
  useSeo({ title: 'Cancellation & Refund Policy', description: `${cancellation.summary} Full cancellation and refund terms for ${brand.name}.` })
  return (
    <LegalLayout
      current={routes.cancellation}
      title="Cancellation & Refund Policy"
      updated="To be set at launch"
      intro={
        <p>
          <strong>{cancellation.summary}</strong> Plans change, and we want cancelling to be simple and fair to everyone.
        </p>
      }
      sections={sections}
    />
  )
}
