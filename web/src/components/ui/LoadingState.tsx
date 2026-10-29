import React from 'react';
import { Card } from './Card';

export interface LoadingStateProps {
  lines?: number;
  className?: string;
  variant?: 'card' | 'skeleton' | 'spinner';
  message?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  lines = 6,
  className = '',
  variant = 'card',
  message,
}) => {
  if (variant === 'spinner' || message) {
    return (
      <div className={`flex flex-col items-center justify-center p-8 gap-3 ${className}`}>
        <div className="w-8 h-8 border-3 border-[#059669] border-t-transparent rounded-full animate-spin" />
        {message && <p className="text-xs text-[#5B6670] font-medium m-0">{message}</p>}
      </div>
    );
  }

  const skeletonItems = (
    <div className={`space-y-2.5 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="skeleton h-4 rounded-lg bg-gradient-to-r from-[#E3E8E5] via-[#F5F7F6] to-[#E3E8E5] animate-pulse"
          style={{ width: i === 0 ? '40%' : i === lines - 1 ? '60%' : '100%' }}
        />
      ))}
    </div>
  );

  if (variant === 'skeleton') {
    return skeletonItems;
  }

  return <Card className={className}>{skeletonItems}</Card>;
};
