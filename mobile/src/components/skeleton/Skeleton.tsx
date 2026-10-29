import React, { useEffect, useRef } from 'react';
import {
  Animated,
  StyleSheet,
  ViewStyle,
  DimensionValue,
  StyleProp,
  Platform,
} from 'react-native';
import { colors } from '@/theme/colors';
import { radius } from '@/theme/radius';

export interface SkeletonProps {
  width?: DimensionValue;
  height?: DimensionValue;
  borderRadius?: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}

/**
 * Skeleton — Core lightweight shimmer building block.
 * Uses native-driver animated opacity pulse (1.0 -> 0.45 -> 1.0) with zero external dependencies.
 * Accessibility-hidden to prevent screen readers from reading placeholder blocks.
 */
export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 16,
  borderRadius,
  radius: propRadius,
  style,
  children,
}) => {
  const finalRadius = borderRadius ?? propRadius ?? radius.sm;
  const animatedValue = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 0.9,
          duration: 850,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(animatedValue, {
          toValue: 0.4,
          duration: 850,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ])
    );
    loop.start();

    return () => loop.stop();
  }, [animatedValue]);

  return (
    <Animated.View
      accessible={false}
      importantForAccessibility="no"
      accessibilityElementsHidden={true}
      style={[
        styles.skeleton,
        {
          width,
          height,
          borderRadius: finalRadius,
          opacity: animatedValue,
        },
        style,
      ]}
    >
      {children}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: '#E5ECE8',
    overflow: 'hidden',
  },
});
