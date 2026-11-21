/**
 * Booking rules used by the UI. In production, the backend is authoritative
 * for pricing, taxes and availability; these values drive indicative quotes,
 * validation and policy copy only.
 */
export const bookingConfig = {
  currency: 'INR' as const,
  locale: 'en-IN',
  /** Max guests in a single online booking. Larger groups → contact form. */
  maxGuests: 8,
  minNights: 1,
  maxNights: 30,
  /** How far ahead the calendar allows booking. */
  bookingWindowDays: 365,
  minGuestAge: 18,
  checkInTime: '1:00 PM',
  checkOutTime: '11:00 AM',
  /**
   * GST on accommodation ≤ ₹7,500/night. Confirm the applicable rate with
   * your accountant; the backend quote will be the source of truth.
   */
  taxRate: 0.05,
  taxLabel: 'GST',
  otp: {
    length: 6,
    resendAfterSeconds: 30,
  },
  /** Structured cancellation policy, rendered on room, payment and policy pages. */
  cancellation: {
    summary: 'Free cancellation up to 72 hours before check-in.',
    tiers: [
      { window: 'More than 72 hours before check-in', refund: 'Full refund' },
      { window: '24 to 72 hours before check-in', refund: '50% refund' },
      { window: 'Less than 24 hours before check-in, or no-show', refund: 'No refund' },
    ],
    refundTimeline: 'Refunds are returned to the original payment method within 5–7 business days.',
  },
} as const

export type BookingConfig = typeof bookingConfig
