import React from 'react';

export type ButtonVariant = 'primary' | 'soft' | 'secondary' | 'danger' | 'icon';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'secondary',
  size = 'md',
  isLoading = false,
  icon,
  className = '',
  disabled,
  ...props
}) => {
  const getVariantStyles = (): string => {
    switch (variant) {
      case 'primary':
        return 'bg-[#059669] hover:bg-[#047857] text-white border-transparent';
      case 'soft':
        return 'bg-[#ECFDF5] hover:bg-[#D1FAE5] text-[#059669] border-transparent';
      case 'danger':
        return 'bg-[#DC2626] hover:bg-[#B91C1C] text-white border-transparent';
      case 'icon':
        return 'w-9 h-9 p-0 inline-grid place-items-center bg-white border-[#E3E8E5] text-[#0B0F17] hover:bg-[#F5F7F6]';
      case 'secondary':
      default:
        return 'bg-white hover:bg-[#F5F7F6] text-[#0B0F17] border-[#E3E8E5]';
    }
  };

  const getSizeStyles = (): string => {
    if (variant === 'icon') return '';
    switch (size) {
      case 'sm':
        return 'h-8 px-3 text-xs';
      case 'lg':
        return 'h-11 px-5 text-base';
      case 'md':
      default:
        return 'h-9 px-3.5 text-sm';
    }
  };

  return (
    <button
      className={`inline-flex items-center justify-center gap-1.5 font-semibold rounded-[10px] border transition-colors cursor-pointer select-none disabled:opacity-50 disabled:cursor-not-allowed ${getVariantStyles()} ${getSizeStyles()} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : (
        icon && <span className="inline-flex shrink-0">{icon}</span>
      )}
      {children}
    </button>
  );
};
