import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer, BackHeader, Card, PrimaryButton, Divider, ConfirmationModal, PopupType } from '@/components/common';
import { colors, typography, spacing, radius } from '@/theme';

const mockDoctors = [
  { id: 'doc-1', name: 'Dr. Aarav Patel', specialty: 'General Physician', experience: '10 yrs', languages: 'English, Hindi', fee: 400, rating: 4.8, status: 'AVAILABLE' },
  { id: 'doc-2', name: 'Dr. Priya Sharma', specialty: 'Pediatrician', experience: '8 yrs', languages: 'English, Marathi', fee: 600, rating: 4.9, status: 'BUSY' },
];

export default function DoctorOnCallScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'CONSULT' | 'HISTORY'>('CONSULT');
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

  const handleCall = (doctorName: string, fee: number) => {
    setPopupConfig({
      visible: true,
      title: 'Start Consultation',
      message: `Start a video consultation with ${doctorName} for ₹${fee}?`,
      type: 'approval',
      confirmText: 'Pay & Call',
      onConfirm: () => {
        setPopupConfig({
          visible: true,
          title: 'Connecting Call',
          message: `Ringing ${doctorName}... Please keep your camera and microphone enabled.`,
          type: 'info',
        });
      },
    });
  };

  return (
    <ScreenContainer padding="none">
      <BackHeader title="Doctor on Call" onBackPress={() => router.back()} />

      <View style={styles.tabContainer}>
        <TouchableOpacity style={[styles.tab, activeTab === 'CONSULT' && styles.activeTab]} onPress={() => setActiveTab('CONSULT')}>
          <Text style={[styles.tabText, activeTab === 'CONSULT' && styles.activeTabText]}>Consult Now</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, activeTab === 'HISTORY' && styles.activeTab]} onPress={() => setActiveTab('HISTORY')}>
          <Text style={[styles.tabText, activeTab === 'HISTORY' && styles.activeTabText]}>History</Text>
        </TouchableOpacity>
      </View>
      
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {activeTab === 'CONSULT' ? (
          <>
            <View style={styles.searchContainer}>
              <Ionicons name="search" size={20} color={colors.textMuted} style={styles.searchIcon} />
              <TextInput 
                style={styles.searchInput}
                placeholder="Search specialty or doctor name..."
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>

            <Text style={styles.sectionTitle}>Available Now</Text>
            {mockDoctors.map(doc => (
              <Card key={doc.id} style={styles.docCard}>
                <View style={styles.docHeader}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{doc.name.charAt(4)}</Text>
                    {doc.status === 'AVAILABLE' && <View style={styles.onlineDot} />}
                  </View>
                  <View style={styles.docInfo}>
                    <Text style={styles.docName}>{doc.name}</Text>
                    <Text style={styles.docSpecialty}>{doc.specialty}</Text>
                  </View>
                  <View style={styles.ratingBadge}>
                    <Ionicons name="star" size={12} color="#FFF" />
                    <Text style={styles.ratingText}>{doc.rating}</Text>
                  </View>
                </View>

                <View style={styles.docDetailsRow}>
                  <Text style={styles.detailText}><Ionicons name="time-outline" /> {doc.experience}</Text>
                  <Text style={styles.detailText}>•</Text>
                  <Text style={styles.detailText}><Ionicons name="chatbubble-outline" /> {doc.languages}</Text>
                </View>

                <Divider style={styles.divider} />

                <View style={styles.docActions}>
                  <Text style={styles.feeText}>₹{doc.fee}/consult</Text>
                  <PrimaryButton 
                    title={doc.status === 'AVAILABLE' ? 'Call Now' : 'Schedule'} 
                    disabled={doc.status !== 'AVAILABLE'}
                    onPress={() => handleCall(doc.name, doc.fee)} 
                    style={styles.callBtn}
                    fullWidth={false}
                  />
                </View>
              </Card>
            ))}
          </>
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="call-outline" size={48} color={colors.textMuted} />
            <Text style={styles.emptyText}>No past consultations found.</Text>
          </View>
        )}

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
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.lg,
  },
  searchIcon: {
    marginRight: spacing.sm,
  },
  searchInput: {
    flex: 1,
    height: 48,
    ...typography.bodyMedium,
    color: colors.text,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.md,
  },
  docCard: {
    marginBottom: spacing.md,
    padding: spacing.md,
  },
  docHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
    position: 'relative',
  },
  avatarText: {
    ...typography.h3,
    color: colors.primary,
  },
  onlineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.success,
    position: 'absolute',
    bottom: 0,
    right: 0,
    borderWidth: 2,
    borderColor: '#FFF',
  },
  docInfo: {
    flex: 1,
  },
  docName: {
    ...typography.bodyMedium,
    color: colors.text,
    fontWeight: '600',
    marginBottom: 2,
  },
  docSpecialty: {
    ...typography.bodySmall,
    color: colors.textSecondary,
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
  docDetailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  detailText: {
    ...typography.caption,
    color: colors.textMuted,
  },
  divider: {
    marginVertical: spacing.md,
  },
  docActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  feeText: {
    ...typography.bodyLarge,
    color: colors.text,
    fontWeight: '700',
  },
  callBtn: {
    height: 36,
    paddingHorizontal: spacing.xl,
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
