import React from 'react';
import { View } from 'react-native';
import { useWindowDimensions } from 'react-native';
import { getResponsiveValue, isSmallScreen } from '../../constants/responsive';

export const ResponsiveView = ({ 
  children, 
  style, 
  smallScreenStyle, 
  mediumScreenStyle, 
  largeScreenStyle, 
  extraLargeScreenStyle,
  ...props 
}) => {
  const { width } = useWindowDimensions();
  const isSmall = isSmallScreen();

  const responsiveStyle = {
    ...style,
    ...(isSmall && smallScreenStyle),
    ...(width >= 576 && width < 768 && mediumScreenStyle),
    ...(width >= 768 && width < 992 && largeScreenStyle),
    ...(width >= 992 && extraLargeScreenStyle)
  };

  return (
    <View style={responsiveStyle} {...props}>
      {children}
    </View>
  );
};

export const ResponsiveContainer = ({ children, style, ...props }) => {
  const { width } = useWindowDimensions();
  const isSmall = isSmallScreen();

  const containerStyle = {
    paddingHorizontal: getResponsiveValue({ small: 12, medium: 16, large: 20, extraLarge: 24 }),
    paddingVertical: getResponsiveValue({ small: 8, medium: 12, large: 16, extraLarge: 20 }),
    maxWidth: isSmall ? '100%' : getResponsiveValue({ medium: 600, large: 800, extraLarge: 1200 }),
    alignSelf: 'center',
    width: '100%',
    ...style
  };

  return (
    <View style={containerStyle} {...props}>
      {children}
    </View>
  );
};

export const ResponsiveRow = ({ children, style, ...props }) => {
  const isSmall = isSmallScreen();

  const rowStyle = {
    flexDirection: isSmall ? 'column' : 'row',
    flexWrap: 'wrap',
    gap: getResponsiveValue({ small: 8, medium: 12, large: 16, extraLarge: 20 }),
    ...style
  };

  return (
    <View style={rowStyle} {...props}>
      {children}
    </View>
  );
};

export const ResponsiveColumn = ({ children, style, flex = 1, ...props }) => {
  const isSmall = isSmallScreen();

  const columnStyle = {
    flex: isSmall ? 0 : flex,
    width: isSmall ? '100%' : 'auto',
    marginBottom: isSmall ? getResponsiveValue({ small: 8, medium: 12, large: 16, extraLarge: 20 }) : 0,
    ...style
  };

  return (
    <View style={columnStyle} {...props}>
      {children}
    </View>
  );
};