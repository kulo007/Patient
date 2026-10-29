'use client';

import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { Button } from './Button';

export interface DialogProps {
  isOpen?: boolean;
  open?: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  maxWidth?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
}

export const Dialog: React.FC<DialogProps> = ({
  isOpen,
  open,
  onClose,
  title,
  children,
  maxWidth,
  size = 'md',
}) => {
  const visible = open ?? isOpen ?? false;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && visible) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [visible, onClose]);

  if (!visible) return null;

  const sizeClassMap = {
    sm: 'max-w-[440px]',
    md: 'max-w-[560px]',
    lg: 'max-w-[780px]',
    xl: 'max-w-[980px]',
    full: 'max-w-[96vw] md:max-w-[90vw] h-[90vh]',
  };

  const dialogWidthClass = maxWidth || sizeClassMap[size] || sizeClassMap.md;

  return (
    <div
      className="fixed inset-0 bg-[#0B0F17]/45 flex items-center justify-center z-50 p-3 sm:p-5 transition-opacity animate-in fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div className={`w-full ${dialogWidthClass} bg-white rounded-[16px] p-5 sm:p-6 shadow-2xl relative animate-in zoom-in-95 duration-150 overflow-y-auto max-h-[92vh] no-scrollbar`}>
        {title && (
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E3E8E5]">
            <h2 className="text-lg font-bold text-[#0B0F17] m-0">{title}</h2>
            <Button
              variant="icon"
              size="sm"
              onClick={onClose}
              aria-label="Close dialog"
              className="w-8 h-8 rounded-full"
              icon={<X size={16} />}
            />
          </div>
        )}
        <div>{children}</div>
      </div>
    </div>
  );
};

