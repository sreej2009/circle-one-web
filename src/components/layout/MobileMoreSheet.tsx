import { Link, useLocation } from 'react-router-dom'
import { ArrowUpRight, ChevronRight, LogOut } from 'lucide-react'
import { brand } from '@/config/brand'
import { useAuth } from '@/context/AuthContext'
import { useSignOut } from '@/hooks/useSignOut'
import { cn, formatPhone } from '@/lib/format'
import { moreSheetLinks, type SheetLink } from '@/lib/navigation'
import { Drawer } from '@/components/ui/Modal'

function SheetRow({ link, current, onNavigate }: { link: SheetLink; current: boolean; onNavigate: () => void }) {
  const Icon = link.icon
  return (
    <li>
      <Link
        to={link.to}
        onClick={onNavigate}
        aria-current={current ? 'page' : undefined}
        className={cn('flex items-center gap-3.5 rounded-2xl px-3 py-3 transition-colors active:scale-[0.99] active:bg-sand', current ? 'bg-sand' : 'hover:bg-sand/70')}
      >
        {Icon && (
          <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl transition-colors', current ? 'bg-accent text-ink' : 'bg-sand text-ink')}>
            <Icon className="size-[18px]" strokeWidth={1.9} aria-hidden />
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">{link.label}</span>
          {link.description && <span className="block truncate text-sm text-muted">{link.description}</span>}
        </span>
        <ChevronRight className="size-4 shrink-0 text-subtle" aria-hidden />
      </Link>
    </li>
  )
}

/** Secondary navigation for mobile, opened from the bottom nav's "More" tab. */
export function MobileMoreSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const signOut = useSignOut()
  const { account, explore, policies } = moreSheetLinks(!!user)

  return (
    <Drawer
      side="bottom"
      open={open}
      onClose={onClose}
      title={user ? user.name || 'Your account' : 'More'}
      description={user ? formatPhone(user.phone) : `Explore ${brand.name}`}
    >
      <nav aria-label="More" className="-mx-2 -mt-2 pb-[env(safe-area-inset-bottom)]">
        <ul className="space-y-0.5">
          {account.map((l) => (
            <SheetRow key={l.to} link={l} current={pathname === l.to} onNavigate={onClose} />
          ))}
        </ul>
        <ul className="mt-2 space-y-0.5 border-t border-line pt-2">
          {explore.map((l) => (
            <SheetRow key={l.to} link={l} current={pathname === l.to} onNavigate={onClose} />
          ))}
        </ul>

        <div className="mt-3 border-t border-line px-3 pt-4">
          <p className="text-[0.7rem] font-semibold tracking-[0.14em] text-muted uppercase">Policies</p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {policies.map((l) => (
              <li key={l.to}>
                <Link
                  to={l.to}
                  onClick={onClose}
                  aria-current={pathname === l.to ? 'page' : undefined}
                  className={cn('inline-flex min-h-10 items-center rounded-full border px-3.5 text-sm font-medium transition-colors', pathname === l.to ? 'border-ink bg-ink text-white' : 'border-line hover:border-ink/40')}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          {brand.social.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted" aria-label="Social">
              {brand.social.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-1 hover:text-ink">
                    {s.label} <ArrowUpRight className="size-3.5" aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        {user && (
          <div className="mt-3 border-t border-line pt-3">
            <button
              type="button"
              onClick={() => {
                onClose()
                void signOut()
              }}
              className="flex w-full items-center gap-3.5 rounded-2xl px-3 py-3 text-left font-semibold text-danger transition-colors hover:bg-danger-soft active:bg-danger-soft"
            >
              <span className="grid size-10 place-items-center rounded-xl bg-danger-soft">
                <LogOut className="size-[18px]" aria-hidden />
              </span>
              Log out
            </button>
          </div>
        )}
      </nav>
    </Drawer>
  )
}
