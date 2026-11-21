# Circle One — Web (Phase 1 frontend)

React 19 · Vite 8 · TypeScript · React Router 7 · Tailwind CSS 4 · Framer Motion · Lucide.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # typecheck + production build
npm run lint
```

The app runs entirely on **mock services** until `VITE_API_BASE_URL` is set (see `.env.example`).
Demo OTP: **123456**. The mock payment step lets you simulate success or failure.

## Structure

```
src/
  config/     brand.ts (name, logo, colours) · site.ts (routes, nav) · booking.ts (rules, tax, policy) · env.ts
  types/      Domain types shared by data, services and UI (mirror the expected API shapes)
  data/       Mock data only: rooms, events, property, amenities, bookings, media, reference
  services/   authService · bookingService · paymentService · eventService · propertyService
              (each = interface + mock impl + HTTP impl; selected by env.useMocks)
  context/    Auth, booking draft (sessionStorage), toasts
  components/ layout/ ui/ booking/ cards/ media/ sections/ auth/
  pages/      One lazily-loaded chunk per route
  lib/        dates, pricing, validation, images, search params, calendar (.ics)
```

## Rebranding

Edit `src/config/brand.ts` only: name, parent brand, tagline, colours (pushed to CSS variables at runtime) and
logo (`type: 'mark'` for the built-in mark + wordmark, or `type: 'image'` with `src` / `srcOnDark`).
The current logo is `type: 'image'`: `public/brand/c1-logo.png` (light surfaces) and `c1-logo-on-dark.png`
(dark surfaces), derived from the supplied `public/IMG_8278.JPG.jpeg`, plus favicon / touch icons in the same folder.

## Mobile navigation

Below `md` (768px) the site uses an app-style bottom nav (`components/layout/MobileBottomNav.tsx`):
Home · Stay · Events · **Login ⇄ My Bookings** (follows the auth session) · More (`MobileMoreSheet.tsx`).
Items, More-sheet links and the route → active-tab mapping live in `src/lib/navigation.ts`. The nav is hidden on
checkout steps (guest details, verify, payment, success). Sticky CTA bars use `.above-bottom-nav` to stack above it.

## Backend integration points

Components never call `fetch`; they call services. To go live, implement the endpoints listed at the top of each
service file on the Circle One backend, set `VITE_API_BASE_URL`, and set `VITE_USE_MOCKS=false`.

| Concern | File | Notes |
|---|---|---|
| Availability / rates (**eZee**) | `services/propertyService.ts` | Frontend → Circle One backend → eZee. eZee credentials stay server-side. |
| Bookings | `services/bookingService.ts` | Backend quote is authoritative; booking created as `pending`, confirmed after payment. |
| Payments | `services/paymentService.ts` | `createOrder` (server, secret key) → `checkout` (gateway hosted checkout/SDK) → `verify` (server signature check + webhook). Card data never touches our UI. |
| OTP login | `services/authService.ts` | Backend owns the SMS/WhatsApp provider; session via httpOnly cookie. |
| Events / RSVP | `services/eventService.ts` | |
| Contact form | `pages/info/ContactPage.tsx` | Currently a mock delay; replace with `POST /contact`. |

## Before launch

- Replace stock photography in `src/data/media.ts` with the property shoot.
- Confirm placeholders: address, phone/WhatsApp, rating, social links (`config/brand.ts`, `data/property.ts`).
- Legal pages are sample drafts; have counsel review them.
- Confirm the GST rate in `config/booking.ts`.
- Configure SPA fallback on the host (all routes → `index.html`); consider pre-rendering public pages for SEO.
