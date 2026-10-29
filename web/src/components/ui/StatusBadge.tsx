import React from 'react';

export type BadgeTone = 'green' | 'amber' | 'red' | 'neutral';
export type BadgeVariant = 'success' | 'warning' | 'danger' | 'neutral';

export interface StatusBadgeProps {
  children?: React.ReactNode;
  label?: React.ReactNode;
  tone?: BadgeTone;
  variant?: BadgeVariant;
  icon?: React.ReactNode;
  className?: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  children,
  label,
  tone,
  variant,
  icon,
  className = '',
}) => {
  const resolvedTone: BadgeTone =
    tone ??
    (variant === 'success'
      ? 'green'
      : variant === 'warning'
      ? 'amber'
      : variant === 'danger'
      ? 'red'
      : 'neutral');

  const getToneStyles = (): string => {
    switch (resolvedTone) {
      case 'green':
        return 'bg-[#ECFDF5] text-[#059669]';
      case 'amber':
        return 'bg-[#FEF3C7] text-[#B45309]';
      case 'red':
        return 'bg-[#FEE2E2] text-[#DC2626]';
      case 'neutral':
      default:
        return 'bg-[#F5F7F6] text-[#5B6670]';
    }
  };

  return (
    <span
      className={`inline-flex items-center gap-1 py-0.5 px-2.5 rounded-full text-xs font-semibold leading-normal ${getToneStyles()} ${className}`}
    >
      {icon && <span className="inline-flex shrink-0">{icon}</span>}
      {children ?? label}
    </span>
  );
};

