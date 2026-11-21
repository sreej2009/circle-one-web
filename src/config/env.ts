/**
 * Runtime environment. All backend URLs come from Vite env variables —
 * never hardcode production endpoints in components or services.
 *
 * NOTE: Only public values belong here. API keys / secrets for eZee, payment
 * gateways, SMS or email providers must live on the Circle One backend.
 */
const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')

export const env = {
  apiBaseUrl,
  /** Mock services are used when no API URL is configured, or when forced. */
  useMocks: !apiBaseUrl || import.meta.env.VITE_USE_MOCKS === 'true',
  siteUrl: (import.meta.env.VITE_SITE_URL ?? 'https://circleone.in').replace(/\/$/, ''),
  isDev: import.meta.env.DEV,
} as const
