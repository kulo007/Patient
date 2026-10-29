import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Card } from './Card';
import { Button } from './Button';

export interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = "Couldn't load hospital data",
  message = 'The data source could not be reached. Please check the backend connection.',
  onRetry,
  className = '',
}) => (
  <Card className={`text-center py-10 px-4 text-[#5B6670] ${className}`}>
    <div className="inline-flex items-center justify-center text-[#DC2626] mb-2">
      <AlertTriangle size={32} />
    </div>
    <b className="block text-[#0B0F17] text-base mb-1">{title}</b>
    <p className="text-sm text-[#5B6670] max-w-md mx-auto m-0 mb-4">{message}</p>
    {onRetry && (
      <Button variant="primary" onClick={onRetry}>
        Try again
      </Button>
    )}
  </Card>
);
