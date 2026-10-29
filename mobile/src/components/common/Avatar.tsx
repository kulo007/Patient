import React, { useState, useEffect } from 'react';
import { View, Text, Image, StyleSheet, ViewStyle, ImageStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme';

export interface AvatarProps {
  source?: string | null;
  name?: string;
  size?: number;
  style?: ViewStyle | ImageStyle;
  iconName?: keyof typeof Ionicons.glyphMap;
  iconColor?: string;
  showInitials?: boolean;
}

export const Avatar: React.FC<AvatarProps> = ({
  source,
  name = '',
  size = 48,
  style,
  iconName = 'person',
  iconColor,
  showInitials = false,
}) => {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [source]);

  const getInitials = (n: string) => {
    if (!n) return '';
    const parts = n.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return n.slice(0, 2).toUpperCase();
  };

  const containerStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
  };

  const hasValidSource = Boolean(
    source && typeof source === 'string' && source.trim().length > 0
  );

  if (hasValidSource && !imageError) {
    return (
      <Image
        source={{ uri: source!.trim() }}
        style={[styles.image, containerStyle, style as ImageStyle]}
        onError={() => setImageError(true)}
      />
    );
  }

  const initials = getInitials(name);

  // If initials are explicitly requested and available, show initials
  if (showInitials && initials) {
    return (
      <View style={[styles.fallback, containerStyle, style]}>
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={[styles.initials, { fontSize: size * 0.36, lineHeight: size * 0.36 * 1.2 }]}
        >
          {initials}
        </Text>
      </View>
    );
  }

  // Default when photo is empty: display empty profile icon (no letters)
  return (
    <View style={[styles.fallback, containerStyle, style]}>
      <Ionicons
        name={iconName}
        size={Math.round(size * 0.52)}
        color={iconColor || colors.primary}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  image: {
    backgroundColor: colors.surfaceSecondary,
  },
  fallback: {
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  initials: {
    fontWeight: '700',
    color: colors.primary,
    includeFontPadding: false,
    textAlignVertical: 'center',
  },
});

