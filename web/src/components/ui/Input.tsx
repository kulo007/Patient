import React from 'react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  icon,
  id,
  className = '',
  ...props
}) => {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className="my-3">
      {label && (
        <label htmlFor={inputId} className="block font-semibold mb-1 text-[13px] text-[#0B0F17]">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {icon && (
          <span className="absolute left-3 text-[#5B6670] pointer-events-none flex items-center">
            {icon}
          </span>
        )}
        <input
          id={inputId}
          className={`h-9 border rounded-[10px] bg-white text-[#0B0F17] text-sm w-full outline-none transition-colors ${
            icon ? 'pl-9 pr-3' : 'px-3'
          } ${error ? 'border-[#DC2626] focus:border-[#DC2626]' : 'border-[#E3E8E5] focus:border-[#059669]'} ${className}`}
          {...props}
        />
      </div>
      {error && <div className="text-[#DC2626] text-xs mt-1">{error}</div>}
    </div>
  );
};
