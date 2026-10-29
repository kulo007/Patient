import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer, BackHeader, Card, EmptyState, StatusBadge, Divider, ListFooterLoader, ConfirmationModal, PopupType } from '@/components/common';
import { useInfiniteList } from '@/hooks/useInfiniteList';
import { colors, typography, spacing, radius } from '@/theme';

type PaymentStatus = 'ALL' | 'SUCCESS' | 'FAILED' | 'REFUNDED';
type ServiceType = 'Consultation' | 'Pharmacy' | 'Diagnostic' | 'Blood Bank';

interface PaymentTransaction {
  id: string;
  transactionId: string;
  date: string;
  amount: number;
  service: ServiceType;
  providerName: string;
  status: 'SUCCESS' | 'FAILED' | 'REFUNDED';
  paymentMode: 'UPI' | 'Card' | 'Wallet';
}

const mockTransactions: PaymentTransaction[] = [
  {
    id: '1',
    transactionId: 'TXN9087654321',
    date: '28 Sep 2026, 14:30',
    amount: 500,
    service: 'Consultation',
    providerName: 'Dr. Sarah Smith',
    status: 'SUCCESS',
    paymentMode: 'UPI',
  },
  {
    id: '2',
    transactionId: 'TXN9087654322',
    date: '25 Sep 2026, 09:15',
    amount: 1250,
    service: 'Pharmacy',
    providerName: 'Apollo Pharmacy',
    status: 'SUCCESS',
    paymentMode: 'Card',
  },
  {
    id: '3',
    transactionId: 'TXN9087654323',
    date: '10 Aug 2026, 11:00',
    amount: 800,
    service: 'Diagnostic',
    providerName: 'Max Labs',
    status: 'REFUNDED',
    paymentMode: 'Wallet',
  },
  {
    id: '4',
    transactionId: 'TXN9087654324',
    date: '05 Aug 2026, 16:45',
    amount: 300,
    service: 'Consultation',
    providerName: 'Dr. Anil Kumar',
    status: 'FAILED',
    paymentMode: 'UPI',
  },
];

export default function PaymentHistoryScreen() {
  const router = useRouter();
  const [filter, setFilter] = useState<PaymentStatus>('ALL');

  const fetchPaymentsBatch = useCallback(async (page: number, limit: number) => {
    await new Promise((res) => setTimeout(res, 300));
    const filtered = mockTransactions.filter((t) => filter === 'ALL' || t.status === filter);
    const start = (page - 1) * limit;
    const items = filtered.slice(start, start + limit);
    return {
      items,
      total: filtered.length,
      hasMore: start + limit < filtered.length,
    };
  }, [filter]);

  const {
    data: transactions,
    isLoadingMore,
    isRefreshing,
    hasMore,
    loadMoreError,
    loadMore,
    refresh,
    reset,
  } = useInfiniteList<PaymentTransaction>({
    fetchPage: fetchPaymentsBatch,
    limit: 15,
  });

  useEffect(() => {
    reset();
  }, [filter, reset]);

  const getStatusVariant = (status: 'SUCCESS' | 'FAILED' | 'REFUNDED') => {
    switch (status) {
      case 'SUCCESS': return 'success';
      case 'FAILED': return 'error';
      case 'REFUNDED': return 'warning';
      default: return 'neutral';
    }
  };

  const [popupConfig, setPopupConfig] = useState<{
    visible: boolean;
    title: string;
    message: string;
    type?: PopupType;
  }>({
    visible: false,
    title: '',
    message: '',
  });

  const closePopup = () => setPopupConfig((prev) => ({ ...prev, visible: false }));

  const handleDownloadInvoice = (txnId: string) => {
    setPopupConfig({
      visible: true,
      title: 'Invoice Download',
      message: `Invoice for ${txnId} downloaded successfully.`,
      type: 'success',
    });
  };

  const handleReportIssue = (txnId: string) => {
    setPopupConfig({
      visible: true,
      title: 'Support Ticket Created',
      message: `Support ticket created for transaction ${txnId}. Our billing team will contact you shortly.`,
      type: 'info',
    });
  };

  const renderFilterHeader = () => (
    <View style={styles.filterContainer}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
        {(['ALL', 'SUCCESS', 'FAILED', 'REFUNDED'] as PaymentStatus[]).map((f) => (
          <TouchableOpacity 
            key={f} 
            style={[styles.filterChip, filter === f && styles.filterChipActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterChipText, filter === f && styles.filterChipTextActive]}>
              {f}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  return (
    <ScreenContainer padding="none">
      <BackHeader title="Payment History" onBackPress={() => router.back()} />
      
      {renderFilterHeader()}

      <FlatList
        data={transactions}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onEndReachedThreshold={0.3}
        onEndReached={loadMore}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <EmptyState 
              icon="receipt-outline" 
              title="No Transactions Found" 
              message={`You have no ${filter !== 'ALL' ? filter.toLowerCase() : ''} payments.`} 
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
        renderItem={({ item: txn }) => (
          <Card key={txn.id} style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.serviceIconContainer}>
                <Ionicons 
                  name={
                    (txn.service === 'Consultation' ? 'pulse-outline' : 
                    txn.service === 'Pharmacy' ? 'medkit-outline' : 
                    txn.service === 'Diagnostic' ? 'flask-outline' : 'water-outline') as any
                  } 
                  size={20} 
                  color={colors.primary} 
                />
              </View>
              <View style={styles.headerInfo}>
                <Text style={styles.serviceText}>{txn.service}</Text>
                <Text style={styles.providerText}>{txn.providerName}</Text>
              </View>
              <Text style={styles.amountText}>₹{txn.amount}</Text>
            </View>

            <Divider style={styles.divider} />

            <View style={styles.detailsGrid}>
              <View style={styles.detailCol}>
                <Text style={styles.detailLabel}>Date</Text>
                <Text style={styles.detailValue}>{txn.date}</Text>
              </View>
              <View style={styles.detailCol}>
                <Text style={styles.detailLabel}>Transaction ID</Text>
                <Text style={styles.detailValue}>{txn.transactionId}</Text>
              </View>
              <View style={styles.detailCol}>
                <Text style={styles.detailLabel}>Payment Mode</Text>
                <Text style={styles.detailValue}>{txn.paymentMode}</Text>
              </View>
              <View style={styles.detailCol}>
                <Text style={styles.detailLabel}>Status</Text>
                <StatusBadge variant={getStatusVariant(txn.status)} label={txn.status} />
              </View>
            </View>

            <View style={styles.cardActions}>
              {txn.status === 'SUCCESS' && (
                <TouchableOpacity style={styles.actionBtn} onPress={() => handleDownloadInvoice(txn.transactionId)}>
                  <Ionicons name="document-text-outline" size={16} color={colors.primary} />
                  <Text style={styles.actionBtnText}>Invoice</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity style={styles.actionBtn} onPress={() => handleReportIssue(txn.transactionId)}>
                <Ionicons name="help-circle-outline" size={16} color={colors.textSecondary} />
                <Text style={[styles.actionBtnText, { color: colors.textSecondary }]}>Help</Text>
              </TouchableOpacity>
            </View>
          </Card>
        )}
      />

      <ConfirmationModal
        visible={popupConfig.visible}
        type={popupConfig.type}
        title={popupConfig.title}
        message={popupConfig.message}
        onConfirm={closePopup}
        onClose={closePopup}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  filterContainer: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.surface,
  },
  filterScroll: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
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
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterChipText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  filterChipTextActive: {
    color: colors.textInverse,
  },
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing['4xl'],
  },
  emptyContainer: {
    marginTop: spacing['3xl'],
  },
  card: {
    marginBottom: spacing.md,
    padding: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  serviceIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },
  headerInfo: {
    flex: 1,
  },
  serviceText: {
    ...typography.bodyMedium,
    color: colors.text,
    fontWeight: '600',
  },
  providerText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  amountText: {
    ...typography.h4,
    color: colors.text,
  },
  divider: {
    marginVertical: spacing.sm,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  detailCol: {
    width: '45%',
  },
  detailLabel: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: 4,
  },
  detailValue: {
    ...typography.bodySmall,
    color: colors.text,
    fontWeight: '500',
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionBtnText: {
    ...typography.bodySmall,
    fontWeight: '600',
    color: colors.primary,
  },
});
