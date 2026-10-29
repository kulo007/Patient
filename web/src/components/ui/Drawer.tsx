'use client';

import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { Button } from './Button';

export interface DrawerProps {
  isOpen?: boolean;
  open?: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  width?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
}

export const Drawer: React.FC<DrawerProps> = ({
  isOpen,
  open,
  onClose,
  title,
  children,
  width,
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
    md: 'max-w-[620px]',
    lg: 'max-w-[840px]',
    xl: 'max-w-[1100px]',
    full: 'max-w-full',
  };

  const drawerWidthClass = width || sizeClassMap[size] || sizeClassMap.md;

  return (
    <div
      className="fixed inset-0 bg-[#0B0F17]/45 flex justify-end z-50 transition-opacity animate-in fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div className={`w-full ${drawerWidthClass} h-full bg-white p-5 sm:p-6 overflow-y-auto shadow-2xl relative animate-in slide-in-from-right duration-200 no-scrollbar`}>
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#E3E8E5]">
          <h2 className="text-lg font-bold text-[#0B0F17] m-0">{title}</h2>
          <Button
            variant="icon"
            size="sm"
            onClick={onClose}
            aria-label="Close drawer"
            className="w-8 h-8 rounded-full"
            icon={<X size={18} />}
          />
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
};

