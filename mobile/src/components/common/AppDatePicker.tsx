import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Pressable,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { AppInput, AppInputProps } from './AppInput';
import { colors, spacing, typography, radius } from '../../theme';

interface AppDatePickerProps extends Omit<AppInputProps, 'value' | 'onChangeText' | 'onChange'> {
  value: Date | null;
  onChange: (date: Date) => void;
  maximumDate?: Date;
  minimumDate?: Date;
}

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const formatDate = (date: Date | null): string => {
  if (!date) return '';
  const d = date.getDate().toString().padStart(2, '0');
  const m = (date.getMonth() + 1).toString().padStart(2, '0');
  const y = date.getFullYear();
  return `${d}/${m}/${y}`;
};

const getDaysInMonth = (year: number, month: number) =>
  new Date(year, month + 1, 0).getDate();

const getFirstDayOfMonth = (year: number, month: number) =>
  new Date(year, month, 1).getDay();

export const AppDatePicker: React.FC<AppDatePickerProps> = ({
  value,
  onChange,
  maximumDate,
  minimumDate,
  ...inputProps
}) => {
  const today = new Date();
  const [visible, setVisible] = useState(false);
  const [viewYear, setViewYear] = useState(
    value ? value.getFullYear() : today.getFullYear()
  );
  const [viewMonth, setViewMonth] = useState(
    value ? value.getMonth() : today.getMonth()
  );
  const [mode, setMode] = useState<'calendar' | 'month' | 'year'>('calendar');

  const yearRange = useMemo(() => {
    const minY = minimumDate ? minimumDate.getFullYear() : 1900;
    const maxY = maximumDate ? maximumDate.getFullYear() : today.getFullYear();
    const years: number[] = [];
    for (let y = maxY; y >= minY; y--) years.push(y);
    return years;
  }, [minimumDate, maximumDate]);

  const openPicker = () => {
    setViewYear(value ? value.getFullYear() : today.getFullYear());
    setViewMonth(value ? value.getMonth() : today.getMonth());
    setMode('calendar');
    setVisible(true);
  };

  const isDateDisabled = (year: number, month: number, day: number) => {
    const d = new Date(year, month, day);
    if (maximumDate && d > maximumDate) return true;
    if (minimumDate && d < minimumDate) return true;
    return false;
  };

  const handleDayPress = (day: number) => {
    if (isDateDisabled(viewYear, viewMonth, day)) return;
    onChange(new Date(viewYear, viewMonth, day));
    setVisible(false);
  };

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };

  const nextMonth = () => {
    const maxY = maximumDate ? maximumDate.getFullYear() : 9999;
    const maxM = maximumDate ? maximumDate.getMonth() : 11;
    if (viewYear === maxY && viewMonth === maxM) return;
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDay = getFirstDayOfMonth(viewYear, viewMonth);
  const gridCells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (gridCells.length % 7 !== 0) gridCells.push(null);

  const selectedDay =
    value && value.getFullYear() === viewYear && value.getMonth() === viewMonth
      ? value.getDate()
      : null;

  return (
    <View style={styles.wrapper}>
      <TouchableOpacity onPress={openPicker} activeOpacity={0.8}>
        <View pointerEvents="none">
          <AppInput
            {...inputProps}
            value={formatDate(value)}
            editable={false}
            rightIcon={<Feather name="calendar" size={20} color={colors.textSecondary} />}
          />
        </View>
      </TouchableOpacity>

      <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)}>
        <Pressable style={styles.overlay} onPress={() => setVisible(false)}>
          <Pressable style={styles.sheet} onPress={e => e.stopPropagation()}>

            {mode === 'calendar' && (
              <>
                <View style={styles.calHeader}>
                  <TouchableOpacity onPress={prevMonth} style={styles.navBtn}>
                    <Feather name="chevron-left" size={22} color={colors.text} />
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.monthYearRow} onPress={() => setMode('month')}>
                    <Text style={styles.monthYearText}>{MONTHS[viewMonth]} {viewYear}</Text>
                    <Feather name="chevron-down" size={14} color={colors.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={nextMonth} style={styles.navBtn}>
                    <Feather name="chevron-right" size={22} color={colors.text} />
                  </TouchableOpacity>
                </View>

                <View style={styles.dayNamesRow}>
                  {DAY_NAMES.map(d => (
                    <Text key={d} style={styles.dayName}>{d}</Text>
                  ))}
                </View>

                <View style={styles.grid}>
                  {gridCells.map((cell, idx) => {
                    if (cell === null) return <View key={`b-${idx}`} style={styles.cell} />;
                    const disabled = isDateDisabled(viewYear, viewMonth, cell);
                    const isSelected = selectedDay === cell;
                    const isToday =
                      today.getFullYear() === viewYear &&
                      today.getMonth() === viewMonth &&
                      today.getDate() === cell;
                    return (
                      <TouchableOpacity
                        key={`d-${cell}`}
                        style={[styles.cell, isSelected && styles.cellSelected, isToday && !isSelected && styles.cellToday]}
                        onPress={() => handleDayPress(cell)}
                        disabled={disabled}
                      >
                        <Text style={[styles.cellText, isSelected && styles.cellTextSelected, disabled && styles.cellTextDisabled, isToday && !isSelected && styles.cellTextToday]}>
                          {cell}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </>
            )}

            {mode === 'month' && (
              <>
                <View style={styles.pickerHeader}>
                  <Text style={styles.pickerTitle}>Select Month</Text>
                  <TouchableOpacity onPress={() => setMode('calendar')}>
                    <Feather name="x" size={20} color={colors.textSecondary} />
                  </TouchableOpacity>
                </View>
                <View style={styles.yearNavRow}>
                  <TouchableOpacity onPress={() => setViewYear(y => y - 1)} style={styles.navBtn}>
                    <Feather name="chevron-left" size={20} color={colors.text} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => setMode('year')}>
                    <Text style={styles.yearNavText}>{viewYear}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => { const maxY = maximumDate ? maximumDate.getFullYear() : 9999; if (viewYear < maxY) setViewYear(y => y + 1); }}
                    style={styles.navBtn}
                  >
                    <Feather name="chevron-right" size={20} color={colors.text} />
                  </TouchableOpacity>
                </View>
                <View style={styles.monthGrid}>
                  {MONTHS.map((m, idx) => {
                    const isSelected = idx === viewMonth;
                    return (
                      <TouchableOpacity
                        key={m}
                        style={[styles.monthCell, isSelected && styles.monthCellSelected]}
                        onPress={() => { setViewMonth(idx); setMode('calendar'); }}
                      >
                        <Text style={[styles.monthCellText, isSelected && styles.monthCellTextSelected]}>
                          {m.slice(0, 3)}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </>
            )}

            {mode === 'year' && (
              <>
                <View style={styles.pickerHeader}>
                  <Text style={styles.pickerTitle}>Select Year</Text>
                  <TouchableOpacity onPress={() => setMode('month')}>
                    <Feather name="x" size={20} color={colors.textSecondary} />
                  </TouchableOpacity>
                </View>
                <FlatList
                  data={yearRange}
                  keyExtractor={y => String(y)}
                  style={styles.yearList}
                  initialScrollIndex={Math.max(yearRange.indexOf(viewYear), 0)}
                  getItemLayout={(_, index) => ({ length: 48, offset: 48 * index, index })}
                  renderItem={({ item: y }) => {
                    const isSelected = y === viewYear;
                    return (
                      <TouchableOpacity
                        style={[styles.yearItem, isSelected && styles.yearItemSelected]}
                        onPress={() => { setViewYear(y); setMode('month'); }}
                      >
                        <Text style={[styles.yearItemText, isSelected && styles.yearItemTextSelected]}>{y}</Text>
                      </TouchableOpacity>
                    );
                  }}
                />
              </>
            )}

          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { width: '100%' },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    width: '100%',
    maxWidth: 360,
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.sm,
    paddingTop: spacing.xs,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 12,
  },
  calHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
  },
  navBtn: { padding: 6, borderRadius: radius.md },
  monthYearRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  monthYearText: { ...typography.bodyMedium, fontWeight: '700', color: colors.text },
  dayNamesRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 2,
    marginBottom: 2,
  },
  dayName: {
    width: `${100 / 7}%` as any,
    textAlign: 'center',
    ...typography.caption,
    color: colors.textMuted,
    fontWeight: '600',
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-start' },
  cell: {
    width: `${100 / 7}%` as any,
    height: 38,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 19,
  },
  cellSelected: { backgroundColor: colors.primary },
  cellToday: { borderWidth: 1.5, borderColor: colors.primary },
  cellText: { ...typography.bodySmall, color: colors.text },
  cellTextSelected: { color: colors.textInverse, fontWeight: '700' },
  cellTextDisabled: { color: colors.textMuted },
  cellTextToday: { color: colors.primary, fontWeight: '700' },
  pickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    marginBottom: spacing.sm,
  },
  pickerTitle: { ...typography.bodyMedium, fontWeight: '700', color: colors.text },
  yearNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  yearNavText: {
    ...typography.bodyMedium,
    fontWeight: '700',
    color: colors.primary,
    minWidth: 60,
    textAlign: 'center',
  },
  monthGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
    paddingVertical: spacing.xs,
  },
  monthCell: {
    width: '30%',
    paddingVertical: 10,
    borderRadius: radius.md,
    alignItems: 'center',
    backgroundColor: colors.surfaceSecondary,
  },
  monthCellSelected: { backgroundColor: colors.primary },
  monthCellText: { ...typography.bodySmall, color: colors.text, fontWeight: '500' },
  monthCellTextSelected: { color: colors.textInverse, fontWeight: '700' },
  yearList: { maxHeight: 260 },
  yearItem: {
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: radius.md,
    marginVertical: 2,
  },
  yearItemSelected: { backgroundColor: colors.primaryLight },
  yearItemText: { ...typography.bodyMedium, color: colors.text },
  yearItemTextSelected: { color: colors.primary, fontWeight: '700' },
});
