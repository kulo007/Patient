import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({ className = '', children, ...props }) => (
  <div className={`bg-white border border-[#E3E8E5] rounded-[14px] p-4 ${className}`} {...props}>
    {children}
  </div>
);

export interface KPICardProps {
  title: string;
  value: string | number;
  subtext?: string;
  icon?: React.ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  className?: string;
}

export const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  subtext,
  icon,
  trend = 'neutral',
  className = '',
}) => {
  const getTrendColor = () => {
    if (trend === 'up') return 'text-[#059669]';
    if (trend === 'down') return 'text-[#DC2626]';
    return 'text-[#5B6670]';
  };

  return (
    <Card className={`flex flex-col justify-between ${className}`}>
      <div className="flex items-center justify-between text-[#5B6670]">
        <small className="font-medium text-[13px]">{title}</small>
        {icon && <span className="text-[#5B6670]">{icon}</span>}
      </div>
      <b className="block text-[26px] my-1 tracking-[-0.02em] text-[#0B0F17] leading-tight">
        {value}
      </b>
      {subtext && (
        <span className={`text-xs font-semibold inline-flex items-center gap-1 ${getTrendColor()}`}>
          {subtext}
        </span>
      )}
    </Card>
  );
};
