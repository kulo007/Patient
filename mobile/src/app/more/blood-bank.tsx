import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer, BackHeader, Card, PrimaryButton, Divider, OptionSelector, ConfirmationModal } from '@/components/common';
import { colors, typography, spacing, radius } from '@/theme';

const mockBloodBanks = [
  { id: '1', name: 'Red Cross Blood Bank', address: 'Dadar East, Mumbai', distance: '3.0 km', updated: '2 hours ago', availability: { 'A+': 12, 'O+': 5, 'B-': 0 } },
  { id: '2', name: 'Lions Club Blood Center', address: 'Andheri West, Mumbai', distance: '8.5 km', updated: '1 day ago', availability: { 'A+': 4, 'O+': 15, 'B-': 2 } },
];

export default function BloodBankScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'SEARCH' | 'REQUESTS'>('SEARCH');
  const [selectedGroup, setSelectedGroup] = useState<string>('A+');
  const [requestedBank, setRequestedBank] = useState<string | null>(null);

  const handleRequest = (bankName: string) => {
    setRequestedBank(bankName);
  };

  return (
    <ScreenContainer padding="none">
      <BackHeader title="Blood Bank" onBackPress={() => router.back()} />
      
      <View style={styles.tabContainer}>
        <TouchableOpacity style={[styles.tab, activeTab === 'SEARCH' && styles.activeTab]} onPress={() => setActiveTab('SEARCH')}>
          <Text style={[styles.tabText, activeTab === 'SEARCH' && styles.activeTabText]}>Find Blood</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, activeTab === 'REQUESTS' && styles.activeTab]} onPress={() => setActiveTab('REQUESTS')}>
          <Text style={[styles.tabText, activeTab === 'REQUESTS' && styles.activeTabText]}>My Requests</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {activeTab === 'SEARCH' ? (
          <>
            <View style={styles.searchSection}>
              <Text style={styles.searchTitle}>Select Blood Group</Text>
              <View style={styles.bloodGrid}>
                {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => (
                  <TouchableOpacity 
                    key={bg} 
                    style={[styles.bloodGroupBtn, selectedGroup === bg && styles.bloodGroupBtnActive]}
                    onPress={() => setSelectedGroup(bg)}
                  >
                    <Text style={[styles.bloodGroupText, selectedGroup === bg && styles.bloodGroupTextActive]}>{bg}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <Text style={styles.sectionTitle}>Blood Banks Nearby</Text>
            {mockBloodBanks.map(bank => {
              const units = bank.availability[selectedGroup as keyof typeof bank.availability] || 0;
              const isAvailable = units > 0;

              return (
                <Card key={bank.id} style={styles.bankCard}>
                  <View style={styles.cardHeader}>
                    <View style={styles.headerInfo}>
                      <Text style={styles.bankName}>{bank.name}</Text>
                      <Text style={styles.bankAddress}>{bank.address} • {bank.distance}</Text>
                    </View>
                    <View style={[styles.statusBadge, isAvailable ? styles.statusAvailable : styles.statusUnavailable]}>
                      <Text style={[styles.statusText, isAvailable ? styles.statusTextAvailable : styles.statusTextUnavailable]}>
                        {isAvailable ? `${units} Units` : 'Out of Stock'}
                      </Text>
                    </View>
                  </View>
                  
                  <View style={styles.updateRow}>
                    <Ionicons name="time-outline" size={14} color={colors.textMuted} />
                    <Text style={styles.updateText}>Last updated: {bank.updated}</Text>
                  </View>

                  <Divider style={styles.divider} />

                  <PrimaryButton 
                    title={isAvailable ? "Request Blood" : "Notify When Available"} 
                    onPress={() => handleRequest(bank.name)} 
                    disabled={!isAvailable}
                    style={styles.requestBtn}
                  />
                </Card>
              );
            })}
          </>
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="document-text-outline" size={48} color={colors.textMuted} />
            <Text style={styles.emptyText}>No active blood requests.</Text>
          </View>
        )}

      </ScrollView>

      <ConfirmationModal
        visible={!!requestedBank}
        type="confirm"
        title="Request Blood Units"
        message={`Submitting emergency blood reservation request to ${requestedBank} for ${selectedGroup} blood group.`}
        confirmText="Submit Request"
        cancelText="Cancel"
        onConfirm={() => setRequestedBank(null)}
        onCancel={() => setRequestedBank(null)}
        onClose={() => setRequestedBank(null)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tab: {
    flex: 1,
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: colors.primary,
  },
  tabText: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  activeTabText: {
    color: colors.primary,
    fontWeight: '600',
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing['4xl'],
  },
  searchSection: {
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.xl,
  },
  searchTitle: {
    ...typography.bodyMedium,
    color: colors.text,
    fontWeight: '600',
    marginBottom: spacing.md,
  },
  bloodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  bloodGroupBtn: {
    width: '23%',
    aspectRatio: 1,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  bloodGroupBtnActive: {
    backgroundColor: colors.errorBackground,
    borderColor: colors.error,
  },
  bloodGroupText: {
    ...typography.h4,
    color: colors.textSecondary,
  },
  bloodGroupTextActive: {
    color: colors.error,
    fontWeight: '700',
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.md,
  },
  bankCard: {
    marginBottom: spacing.md,
    padding: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerInfo: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  bankName: {
    ...typography.bodyMedium,
    color: colors.text,
    fontWeight: '600',
    marginBottom: 4,
  },
  bankAddress: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.sm,
  },
  statusAvailable: {
    backgroundColor: colors.successBackground,
  },
  statusUnavailable: {
    backgroundColor: colors.surfaceSecondary,
  },
  statusText: {
    ...typography.caption,
    fontWeight: '700',
  },
  statusTextAvailable: {
    color: colors.success,
  },
  statusTextUnavailable: {
    color: colors.textMuted,
  },
  updateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
    gap: 4,
  },
  updateText: {
    ...typography.caption,
    color: colors.textMuted,
  },
  divider: {
    marginVertical: spacing.md,
  },
  requestBtn: {
    height: 40,
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: spacing['4xl'],
  },
  emptyText: {
    ...typography.bodyMedium,
    color: colors.textMuted,
    marginTop: spacing.md,
  },
});
