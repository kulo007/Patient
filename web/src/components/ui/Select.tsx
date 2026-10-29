import React from 'react';

export interface SelectOption {
  label: string;
  value: string | number;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options?: SelectOption[];
}

export const Select: React.FC<SelectProps> = ({
  label,
  error,
  options,
  id,
  children,
  className = '',
  ...props
}) => {
  const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className="my-3">
      {label && (
        <label htmlFor={selectId} className="block font-semibold mb-1 text-[13px] text-[#0B0F17]">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`h-9 border rounded-[10px] bg-white text-[#0B0F17] text-sm px-3 w-full outline-none transition-colors cursor-pointer ${
          error ? 'border-[#DC2626] focus:border-[#DC2626]' : 'border-[#E3E8E5] focus:border-[#059669]'
        } ${className}`}
        {...props}
      >
        {options
          ? options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))
          : children}
      </select>
      {error && <div className="text-[#DC2626] text-xs mt-1">{error}</div>}
    </div>
  );
};
