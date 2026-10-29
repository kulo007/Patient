import React, { useRef, useState } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  NativeSyntheticEvent,
  TextInputKeyPressEventData,
  ViewStyle,
} from 'react-native';
import { colors, typography, radius, spacing } from '../../theme';

export interface OTPInputProps {
  length?: number;
  value: string;
  onChangeText: (code: string) => void;
  error?: boolean;
  containerStyle?: ViewStyle;
}

export const OTPInput: React.FC<OTPInputProps> = ({
  length = 6,
  value,
  onChangeText,
  error = false,
  containerStyle,
}) => {
  const inputRefs = useRef<Array<TextInput | null>>([]);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  const digits = value.padEnd(length, '').split('').slice(0, length);

  const handleDigitChange = (text: string, index: number) => {
    const cleanText = text.replace(/[^0-9]/g, '');
    const newDigits = [...digits];

    if (cleanText.length > 1) {
      // Pasted multi-digit OTP
      const pastedDigits = cleanText.slice(0, length).split('');
      onChangeText(pastedDigits.join(''));
      const targetIndex = Math.min(pastedDigits.length, length - 1);
      inputRefs.current[targetIndex]?.focus();
      return;
    }

    newDigits[index] = cleanText;
    const newCode = newDigits.join('');
    onChangeText(newCode);

    if (cleanText && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (
    e: NativeSyntheticEvent<TextInputKeyPressEventData>,
    index: number
  ) => {
    if (e.nativeEvent.key === 'Backspace') {
      if (!digits[index] && index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    }
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {Array.from({ length }).map((_, index) => {
        const isFocused = focusedIndex === index;
        return (
          <TextInput
            key={index}
            ref={(el) => (inputRefs.current[index] = el)}
            style={[
              styles.input,
              Boolean(digits[index]) && styles.filled,
              isFocused && styles.focused,
              error && styles.error,
            ]}
            keyboardType="number-pad"
            maxLength={index === 0 ? length : 1}
            value={digits[index] || ''}
            onChangeText={(text) => handleDigitChange(text, index)}
            onKeyPress={(e) => handleKeyPress(e, index)}
            onFocus={() => setFocusedIndex(index)}
            onBlur={() => setFocusedIndex(null)}
            selectTextOnFocus
          />
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginVertical: spacing.md,
  },
  input: {
    width: 46,
    height: 52,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    textAlign: 'center',
    ...typography.h3,
    color: colors.text,
  },
  focused: {
    borderColor: colors.primary,
    backgroundColor: colors.surface,
  },
  filled: {
    borderColor: colors.primary,
  },
  error: {
    borderColor: colors.error,
  },
});
