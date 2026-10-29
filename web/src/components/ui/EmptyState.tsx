import React from 'react';
import { Card } from './Card';
import { Button } from './Button';

export interface EmptyStateProps {
  title: string;
  message?: string;
  icon?: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  message,
  icon,
  actionLabel,
  onAction,
  className = '',
}) => (
  <Card className={`text-center py-10 px-4 text-[#5B6670] ${className}`}>
    {icon && (
      <div className="inline-flex items-center justify-center text-[#5B6670] mb-2">
        {icon}
      </div>
    )}
    <b className="block text-[#0B0F17] text-base mb-1">{title}</b>
    {message && <p className="text-sm text-[#5B6670] max-w-md mx-auto m-0 mb-4">{message}</p>}
    {actionLabel && onAction && (
      <Button variant="secondary" onClick={onAction}>
        {actionLabel}
      </Button>
    )}
  </Card>
);
