import type { HTMLAttributes, ReactNode } from 'react';

interface Props extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  flat?: boolean;
}

export function Card({ children, flat, className = '', ...rest }: Props) {
  return (
    <div className={`${flat ? 'nb-card-flat' : 'nb-card'} p-4 ${className}`} {...rest}>
      {children}
    </div>
  );
}
