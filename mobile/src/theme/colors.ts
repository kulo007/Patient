/**
 * Design System — Color Tokens & Theme Palette
 */

export const palette = {
  primary: {
    50: '#E6F7F1',
    100: '#C2EAD9',
    200: '#9DDCC1',
    300: '#79CEA9',
    400: '#54C191',
    500: '#05A970', // Primary Green CTA / Active State
    600: '#049563',
    700: '#038156',
    800: '#026D48',
    900: '#01593A',
  },
  secondary: {
    50: '#E8F5F1',
    100: '#C5E6DB',
    500: '#118B61', // Darker Green
    700: '#0D6C4B',
  },
  tertiary: {
    50: '#FEF8E7',
    100: '#FDECB6',
    500: '#F5A40E', // Amber / Warning / Highlights
    600: '#D4890B',
  },
  neutral: {
    0: '#FFFFFF',
    50: '#F9FAFB',
    100: '#F3F4F6',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
    600: '#4B5563',
    700: '#374151',
    800: '#1F2937',
    900: '#1B1F17', // Main dark text
  },
  semantic: {
    success: '#05A970',
    successLight: '#E6F7F1',
    warning: '#F5A40E',
    warningLight: '#FEF8E7',
    error: '#EF4444',
    errorLight: '#FEE2E2',
    info: '#3B82F6',
    infoLight: '#EFF6FF',
  },
} as const;

export const colors = {
  // Brand
  primary: palette.primary[500],
  primaryHover: palette.primary[600],
  primaryLight: palette.primary[50],
  secondary: palette.secondary[500],
  tertiary: palette.tertiary[500],

  // Backgrounds & Surfaces
  background: palette.neutral[50],
  surface: palette.neutral[0],
  surfaceSecondary: palette.neutral[100],
  card: palette.neutral[0],

  // Text
  text: palette.neutral[900],
  textSecondary: palette.neutral[600],
  textMuted: palette.neutral[400],
  textInverse: palette.neutral[0],

  // Borders & Dividers
  border: palette.neutral[200],
  borderFocus: palette.primary[500],
  divider: palette.neutral[100],

  // Feedback / Status
  success: palette.semantic.success,
  successBackground: palette.semantic.successLight,
  warning: palette.semantic.warning,
  warningBackground: palette.semantic.warningLight,
  error: palette.semantic.error,
  errorBackground: palette.semantic.errorLight,
  info: palette.semantic.info,
  infoBackground: palette.semantic.infoLight,

  // Onboarding specific palette
  onboarding: {
    primary: '#0B7A56',
    accent: '#F59E0B',
    background: '#F6FBF8',
    lightGreen: '#E3F5EC',
    border: '#CFE6DB',
    textHeading: '#1F2D2A',
    textBody: '#4B5F59',
    dotInactive: '#BFDCCF',
  },

  // Misc
  transparent: 'transparent',
} as const;

export type ColorsType = typeof colors;
export type PaletteType = typeof palette;
