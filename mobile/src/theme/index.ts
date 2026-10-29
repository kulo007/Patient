/**
 * Design System — Theme Central Barrel File & Reusable Types
 */

import { colors, palette, ColorsType, PaletteType } from './colors';
import { typography, fontSizes, lineHeights, fontWeights, fontFamilies, TypographyType } from './typography';
import { spacing, SpacingType } from './spacing';
import { radius, RadiusType } from './radius';
import { shadows, ShadowsType } from './shadows';

export const theme = {
  colors,
  palette,
  typography,
  fontSizes,
  lineHeights,
  fontWeights,
  fontFamilies,
  spacing,
  radius,
  shadows,
} as const;

export type Theme = typeof theme;

export {
  colors,
  palette,
  typography,
  fontSizes,
  lineHeights,
  fontWeights,
  fontFamilies,
  spacing,
  radius,
  shadows,
};

export type {
  ColorsType,
  PaletteType,
  TypographyType,
  SpacingType,
  RadiusType,
  ShadowsType,
};
