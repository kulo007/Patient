import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer, BackHeader, Card, PrimaryButton, Divider, StatusBadge, ConfirmationModal, PopupType } from '@/components/common';
import { colors, typography, spacing, radius } from '@/theme';

const mockCenters = [
  { id: 'lab-1', name: 'SRL Diagnostics', rating: 4.5, hasHomeCollection: true, nabl: true, distance: '1.2 km', tests: 'Complete Blood Count (CBC)', price: 450 },
  { id: 'lab-2', name: 'Dr. Lal PathLabs', rating: 4.7, hasHomeCollection: true, nabl: true, distance: '3.0 km', tests: 'Lipid Profile', price: 600 },
];

export default function DiagnosticCentersScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const [popupConfig, setPopupConfig] = useState<{
    visible: boolean;
    title: string;
    message: string;
    type?: PopupType;
    confirmText?: string;
    onConfirm?: () => void;
  }>({
    visible: false,
    title: '',
    message: '',
  });

  const closePopup = () => setPopupConfig((prev) => ({ ...prev, visible: false }));

  const handleBook = (name: string, price: number) => {
    setPopupConfig({
      visible: true,
      title: 'Book Test',
      message: `Proceed to book test at ${name} for ₹${price}?`,
      type: 'confirm',
      confirmText: 'Book Test',
      onConfirm: () => {
        setPopupConfig({
          visible: true,
          title: 'Booking Confirmed',
          message: `Your test appointment at ${name} has been successfully scheduled.`,
          type: 'success',
        });
      },
    });
  };

  return (
    <ScreenContainer padding="none">
      <BackHeader title="Diagnostic Centers" onBackPress={() => router.back()} />
      
      <View style={styles.topContainer}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color={colors.textMuted} style={styles.searchIcon} />
          <TextInput 
            style={styles.searchInput}
            placeholder="Search tests or lab packages..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          <View style={styles.filterChip}><Text style={styles.filterChipText}>Home Collection</Text></View>
          <View style={styles.filterChip}><Text style={styles.filterChipText}>NABL Accredited</Text></View>
          <View style={styles.filterChip}><Text style={styles.filterChipText}>Nearest First</Text></View>
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {mockCenters.map(lab => (
          <Card key={lab.id} style={styles.labCard}>
            <View style={styles.cardHeader}>
              <View style={styles.headerInfo}>
                <Text style={styles.labName}>{lab.name}</Text>
                <Text style={styles.distanceText}>{lab.distance} away</Text>
              </View>
              <View style={styles.ratingBadge}>
                <Ionicons name="star" size={12} color="#FFF" />
                <Text style={styles.ratingText}>{lab.rating}</Text>
              </View>
            </View>

            <View style={styles.tagsRow}>
              {lab.hasHomeCollection && (
                <View style={styles.tag}>
                  <Ionicons name="home-outline" size={12} color={colors.primary} />
                  <Text style={styles.tagText}>Home Collection</Text>
                </View>
              )}
              {lab.nabl && (
                <View style={styles.tag}>
                  <Ionicons name="checkmark-circle-outline" size={12} color={colors.success} />
                  <Text style={[styles.tagText, { color: colors.success }]}>NABL</Text>
                </View>
              )}
            </View>

            <Divider style={styles.divider} />

            <View style={styles.testInfo}>
              <View style={styles.testDetails}>
                <Text style={styles.testLabel}>Popular Test</Text>
                <Text style={styles.testName}>{lab.tests}</Text>
                <Text style={styles.testPrice}>₹{lab.price}</Text>
              </View>
              <PrimaryButton 
                title="Book Test" 
                onPress={() => handleBook(lab.name, lab.price)} 
                fullWidth={false}
                style={styles.bookBtn}
              />
            </View>
          </Card>
        ))}
      </ScrollView>

      <ConfirmationModal
        visible={popupConfig.visible}
        type={popupConfig.type}
        title={popupConfig.title}
        message={popupConfig.message}
        confirmText={popupConfig.confirmText}
        onConfirm={() => {
          if (popupConfig.onConfirm) {
            popupConfig.onConfirm();
          } else {
            closePopup();
          }
        }}
        onCancel={closePopup}
        onClose={closePopup}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topContainer: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingTop: spacing.md,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  searchIcon: {
    marginRight: spacing.sm,
  },
  searchInput: {
    flex: 1,
    height: 44,
    ...typography.bodyMedium,
    color: colors.text,
  },
  filterScroll: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  filterChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  filterChipText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing['4xl'],
  },
  labCard: {
    marginBottom: spacing.md,
    padding: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  headerInfo: {
    flex: 1,
  },
  labName: {
    ...typography.bodyMedium,
    color: colors.text,
    fontWeight: '600',
    marginBottom: 2,
  },
  distanceText: {
    ...typography.caption,
    color: colors.textMuted,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F59E0B',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.sm,
    gap: 2,
  },
  ratingText: {
    ...typography.caption,
    color: '#FFF',
    fontWeight: '700',
  },
  tagsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.sm,
    gap: 4,
  },
  tagText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  divider: {
    marginVertical: spacing.md,
  },
  testInfo: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  testDetails: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  testLabel: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: 2,
  },
  testName: {
    ...typography.bodySmall,
    color: colors.text,
    fontWeight: '500',
    marginBottom: 4,
  },
  testPrice: {
    ...typography.bodyMedium,
    color: colors.text,
    fontWeight: '700',
  },
  bookBtn: {
    height: 36,
    paddingHorizontal: spacing.lg,
  },
});
