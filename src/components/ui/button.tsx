import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

export const buttonVariants = cva(
  'inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-xl font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-900 active:brightness-95 disabled:pointer-events-none disabled:opacity-45',
  {
    variants: {
      variant: {
        primary: 'bg-cyan-400 font-semibold text-ink-950 hover:bg-cyan-300',
        lime: 'bg-lime-400 font-semibold text-ink-950 hover:bg-lime-300',
        secondary: 'border border-white/10 text-mist-100 hover:border-white/[0.16] hover:bg-white/[0.05]',
        outline: 'border border-white/10 text-mist-200 hover:bg-white/[0.05] hover:text-mist-50',
        ghost: 'text-mist-400 hover:bg-white/[0.05] hover:text-mist-50',
        danger: 'bg-rose-500/90 text-white hover:bg-rose-500',
        amber: 'bg-amber-400 font-semibold text-ink-950 hover:bg-amber-300',
        violet: 'bg-violet-500 text-white hover:bg-violet-400',
        link: 'text-cyan-300 underline-offset-4 hover:underline',
      },
      size: {
        xs: 'h-7 rounded-lg px-2.5 text-xs',
        sm: 'h-8 rounded-lg px-3 text-[13px]',
        md: 'h-10 px-4 text-sm',
        lg: 'h-12 rounded-2xl px-6 text-[15px]',
        icon: 'h-9 w-9',
        'icon-sm': 'h-8 w-8 rounded-lg',
        'icon-xs': 'h-7 w-7 rounded-lg',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant, size, type = 'button', ...props },
  ref,
) {
  return <button ref={ref} type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
});
