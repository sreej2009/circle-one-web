import { lazy } from 'react'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion'
import { AuthProvider } from '@/context/AuthContext'
import { BookingProvider } from '@/context/BookingContext'
import { ToastProvider } from '@/context/ToastContext'
import ErrorPage from '@/pages/ErrorPage'
import { SiteLayout } from '@/components/layout/SiteLayout'

// Route-level code splitting: each page ships as its own chunk.
const HomePage = lazy(() => import('@/pages/home/HomePage'))
const LocationsPage = lazy(() => import('@/pages/stay/LocationsPage'))
const PropertyPage = lazy(() => import('@/pages/stay/PropertyPage'))
const RoomsPage = lazy(() => import('@/pages/stay/RoomsPage'))
const RoomDetailsPage = lazy(() => import('@/pages/stay/RoomDetailsPage'))
const EventsPage = lazy(() => import('@/pages/events/EventsPage'))
const EventDetailsPage = lazy(() => import('@/pages/events/EventDetailsPage'))
const BookingLayout = lazy(() => import('@/pages/booking/BookingLayout'))
const BookingSearchPage = lazy(() => import('@/pages/booking/BookingSearchPage'))
const GuestDetailsPage = lazy(() => import('@/pages/booking/GuestDetailsPage'))
const VerifyPage = lazy(() => import('@/pages/booking/VerifyPage'))
const PaymentPage = lazy(() => import('@/pages/booking/PaymentPage'))
const SuccessPage = lazy(() => import('@/pages/booking/SuccessPage'))
const LoginPage = lazy(() => import('@/pages/auth/LoginPage'))
const AccountLayout = lazy(() => import('@/pages/account/AccountLayout'))
const AccountOverviewPage = lazy(() => import('@/pages/account/AccountOverviewPage'))
const AccountBookingsPage = lazy(() => import('@/pages/account/AccountBookingsPage'))
const AccountBookingDetailPage = lazy(() => import('@/pages/account/AccountBookingDetailPage'))
const AccountEventsPage = lazy(() => import('@/pages/account/AccountEventsPage'))
const AboutPage = lazy(() => import('@/pages/info/AboutPage'))
const ContactPage = lazy(() => import('@/pages/info/ContactPage'))
const PrivacyPage = lazy(() => import('@/pages/info/PrivacyPage'))
const TermsPage = lazy(() => import('@/pages/info/TermsPage'))
const CancellationPage = lazy(() => import('@/pages/info/CancellationPage'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))

const router = createBrowserRouter([
  {
    element: <SiteLayout />,
    errorElement: <ErrorPage />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/stay', element: <LocationsPage /> },
      { path: '/stay/:propertySlug', element: <PropertyPage /> },
      { path: '/stay/:propertySlug/rooms', element: <RoomsPage /> },
      { path: '/stay/:propertySlug/rooms/:roomId', element: <RoomDetailsPage /> },
      { path: '/events', element: <EventsPage /> },
      { path: '/events/:eventId', element: <EventDetailsPage /> },
      { path: '/login', element: <LoginPage /> },
      {
        path: '/account',
        element: <AccountLayout />,
        children: [
          { index: true, element: <AccountOverviewPage /> },
          { path: 'bookings', element: <AccountBookingsPage /> },
          { path: 'bookings/:bookingId', element: <AccountBookingDetailPage /> },
          { path: 'events', element: <AccountEventsPage /> },
        ],
      },
      { path: '/about', element: <AboutPage /> },
      { path: '/contact', element: <ContactPage /> },
      { path: '/privacy-policy', element: <PrivacyPage /> },
      { path: '/terms', element: <TermsPage /> },
      { path: '/cancellation-policy', element: <CancellationPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    // Focused checkout shell: no marketing footer, minimal distractions.
    element: <SiteLayout footer={false} />,
    errorElement: <ErrorPage />,
    children: [
      {
        path: '/booking',
        element: <BookingLayout />,
        children: [
          { index: true, element: <Navigate to="search" replace /> },
          { path: 'search', element: <BookingSearchPage /> },
          { path: 'guest-details', element: <GuestDetailsPage /> },
          { path: 'verify', element: <VerifyPage /> },
          { path: 'payment', element: <PaymentPage /> },
          { path: 'success', element: <SuccessPage /> },
        ],
      },
    ],
  },
], {
  // Honour Vite's base path (e.g. GitHub Pages sub-path); "/" in normal deployments.
  basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/',
})

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation} strict>
        <ToastProvider>
          <AuthProvider>
            <BookingProvider>
              <RouterProvider router={router} />
            </BookingProvider>
          </AuthProvider>
        </ToastProvider>
      </LazyMotion>
    </MotionConfig>
  )
}
