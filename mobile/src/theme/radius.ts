/**
 * Design System — Border Radius Tokens
 */

export const radius = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  full: 9999,
} as const;

export type RadiusType = typeof radius;
export type RadiusKey = keyof typeof radius;
