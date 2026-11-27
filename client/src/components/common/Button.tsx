import React from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'brand' | 'accent' | 'destructive' | 'ghost' | 'outline';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
  loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'secondary',
  size = 'sm',
  icon,
  iconRight,
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) => {
  // Base Wharf pill styling
  const baseClasses = 'inline-flex items-center justify-center font-bold rounded-full transition-all duration-200 cursor-pointer select-none active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none disabled:active:scale-100';

  // Size mappings
  const sizeClasses: Record<ButtonSize, string> = {
    xs: 'h-8 px-3 text-[11px] gap-1.5',
    sm: 'h-9 px-3.5 text-xs gap-2',
    md: 'h-10 px-4.5 text-xs sm:text-sm gap-2',
    lg: 'h-11 px-6 text-sm gap-2.5'
  };

  // Variant mappings adhering strictly to Wharf boutique tokens with signature warm gold/yellow primary
  const variantClasses: Record<ButtonVariant, string> = {
    // Wharf signature warm golden yellow primary button
    primary: 'bg-[#F4C24A] hover:bg-[#E5B53D] text-[#1F1F24] font-bold shadow-sm shadow-[#F4C24A]/20',
    // Wharf frosted card pill
    secondary: 'bg-[var(--card)] hover:bg-black/5 dark:hover:bg-white/5 border border-[var(--edge)] text-[var(--ink)] shadow-2xs hover:border-[var(--muted)]/40',
    // Wharf warm gold brand accent
    brand: 'bg-[#F4C24A] hover:bg-[#E5B53D] text-[#1F1F24] font-bold shadow-md shadow-[#F4C24A]/25 hover:shadow-lg hover:shadow-[#F4C24A]/35',
    // Warm gold/amber accent pill
    accent: 'bg-[#F4C24A] hover:bg-[#E5B53D] text-[#1F1F24] font-bold shadow-xs',
    // Danger / destructive red
    destructive: 'bg-red-500 hover:bg-red-600 text-white shadow-xs',
    // Transparent ghost button
    ghost: 'bg-transparent hover:bg-black/5 dark:hover:bg-white/5 text-[var(--ink)] border-transparent',
    // Simple hairline outline
    outline: 'bg-transparent hover:bg-black/5 dark:hover:bg-white/5 border border-[var(--edge)] text-[var(--ink)]'
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : icon ? (
        <span className="shrink-0">{icon}</span>
      ) : null}

      {children && <span>{children}</span>}

      {!loading && iconRight && <span className="shrink-0">{iconRight}</span>}
    </button>
  );
};
