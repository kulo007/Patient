import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Animated } from 'react-native';
import { AppInput, AppInputProps } from './AppInput';
import { colors, radius, spacing, typography } from '@/theme';

const COMMON_DOMAINS = ['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'icloud.com'];

export const EmailInput: React.FC<AppInputProps> = ({ value, onChangeText, containerStyle, ...props }) => {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const getSuggestions = () => {
    if (!value || !value.includes('@')) return [];
    const parts = value.split('@');
    const name = parts[0];
    const domainPrefix = parts.slice(1).join('@').toLowerCase();
    if (!name) return [];

    return COMMON_DOMAINS.filter((d) => d.startsWith(domainPrefix));
  };

  const suggestions = getSuggestions();

  const handleFocus = (e: any) => {
    if (value && value.includes('@')) {
      setShowSuggestions(true);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }).start();
    }
    props.onFocus?.(e);
  };

  const handleBlur = (e: any) => {
    setTimeout(() => {
      setShowSuggestions(false);
      fadeAnim.setValue(0);
    }, 250); // delay to allow tap
    props.onBlur?.(e);
  };

  const handleSelectDomain = (domain: string) => {
    const name = value?.split('@')[0] || '';
    onChangeText?.(`${name}@${domain}`);
    setShowSuggestions(false);
    fadeAnim.setValue(0);
  };

  return (
    <View style={styles.wrapper}>
      <AppInput
        value={value}
        containerStyle={containerStyle}
        onChangeText={(text) => {
          onChangeText?.(text);
          if (text.includes('@')) {
            setShowSuggestions(true);
            fadeAnim.setValue(1);
          } else {
            setShowSuggestions(false);
            fadeAnim.setValue(0);
          }
        }}
        onFocus={handleFocus}
        onBlur={handleBlur}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
        {...props}
      />
      {showSuggestions && suggestions.length > 0 && (
        <Animated.View style={[styles.suggestionsContainer, { opacity: fadeAnim }]}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="always"
            contentContainerStyle={styles.scrollContent}
          >
            {suggestions.map((domain, idx) => (
              <TouchableOpacity
                key={idx}
                style={styles.suggestionBadge}
                activeOpacity={0.7}
                onPress={() => handleSelectDomain(domain)}
              >
                <Text style={styles.suggestionAt}>@</Text>
                <Text style={styles.suggestionText}>{domain}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    marginBottom: spacing.xs,
  },
  suggestionsContainer: {
    marginTop: -spacing.xs,
    marginBottom: spacing.md,
    flexDirection: 'row',
  },
  scrollContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 2,
    gap: spacing.xs,
  },
  suggestionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 6,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.primary,
    marginRight: spacing.xs,
  },
  suggestionAt: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '700',
    marginRight: 1,
  },
  suggestionText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
});
