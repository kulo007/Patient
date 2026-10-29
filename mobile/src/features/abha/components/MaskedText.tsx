import React from 'react';
import { Text, TextStyle } from 'react-native';

export interface MaskedTextProps {
  value: string;
  type?: 'MOBILE' | 'AADHAAR' | 'ABHA';
  style?: TextStyle;
}

export const MaskedText: React.FC<MaskedTextProps> = ({
  value,
  type = 'MOBILE',
  style,
}) => {
  const getMasked = (): string => {
    const clean = value.replace(/[-\s]/g, '');
    if (type === 'MOBILE') {
      if (clean.length < 4) return value;
      return 'XXXXXX' + clean.slice(-4);
    }
    if (type === 'AADHAAR') {
      if (clean.length < 4) return value;
      return 'XXXX-XXXX-' + clean.slice(-4);
    }
    if (type === 'ABHA') {
      if (clean.length < 4) return value;
      return 'XX-XXXX-XXXX-' + clean.slice(-4);
    }
    return value;
  };

  return <Text style={style}>{getMasked()}</Text>;
};
