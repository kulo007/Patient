import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer, BackHeader, Card, PrimaryButton, Divider, StatusBadge, ConfirmationModal, PopupType } from '@/components/common';
import { colors, typography, spacing, radius } from '@/theme';

const mockMedicines = [
  { id: '1', name: 'Paracetamol', strength: '500mg', price: 35, qty: 10, isPrescriptionRequired: false },
  { id: '2', name: 'Azithromycin', strength: '250mg', price: 120, qty: 5, isPrescriptionRequired: true },
];

const mockOrders = [
  { id: 'ORD-1234', date: '29 Sep 2026', total: 155, status: 'Out for Delivery', items: 2 },
];

export default function PharmacyDeliveryScreen() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'ORDER' | 'HISTORY'>('ORDER');
  const [searchQuery, setSearchQuery] = useState('');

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

  const handleUploadPrescription = () => {
    setPopupConfig({
      visible: true,
      title: 'Upload Prescription',
      message: 'Select camera or gallery to upload your prescription.',
      type: 'permission',
    });
  };

  const handleCheckout = () => {
    setPopupConfig({
      visible: true,
      title: 'Proceed to Checkout',
      message: 'Proceeding to checkout with 2 selected items.',
      type: 'confirm',
    });
  };

  return (
    <ScreenContainer padding="none">
      <BackHeader title="Pharmacy Delivery" onBackPress={() => router.back()} />
      
      <View style={styles.tabContainer}>
        <TouchableOpacity style={[styles.tab, activeTab === 'ORDER' && styles.activeTab]} onPress={() => setActiveTab('ORDER')}>
          <Text style={[styles.tabText, activeTab === 'ORDER' && styles.activeTabText]}>Order Medicines</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, activeTab === 'HISTORY' && styles.activeTab]} onPress={() => setActiveTab('HISTORY')}>
          <Text style={[styles.tabText, activeTab === 'HISTORY' && styles.activeTabText]}>My Orders</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {activeTab === 'ORDER' ? (
          <>
            <View style={styles.searchContainer}>
              <Ionicons name="search" size={20} color={colors.textMuted} style={styles.searchIcon} />
              <TextInput 
                style={styles.searchInput}
                placeholder="Search for medicines..."
                value={searchQuery}
                onChangeText={setSearchQuery}
              />
            </View>

            <TouchableOpacity style={styles.uploadCard} onPress={handleUploadPrescription}>
              <Ionicons name="document-text-outline" size={24} color={colors.primary} />
              <View style={styles.uploadTextContainer}>
                <Text style={styles.uploadTitle}>Have a Prescription?</Text>
                <Text style={styles.uploadDesc}>Upload it and we will arrange the medicines for you.</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.primary} />
            </TouchableOpacity>

            <Text style={styles.sectionTitle}>Your Cart</Text>
            {mockMedicines.map(med => (
              <Card key={med.id} style={styles.cartItem}>
                <View style={styles.cartItemInfo}>
                  <Text style={styles.medName}>{med.name}</Text>
                  <Text style={styles.medStrength}>{med.strength} • Strip of {med.qty}</Text>
                  {med.isPrescriptionRequired && <Text style={styles.rxRequired}>Rx Required</Text>}
                  <Text style={styles.medPrice}>₹{med.price}</Text>
                </View>
                <View style={styles.qtyControl}>
                  <TouchableOpacity style={styles.qtyBtn}><Text style={styles.qtyBtnText}>-</Text></TouchableOpacity>
                  <Text style={styles.qtyText}>1</Text>
                  <TouchableOpacity style={styles.qtyBtn}><Text style={styles.qtyBtnText}>+</Text></TouchableOpacity>
                </View>
              </Card>
            ))}

            <View style={styles.billSummary}>
              <View style={styles.billRow}><Text style={styles.billLabel}>Item Total</Text><Text style={styles.billValue}>₹155</Text></View>
              <View style={styles.billRow}><Text style={styles.billLabel}>Delivery Fee</Text><Text style={styles.billValue}>₹40</Text></View>
              <View style={styles.billRow}><Text style={styles.billLabel}>Discount</Text><Text style={[styles.billValue, {color: colors.success}]}>-₹20</Text></View>
              <Divider style={styles.divider} />
              <View style={styles.billRow}><Text style={styles.billTotal}>To Pay</Text><Text style={styles.billTotal}>₹175</Text></View>
            </View>

            <PrimaryButton title="Proceed to Checkout" onPress={handleCheckout} style={styles.checkoutBtn} />
          </>
        ) : (
          <>
            {mockOrders.map(order => (
              <Card key={order.id} style={styles.orderCard}>
                <View style={styles.orderHeader}>
                  <Text style={styles.orderId}>{order.id}</Text>
                  <StatusBadge variant="info" label={order.status} />
                </View>
                <Text style={styles.orderDate}>{order.date} • {order.items} Items</Text>
                <Text style={styles.orderTotal}>Total: ₹{order.total}</Text>
                <View style={styles.orderActions}>
                  <TouchableOpacity
                    style={styles.actionLink}
                    onPress={() =>
                      setPopupConfig({
                        visible: true,
                        title: 'Track Order',
                        message: `Tracking status for order ${order.id}... Package is currently out for delivery.`,
                        type: 'info',
                      })
                    }
                  >
                    <Text style={styles.actionLinkText}>Track Order</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionLink}
                    onPress={() =>
                      setPopupConfig({
                        visible: true,
                        title: 'Reorder Medicines',
                        message: `Items from ${order.id} have been re-added to your cart.`,
                        type: 'success',
                      })
                    }
                  >
                    <Text style={styles.actionLinkText}>Reorder</Text>
                  </TouchableOpacity>
                </View>
              </Card>
            ))}
          </>
        )}

      </ScrollView>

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
  uploadCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.xl,
  },
  uploadTextContainer: {
    flex: 1,
    marginLeft: spacing.sm,
  },
  uploadTitle: {
    ...typography.bodyMedium,
    color: colors.primary,
    fontWeight: '700',
  },
  uploadDesc: {
    ...typography.caption,
    color: colors.primary,
    opacity: 0.8,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.md,
  },
  cartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
    padding: spacing.md,
  },
  cartItemInfo: {
    flex: 1,
  },
  medName: {
    ...typography.bodyMedium,
    color: colors.text,
    fontWeight: '600',
  },
  medStrength: {
    ...typography.caption,
    color: colors.textSecondary,
  },
  rxRequired: {
    ...typography.caption,
    color: colors.error,
    fontWeight: '600',
    marginTop: 2,
  },
  medPrice: {
    ...typography.bodyMedium,
    color: colors.text,
    fontWeight: '700',
    marginTop: spacing.xs,
  },
  qtyControl: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceSecondary,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  qtyBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  qtyBtnText: {
    ...typography.bodyLarge,
    color: colors.primary,
  },
  qtyText: {
    ...typography.bodyMedium,
    fontWeight: '600',
    color: colors.text,
    paddingHorizontal: spacing.xs,
  },
  billSummary: {
    backgroundColor: colors.surface,
    padding: spacing.lg,
    borderRadius: radius.md,
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  billLabel: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  billValue: {
    ...typography.bodySmall,
    color: colors.text,
    fontWeight: '500',
  },
  divider: {
    marginVertical: spacing.sm,
  },
  billTotal: {
    ...typography.bodyMedium,
    color: colors.text,
    fontWeight: '700',
  },
  checkoutBtn: {
    marginTop: spacing.md,
  },
  orderCard: {
    marginBottom: spacing.md,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xs,
  },
  orderId: {
    ...typography.bodyMedium,
    fontWeight: '700',
    color: colors.text,
  },
  orderDate: {
    ...typography.caption,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  orderTotal: {
    ...typography.bodyMedium,
    color: colors.text,
    fontWeight: '600',
  },
  orderActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.lg,
    marginTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.md,
  },
  actionLink: {
    paddingVertical: spacing.xs,
  },
  actionLinkText: {
    ...typography.bodySmall,
    color: colors.primary,
    fontWeight: '600',
  },
});
