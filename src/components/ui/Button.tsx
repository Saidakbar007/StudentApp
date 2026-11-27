import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'default' | 'yellow' | 'green' | 'red';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  children: ReactNode;
}

const variantClass: Record<Variant, string> = {
  default: '',
  yellow: 'nb-btn-yellow',
  green: 'nb-btn-green',
  red: 'nb-btn-red',
};

export function Button({ variant = 'default', className = '', children, ...rest }: Props) {
  return (
    <button className={`nb-btn ${variantClass[variant]} text-sm ${className}`} {...rest}>
      {children}
    </button>
  );
}
