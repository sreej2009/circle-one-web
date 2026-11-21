import { useState, type FormEvent } from 'react'
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { brand } from '@/config/brand'
import { site } from '@/config/site'
import { useAsync } from '@/hooks/useAsync'
import { useSeo } from '@/hooks/useSeo'
import { hasErrors, isEmail, isIndianMobile, type Errors } from '@/lib/validation'
import { propertyService } from '@/services/propertyService'
import { Button } from '@/components/ui/Button'
import { Input, Select, Textarea } from '@/components/ui/Input'
import { LocationSection, PageHeader } from '@/components/sections/Sections'

interface ContactForm {
  name: string
  email: string
  phone: string
  topic: string
  message: string
}

const topics = ['Booking question', 'Group booking (8+ guests)', 'Events & collaborations', 'Partnerships', 'Feedback', 'Something else']

export default function ContactPage() {
  useSeo({ title: 'Contact', description: `Get in touch with ${brand.name}. WhatsApp, call or email the front desk, or send us a message.` })
  const { data: property } = useAsync(() => propertyService.getProperty(site.primaryPropertySlug), [])
  const [form, setForm] = useState<ContactForm>({ name: '', email: '', phone: '', topic: '', message: '' })
  const [errors, setErrors] = useState<Errors<ContactForm>>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle')

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const errs: Errors<ContactForm> = {}
    if (form.name.trim().length < 2) errs.name = 'Tell us your name'
    if (!isEmail(form.email)) errs.email = 'Enter a valid email'
    if (form.phone && !isIndianMobile(form.phone)) errs.phone = 'Enter a valid 10-digit number'
    if (!form.topic) errs.topic = 'Choose a topic'
    if (form.message.trim().length < 10) errs.message = 'A little more detail helps us reply faster'
    setErrors(errs)
    if (hasErrors(errs)) return
    setStatus('sending')
    // MOCK: replace with POST /contact on the backend (which forwards to email/CRM).
    await new Promise((r) => setTimeout(r, 900))
    setStatus('sent')
  }

  const channels = [
    { icon: MessageCircle, label: 'WhatsApp', value: brand.supportPhone, href: `https://wa.me/${brand.whatsapp}`, note: 'Fastest. Usually replies within minutes' },
    { icon: Phone, label: 'Call the front desk', value: brand.supportPhone, href: `tel:${brand.supportPhone.replace(/\s/g, '')}`, note: 'Staffed 24×7' },
    { icon: Mail, label: 'Email', value: brand.supportEmail, href: `mailto:${brand.supportEmail}`, note: 'Replies within one working day' },
  ]

  return (
    <>
      <PageHeader eyebrow="Contact" title="We’re around. Say hi." description="Questions about a booking, a group trip or an event idea? Message us here or reach the front desk directly." />

      <section className="container-page grid grid-cols-[minmax(0,1fr)] gap-12 py-14 sm:py-20 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
        <div className="space-y-4">
          {channels.map(({ icon: Icon, label, value, href, note }) => (
            <a key={label} href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="group flex items-start gap-4 rounded-2xl border border-line bg-white p-5 transition-colors hover:border-ink/30">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-sand transition-colors group-hover:bg-accent">
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block text-sm text-muted">{label}</span>
                <span className="block truncate text-lg font-semibold">{value}</span>
                <span className="block text-sm text-muted">{note}</span>
              </span>
            </a>
          ))}
          <div className="flex items-start gap-4 rounded-2xl bg-sand p-5">
            <MapPin className="mt-0.5 size-5 shrink-0" aria-hidden />
            <div>
              <p className="font-semibold">{brand.propertyName}</p>
              <p className="text-sm text-muted">{property ? `${property.address.line1}, ${property.address.area}, ${property.address.city} ${property.address.pincode}` : brand.addressLine}</p>
              <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-muted">
                <Clock className="size-4" aria-hidden /> Front desk open 24 hours
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-line bg-white p-5 sm:p-8">
          {status === 'sent' ? (
            <div className="flex flex-col items-center py-12 text-center" role="status">
              <CheckCircle2 className="size-12 text-success" aria-hidden />
              <h2 className="mt-4 text-2xl font-semibold">Message sent</h2>
              <p className="mt-2 max-w-sm text-muted">Thanks, {form.name.split(' ')[0]}. We’ll get back to you at {form.email} within one working day.</p>
              <Button
                variant="outline"
                className="mt-6"
                onClick={() => {
                  setForm({ name: '', email: '', phone: '', topic: '', message: '' })
                  setStatus('idle')
                }}
              >
                Send another
              </Button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="grid gap-5 sm:grid-cols-2">
              <h2 className="text-2xl font-semibold sm:col-span-2">Send us a message</h2>
              <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} autoComplete="name" />
              <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} autoComplete="email" />
              <Input label="Phone" optional type="tel" prefix="+91" inputMode="numeric" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} error={errors.phone} autoComplete="tel-national" />
              <Select label="Topic" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} options={topics.map((t) => ({ value: t, label: t }))} placeholder="Choose one" error={errors.topic} />
              <Textarea label="Message" className="sm:col-span-2" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} error={errors.message} placeholder="Dates, number of guests, anything we should know…" />
              <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-muted">We’ll only use your details to reply to this message.</p>
                <Button type="submit" size="lg" loading={status === 'sending'}>
                  Send message
                </Button>
              </div>
            </form>
          )}
        </div>
      </section>

      {property && (
        <section className="container-page pb-20 sm:pb-28" aria-labelledby="find-us">
          <h2 id="find-us" className="mb-8 text-3xl font-semibold sm:text-4xl">
            Finding us
          </h2>
          <LocationSection property={property} />
        </section>
      )}
    </>
  )
}
