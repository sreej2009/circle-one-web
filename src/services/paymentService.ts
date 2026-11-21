/**
 * Payment service.
 *
 * ── PAYMENT GATEWAY INTEGRATION POINT (Razorpay / Cashfree / PayU) ─────
 * 1. createOrder   → POST /payments/orders { bookingId }
 *                    Backend creates the gateway order using its SECRET key
 *                    and returns { orderId, amount, currency, gatewayKey (public) }.
 * 2. checkout      → Frontend opens the gateway's hosted checkout / SDK
 *                    (e.g. Razorpay Checkout.js) with the order id, prefilled
 *                    with the chosen method. Card numbers are entered ONLY in
 *                    the gateway's PCI-compliant window, never in our UI.
 * 3. verify        → POST /payments/verify { orderId, paymentId, signature }
 *                    Backend verifies the signature, confirms the booking in
 *                    eZee and returns the confirmed Booking. A gateway webhook
 *                    is the source of truth if the browser closes mid-flow.
 * ───────────────────────────────────────────────────────────────────────
 */
import { env } from '@/config/env'
import type { Booking, PaymentMethod } from '@/types'
import { _mockConfirmBooking } from './bookingService'
import { api, ApiError } from './http'
import { latency, randomId } from './mock/store'

export interface PaymentOrder {
  orderId: string
  bookingId: string
  amount: number
  currency: 'INR'
  gateway: 'mock' | 'razorpay' | 'cashfree' | 'payu'
  /** Public key for the gateway SDK; never a secret. */
  gatewayKey?: string
}

export interface CheckoutPrefill {
  method: PaymentMethod
  upiId?: string
  bank?: string
  name: string
  email: string
  phone: string
}

export interface CheckoutResult {
  orderId: string
  paymentId: string
  signature: string
}

export type MockOutcome = 'success' | 'failure'

export interface PaymentService {
  createOrder(bookingId: string, amount: number): Promise<PaymentOrder>
  /** Opens the gateway checkout. Mock mode resolves according to `mockOutcome`. */
  checkout(order: PaymentOrder, prefill: CheckoutPrefill, mockOutcome?: MockOutcome): Promise<CheckoutResult>
  verify(result: CheckoutResult, method: PaymentMethod): Promise<Booking>
}

const orders = new Map<string, PaymentOrder>()

const mockPaymentService: PaymentService = {
  async createOrder(bookingId, amount) {
    await latency(300)
    const order: PaymentOrder = { orderId: randomId('order'), bookingId, amount, currency: 'INR', gateway: 'mock' }
    orders.set(order.orderId, order)
    return order
  },
  async checkout(order, _prefill, mockOutcome = 'success') {
    await latency(1400)
    if (mockOutcome === 'failure') throw new ApiError('Payment was declined by the bank. No money was deducted.', 402, 'payment_failed')
    return { orderId: order.orderId, paymentId: randomId('pay_mock'), signature: 'mock_signature' }
  },
  async verify(result, method) {
    await latency(500)
    const order = orders.get(result.orderId)
    if (!order) throw new ApiError('Payment session expired. Please try again.', 410, 'order_expired')
    return _mockConfirmBooking(order.bookingId, { method, paymentId: result.paymentId, paidAt: new Date().toISOString() })
  },
}

const httpPaymentService: PaymentService = {
  createOrder: (bookingId) => api<PaymentOrder>('/payments/orders', { method: 'POST', body: { bookingId } }),
  async checkout() {
    // TODO(payment): load the chosen gateway SDK and open hosted checkout here.
    throw new ApiError('Payment gateway is not connected yet.', 501, 'gateway_not_configured')
  },
  verify: (result, method) => api<Booking>('/payments/verify', { method: 'POST', body: { ...result, method } }),
}

export const paymentService: PaymentService = env.useMocks ? mockPaymentService : httpPaymentService
export const isMockPayments = env.useMocks
