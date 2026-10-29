import React, { useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import {
  ScreenContainer,
  AppHeader,
  BackHeader,
  PrimaryButton,
  SecondaryButton,
  AppInput,
  OTPInput,
  SearchBar,
  StatusBadge,
  Avatar,
  IconButton,
  Card,
  SectionHeader,
  LoadingState,
  ErrorState,
  EmptyState,
  ConfirmationModal,
  BottomSheet,
  Divider,
} from '@/components/common';
import { colors, typography, spacing } from '@/theme';

export default function ComponentDemoScreen() {
  const [searchValue, setSearchValue] = useState('');
  const [otpValue, setOtpValue] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [sheetVisible, setSheetVisible] = useState(false);

  return (
    <ScreenContainer padding="none">
      <BackHeader title="Component Library Demo" onBackPress={() => {}} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <SectionHeader title="Buttons" />
        <View style={styles.row}>
          <PrimaryButton title="Primary CTA" onPress={() => {}} style={styles.flex1} />
        </View>
        <View style={[styles.row, styles.marginTop]}>
          <SecondaryButton title="Secondary Action" onPress={() => {}} style={styles.flex1} />
        </View>

        <Divider marginVertical="lg" />

        <SectionHeader title="Inputs & Search" />
        <AppInput label="Phone Number" placeholder="Enter 10-digit number" />
        <AppInput label="Password" placeholder="Enter password" isPassword />
        <SearchBar value={searchValue} onChangeText={setSearchValue} onFilterPress={() => {}} />

        <Text style={styles.subLabel}>OTP Input:</Text>
        <OTPInput value={otpValue} onChangeText={setOtpValue} length={6} />

        <Divider marginVertical="lg" />

        <SectionHeader title="Badges & Avatars" />
        <View style={styles.rowWrap}>
          <StatusBadge label="Confirmed" variant="success" />
          <StatusBadge label="Pending" variant="warning" />
          <StatusBadge label="Cancelled" variant="error" />
          <StatusBadge label="Info" variant="info" />
        </View>

        <View style={[styles.rowWrap, styles.marginTop]}>
          <Avatar name="John Doe" size={40} />
          <Avatar name="Sarah Connor" size={48} />
          <IconButton name="notifications-outline" onPress={() => {}} />
        </View>

        <Divider marginVertical="lg" />

        <SectionHeader title="Cards & Surfaces" />
        <Card variant="elevated" onPress={() => {}}>
          <Text style={styles.cardTitle}>Elevated Interactive Card</Text>
          <Text style={styles.cardBody}>This is a reusable card surface with standard shadows.</Text>
        </Card>

        <Divider marginVertical="lg" />

        <SectionHeader title="Modals & Sheets" />
        <View style={styles.row}>
          <PrimaryButton title="Open Confirmation" onPress={() => setModalVisible(true)} style={styles.flex1} />
          <View style={{ width: spacing.md }} />
          <SecondaryButton title="Open Sheet" onPress={() => setSheetVisible(true)} style={styles.flex1} />
        </View>

        <Divider marginVertical="lg" />

        <SectionHeader title="States" />
        <LoadingState message="Fetching records..." />
        <EmptyState title="No Appointments Found" message="Book your first consultation today." />
        <ErrorState onRetry={() => {}} />

        <ConfirmationModal
          visible={modalVisible}
          title="Cancel Appointment?"
          message="Are you sure you want to cancel your queue token #14?"
          onConfirm={() => setModalVisible(false)}
          onCancel={() => setModalVisible(false)}
          isDanger
        />

        <BottomSheet visible={sheetVisible} onClose={() => setSheetVisible(false)} title="Quick Options">
          <Text style={styles.cardBody}>BottomSheet content rendered smoothly.</Text>
          <PrimaryButton title="Close" onPress={() => setSheetVisible(false)} style={styles.marginTop} />
        </BottomSheet>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: spacing.lg,
  },
  row: {
    flexDirection: 'row',
  },
  rowWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    alignItems: 'center',
  },
  marginTop: {
    marginTop: spacing.md,
  },
  flex1: {
    flex: 1,
  },
  subLabel: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginTop: spacing.md,
  },
  cardTitle: {
    ...typography.h4,
    color: colors.text,
  },
  cardBody: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
});
