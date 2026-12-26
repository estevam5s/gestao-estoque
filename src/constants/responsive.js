import { Dimensions } from 'react-native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export const BREAKPOINTS = {
  xs: 0,
  sm: 576,
  md: 768,
  lg: 992,
  xl: 1200
};

export const SCREEN_SIZES = {
  SMALL: 'small',
  MEDIUM: 'medium',
  LARGE: 'large',
  EXTRA_LARGE: 'extraLarge'
};

export const getCurrentScreenSize = () => {
  if (screenWidth < BREAKPOINTS.sm) return SCREEN_SIZES.SMALL;
  if (screenWidth < BREAKPOINTS.md) return SCREEN_SIZES.MEDIUM;
  if (screenWidth < BREAKPOINTS.lg) return SCREEN_SIZES.LARGE;
  return SCREEN_SIZES.EXTRA_LARGE;
};

export const isSmallScreen = () => screenWidth < BREAKPOINTS.sm;
export const isMediumScreen = () => screenWidth >= BREAKPOINTS.sm && screenWidth < BREAKPOINTS.md;
export const isLargeScreen = () => screenWidth >= BREAKPOINTS.md && screenWidth < BREAKPOINTS.lg;
export const isExtraLargeScreen = () => screenWidth >= BREAKPOINTS.lg;

export const getResponsiveValue = (values) => {
  const currentSize = getCurrentScreenSize();
  
  if (currentSize === SCREEN_SIZES.SMALL && values.small !== undefined) {
    return values.small;
  }
  if (currentSize === SCREEN_SIZES.MEDIUM && values.medium !== undefined) {
    return values.medium;
  }
  if (currentSize === SCREEN_SIZES.LARGE && values.large !== undefined) {
    return values.large;
  }
  if (currentSize === SCREEN_SIZES.EXTRA_LARGE && values.extraLarge !== undefined) {
    return values.extraLarge;
  }
  
  return values.default || values.small || 0;
};

export const RESPONSIVE_SPACING = {
  xs: getResponsiveValue({ small: 4, medium: 6, large: 8, extraLarge: 10 }),
  sm: getResponsiveValue({ small: 8, medium: 12, large: 16, extraLarge: 20 }),
  md: getResponsiveValue({ small: 12, medium: 16, large: 24, extraLarge: 32 }),
  lg: getResponsiveValue({ small: 16, medium: 24, large: 32, extraLarge: 40 }),
  xl: getResponsiveValue({ small: 24, medium: 32, large: 48, extraLarge: 64 })
};

export const RESPONSIVE_FONT_SIZES = {
  caption: getResponsiveValue({ small: 10, medium: 11, large: 12, extraLarge: 12 }),
  body: getResponsiveValue({ small: 12, medium: 14, large: 16, extraLarge: 16 }),
  subtitle: getResponsiveValue({ small: 14, medium: 16, large: 18, extraLarge: 20 }),
  title: getResponsiveValue({ small: 16, medium: 18, large: 20, extraLarge: 24 }),
  headline: getResponsiveValue({ small: 18, medium: 20, large: 24, extraLarge: 28 }),
  display: getResponsiveValue({ small: 20, medium: 24, large: 28, extraLarge: 32 })
};

export const RESPONSIVE_DIMENSIONS = {
  cardMinHeight: getResponsiveValue({ small: 120, medium: 140, large: 160, extraLarge: 180 }),
  buttonHeight: getResponsiveValue({ small: 40, medium: 44, large: 48, extraLarge: 52 }),
  inputHeight: getResponsiveValue({ small: 48, medium: 52, large: 56, extraLarge: 60 }),
  headerHeight: getResponsiveValue({ small: 56, medium: 64, large: 72, extraLarge: 80 }),
  fabSize: getResponsiveValue({ small: 48, medium: 56, large: 64, extraLarge: 72 }),
  iconSize: {
    small: getResponsiveValue({ small: 16, medium: 18, large: 20, extraLarge: 22 }),
    medium: getResponsiveValue({ small: 20, medium: 24, large: 28, extraLarge: 32 }),
    large: getResponsiveValue({ small: 28, medium: 32, large: 36, extraLarge: 40 })
  }
};

export const RESPONSIVE_GRID = {
  containerPadding: getResponsiveValue({ small: 12, medium: 16, large: 20, extraLarge: 24 }),
  itemSpacing: getResponsiveValue({ small: 8, medium: 12, large: 16, extraLarge: 20 }),
  columnsCount: getResponsiveValue({ small: 1, medium: 2, large: 3, extraLarge: 4 }),
  maxWidth: getResponsiveValue({ small: screenWidth, medium: 480, large: 768, extraLarge: 1200 })
};

export { screenWidth, screenHeight };