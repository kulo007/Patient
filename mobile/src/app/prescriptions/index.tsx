import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer, BackHeader, Card, EmptyState, StatusBadge, ListFooterLoader, ConfirmationModal } from '@/components/common';
import { useInfiniteList } from '@/hooks/useInfiniteList';
import { colors, typography, spacing } from '@/theme';

interface Prescription {
  id: string;
  doctorName: string;
  hospitalName: string;
  date: string;
  diagnosis: string;
  medicines: string[];
  type: 'Digital' | 'Uploaded';
}

const mockPrescriptions: Prescription[] = [
  {
    id: 'rx-101',
    doctorName: 'Dr. Sarah Smith',
    hospitalName: 'City General Hospital',
    date: '24 Sep 2026',
    diagnosis: 'Viral Fever & Cough',
    medicines: ['Paracetamol 500mg', 'Azithromycin 250mg', 'Cough Syrup'],
    type: 'Digital',
  },
  {
    id: 'rx-102',
    doctorName: 'Dr. Anil Kumar',
    hospitalName: 'Apollo Clinic',
    date: '10 Aug 2026',
    diagnosis: 'Routine Checkup',
    medicines: ['Vitamin C', 'Zinc Supplements'],
    type: 'Uploaded',
  },
];

export default function PrescriptionsScreen() {
  const router = useRouter();

  const fetchPrescriptionPage = useCallback(async (page: number, limit: number) => {
    await new Promise((res) => setTimeout(res, 300));
    const start = (page - 1) * limit;
    const items = mockPrescriptions.slice(start, start + limit);
    return {
      items,
      total: mockPrescriptions.length,
      hasMore: start + limit < mockPrescriptions.length,
    };
  }, []);

  const {
    data: prescriptions,
    isLoadingMore,
    isRefreshing,
    hasMore,
    loadMoreError,
    loadMore,
    refresh,
  } = useInfiniteList<Prescription>({
    fetchPage: fetchPrescriptionPage,
    limit: 15,
  });
  
  const [downloadSuccessModal, setDownloadSuccessModal] = useState(false);
  
  const handleDownload = (id: string) => {
    setDownloadSuccessModal(true);
  };

  const handleOrderMedicines = () => {
    router.push('/pharmacy/delivery' as any);
  };

  return (
    <ScreenContainer padding="none">
      <BackHeader title="My Prescriptions" onBackPress={() => router.back()} />
      
      <FlatList
        data={prescriptions}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onEndReachedThreshold={0.3}
        onEndReached={loadMore}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <EmptyState 
              icon="document-text-outline" 
              title="No Prescriptions" 
              message="Your digital prescriptions and uploaded records will appear here." 
            />
          </View>
        }
        ListFooterComponent={
          <ListFooterLoader
            isLoadingMore={isLoadingMore}
            hasMore={hasMore}
            error={loadMoreError}
            onRetry={loadMore}
          />
        }
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={refresh} colors={[colors.primary]} />
        }
        renderItem={({ item: rx }) => (
          <Card style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.headerLeft}>
                <Text style={styles.doctorName}>{rx.doctorName}</Text>
                <Text style={styles.hospitalName}>{rx.hospitalName}</Text>
              </View>
              <StatusBadge 
                variant={rx.type === 'Digital' ? 'success' : 'neutral'} 
                label={rx.type} 
              />
            </View>

            <View style={styles.detailsRow}>
              <View style={styles.detailItem}>
                <Ionicons name="calendar-outline" size={16} color={colors.textMuted} />
                <Text style={styles.detailText}>{rx.date}</Text>
              </View>
              <View style={styles.detailItem}>
                <Ionicons name="medical-outline" size={16} color={colors.textMuted} />
                <Text style={styles.detailText}>{rx.diagnosis}</Text>
              </View>
            </View>

            <View style={styles.medicineBox}>
              <Text style={styles.medicineBoxTitle}>Medicines Prescribed:</Text>
              {rx.medicines.map((med, idx) => (
                <Text key={idx} style={styles.medicineItem}>• {med}</Text>
              ))}
            </View>

            <View style={styles.cardActions}>
              <TouchableOpacity style={styles.actionBtn} onPress={() => handleDownload(rx.id)}>
                <Ionicons name="download-outline" size={18} color={colors.primary} />
                <Text style={styles.actionBtnText}>Download PDF</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionBtn, styles.orderBtn]} onPress={handleOrderMedicines}>
                <Ionicons name="bag-add-outline" size={18} color={colors.textInverse} />
                <Text style={[styles.actionBtnText, { color: colors.textInverse }]}>Order Medicines</Text>
              </TouchableOpacity>
            </View>
          </Card>
        )}
      />

      <ConfirmationModal
        visible={downloadSuccessModal}
        type="success"
        title="Prescription Download"
        message="Prescription PDF downloaded successfully."
        buttonText="Done"
        onConfirm={() => setDownloadSuccessModal(false)}
        onClose={() => setDownloadSuccessModal(false)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing['4xl'],
  },
  emptyContainer: {
    marginTop: spacing['3xl'],
  },
  card: {
    marginBottom: spacing.lg,
    padding: 0,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: spacing.md,
    backgroundColor: colors.surfaceSecondary,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerLeft: {
    flex: 1,
  },
  doctorName: {
    ...typography.h4,
    color: colors.text,
  },
  hospitalName: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  detailsRow: {
    flexDirection: 'row',
    padding: spacing.md,
    gap: spacing.lg,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  detailText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  medicineBox: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
  },
  medicineBoxTitle: {
    ...typography.bodySmall,
    fontWeight: '600',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  medicineItem: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  cardActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
  },
  orderBtn: {
    backgroundColor: colors.primary,
  },
  actionBtnText: {
    ...typography.bodyMedium,
    color: colors.primary,
    fontWeight: '600',
  },
});
