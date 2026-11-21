import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/format'

export type ButtonVariant = 'primary' | 'dark' | 'outline' | 'ghost' | 'light' | 'link'
export type ButtonSize = 'sm' | 'md' | 'lg'

const base =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-[background-color,color,border-color,transform,box-shadow] duration-200 select-none disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]'

const variants: Record<ButtonVariant, string> = {
  // Ink text on orange keeps WCAG AA contrast while staying on-brand.
  primary: 'bg-accent text-ink hover:bg-accent-strong hover:text-white shadow-[inset_0_-2px_0_rgb(0_0_0/0.08)]',
  dark: 'bg-ink text-white hover:bg-ink/85',
  outline: 'border border-ink/15 bg-white text-ink hover:border-ink/40 hover:bg-sand',
  ghost: 'text-ink hover:bg-ink/5',
  light: 'bg-white text-ink hover:bg-white/90',
  link: 'rounded-md px-0! py-0! h-auto! text-ink underline decoration-ink/25 underline-offset-4 hover:decoration-accent',
}

const sizes: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-5 text-[0.95rem]',
  lg: 'h-13 px-7 text-base',
}

interface CommonProps {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  iconLeft?: ReactNode
  iconRight?: ReactNode
  fullWidth?: boolean
  className?: string
  children?: ReactNode
}

export type ButtonProps = CommonProps & ButtonHTMLAttributes<HTMLButtonElement>

const buttonClasses = ({ variant = 'primary', size = 'md', fullWidth, className }: Pick<CommonProps, 'variant' | 'size' | 'fullWidth' | 'className'>) =>
  cn(base, variants[variant], sizes[size], fullWidth && 'w-full', className)

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant, size, loading, iconLeft, iconRight, fullWidth, className, children, disabled, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClasses({ variant, size, fullWidth, className })}
      {...rest}
    >
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : iconLeft}
      {children}
      {!loading && iconRight}
    </button>
  )
})

export type ButtonLinkProps = CommonProps & Omit<LinkProps, 'className' | 'children'>

export function ButtonLink({ variant, size, iconLeft, iconRight, fullWidth, className, children, ...rest }: ButtonLinkProps) {
  return (
    <Link className={buttonClasses({ variant, size, fullWidth, className })} {...rest}>
      {iconLeft}
      {children}
      {iconRight}
    </Link>
  )
}
