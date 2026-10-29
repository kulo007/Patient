import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  FlatList,
  Pressable,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { colors, spacing, typography, radius } from '../../theme';

import { Country, COUNTRIES, validatePhoneNumber } from './CountryData';

// Re-export so existing imports via PhoneInput still work
export type { Country };
export { COUNTRIES, validatePhoneNumber };


// ─────────────────────────────────────────────────────────────────────────────
// Props
// ─────────────────────────────────────────────────────────────────────────────
export interface PhoneInputProps {
  label?: string;
  required?: boolean;
  value: string;
  onChangeText: (text: string) => void;
  selectedCountry: Country;
  onCountryChange: (country: Country) => void;
  error?: string;
  containerStyle?: ViewStyle;
  placeholder?: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────
export const PhoneInput: React.FC<PhoneInputProps> = ({
  label,
  required,
  value,
  onChangeText,
  selectedCountry,
  onCountryChange,
  error,
  containerStyle,
  placeholder,
}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [search, setSearch] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const filtered = useMemo(() => {
    if (!search.trim()) return COUNTRIES;
    const q = search.toLowerCase();
    return COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.dialCode.includes(q) ||
        c.code.toLowerCase().includes(q)
    );
  }, [search]);

  const hint =
    selectedCountry.minLength === selectedCountry.maxLength
      ? `${selectedCountry.minLength} digit number`
      : `${selectedCountry.minLength}–${selectedCountry.maxLength} digit number`;

  const handleNumberChange = (text: string) => {
    // Only allow digits and limit to maxLength
    const digits = text.replace(/\D/g, '').slice(0, selectedCountry.maxLength);
    onChangeText(digits);
  };

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {label ? (
        <Text style={styles.label}>
          {label}
          {required && <Text style={{ color: colors.error }}> *</Text>}
        </Text>
      ) : null}

      <View
        style={[
          styles.row,
          isFocused && styles.rowFocused,
          Boolean(error) && styles.rowError,
        ]}
      >
        {/* Country selector button */}
        <TouchableOpacity
          style={styles.countryBtn}
          onPress={() => { setSearch(''); setModalVisible(true); }}
          activeOpacity={0.7}
        >
          <Text style={styles.flag}>{selectedCountry.flag}</Text>
          <Text style={styles.dialCode}>{selectedCountry.dialCode}</Text>
          <Feather name="chevron-down" size={14} color={colors.textMuted} />
        </TouchableOpacity>

        {/* Divider */}
        <View style={styles.divider} />

        {/* Number input */}
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={handleNumberChange}
          keyboardType="phone-pad"
          placeholder={
            placeholder ||
            (label
              ? `enter your ${label.replace(/\s*\([^)]*\)/g, '').replace(/[*:]/g, '').trim().toLowerCase()}`
              : 'enter your phone number')
          }
          placeholderTextColor={colors.textMuted}
          maxLength={selectedCountry.maxLength}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />

        {/* Live digit counter */}
        <Text style={[styles.counter, value.length === selectedCountry.maxLength && styles.counterFull]}>
          {value.length}/{selectedCountry.maxLength}
        </Text>
      </View>

      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : (
        <Text style={styles.hintText}>{hint}</Text>
      )}

      {/* ── Country Picker Modal ── */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <Pressable style={styles.overlay} onPress={() => setModalVisible(false)}>
          <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
            {/* Header */}
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Select Country</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.closeBtn}>
                <Feather name="x" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            {/* Search */}
            <View style={styles.searchRow}>
              <Feather name="search" size={16} color={colors.textMuted} style={{ marginRight: 8 }} />
              <TextInput
                style={styles.searchInput}
                value={search}
                onChangeText={setSearch}
                placeholder="Search country or code…"
                placeholderTextColor={colors.textMuted}
              />
              {search.length > 0 && (
                <TouchableOpacity onPress={() => setSearch('')}>
                  <Feather name="x-circle" size={16} color={colors.textMuted} />
                </TouchableOpacity>
              )}
            </View>

            {/* List */}
            <FlatList
              data={filtered}
              keyExtractor={(c) => c.code}
              keyboardShouldPersistTaps="handled"
              style={styles.list}
              getItemLayout={(_, index) => ({ length: 56, offset: 56 * index, index })}
              renderItem={({ item }) => {
                const isSelected = item.code === selectedCountry.code;
                return (
                  <TouchableOpacity
                    style={[styles.countryItem, isSelected && styles.countryItemSelected]}
                    onPress={() => {
                      onCountryChange(item);
                      onChangeText(''); // reset number when country changes
                      setModalVisible(false);
                    }}
                  >
                    <Text style={styles.itemFlag}>{item.flag}</Text>
                    <View style={styles.itemInfo}>
                      <Text style={[styles.itemName, isSelected && styles.itemNameSelected]} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text style={styles.itemLen}>
                        {item.minLength === item.maxLength
                          ? `${item.minLength} digits`
                          : `${item.minLength}–${item.maxLength} digits`}
                      </Text>
                    </View>
                    <Text style={[styles.itemCode, isSelected && styles.itemCodeSelected]}>
                      {item.dialCode}
                    </Text>
                    {isSelected && (
                      <Feather name="check" size={16} color={colors.primary} style={{ marginLeft: 4 }} />
                    )}
                  </TouchableOpacity>
                );
              }}
              ListEmptyComponent={
                <View style={styles.empty}>
                  <Text style={styles.emptyText}>No countries found</Text>
                </View>
              }
            />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { width: '100%', marginBottom: spacing.md },
  label: {
    ...typography.bodySmall,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
  },

  /* Input row */
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingRight: spacing.sm,
    overflow: 'hidden',
  },
  rowFocused: { borderColor: colors.primary },
  rowError: { borderColor: colors.error },

  countryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    gap: 4,
    height: '100%',
  },
  flag: { fontSize: 20 },
  dialCode: {
    ...typography.bodySmall,
    fontWeight: '700',
    color: colors.text,
    minWidth: 36,
  },
  divider: {
    width: 1,
    height: 24,
    backgroundColor: colors.border,
    marginRight: spacing.sm,
  },
  input: {
    flex: 1,
    ...typography.bodyMedium,
    color: colors.text,
    paddingVertical: 0,
  },
  counter: {
    ...typography.caption,
    color: colors.textMuted,
    marginLeft: 4,
    minWidth: 32,
    textAlign: 'right',
  },
  counterFull: { color: colors.primary, fontWeight: '700' },

  errorText: { ...typography.caption, color: colors.error, marginTop: 4 },
  hintText: { ...typography.caption, color: colors.textSecondary, marginTop: 4 },

  /* Modal */
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius['2xl'],
    borderTopRightRadius: radius['2xl'],
    height: '80%',
    paddingTop: spacing.md,
    flex: 0,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  sheetTitle: { ...typography.bodyMedium, fontWeight: '700', color: colors.text },
  closeBtn: { padding: 4 },

  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: spacing.md,
    backgroundColor: colors.surfaceSecondary,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    height: 44,
  },
  searchInput: {
    flex: 1,
    ...typography.bodySmall,
    color: colors.text,
    paddingVertical: 0,
  },
  list: { flex: 1, minHeight: 200 },

  /* Country item */
  countryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    height: 56,
  },
  countryItemSelected: { backgroundColor: colors.primaryLight },
  itemFlag: { fontSize: 24, marginRight: spacing.sm },
  itemInfo: { flex: 1, marginRight: spacing.sm },
  itemName: { ...typography.bodySmall, color: colors.text, fontWeight: '500' },
  itemNameSelected: { color: colors.primary, fontWeight: '700' },
  itemLen: { ...typography.caption, color: colors.textMuted, marginTop: 1 },
  itemCode: { ...typography.bodySmall, fontWeight: '700', color: colors.textSecondary },
  itemCodeSelected: { color: colors.primary },

  empty: { padding: spacing.xl, alignItems: 'center' },
  emptyText: { ...typography.bodySmall, color: colors.textMuted },
});
