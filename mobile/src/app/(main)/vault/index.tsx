import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, Alert, RefreshControl, FlatList } from 'react-native';
import {
  ScreenContainer,
  AppHeader,
  SearchBar,
  SectionHeader,
  EmptyState,
  LoadingState,
  ErrorState,
  BottomSheet,
  PrimaryButton,
  SecondaryButton,
  VaultSkeleton,
  ListFooterLoader,
  ConfirmationModal,
} from '@/components/common';
import { VitalCard } from '@/features/vault/components/VitalCard';
import { HealthRecordCard } from '@/features/vault/components/HealthRecordCard';
import { RecordCategoryFilter } from '@/features/vault/components/RecordCategoryFilter';
import { useHealthVault } from '@/features/vault/hooks/useHealthVault';
import { HealthRecordItem } from '@/features/vault/mocks/vault.mock';
import { spacing } from '@/theme';
import { useUIStore } from '@/store/ui.store';

export default function VaultScreen() {
  const {
    vitals,
    records,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    isLoading,
    isLoadingMore,
    isRefreshing,
    hasMore,
    error,
    loadMoreError,
    loadMore,
    refetch,
    refresh,
  } = useHealthVault();

  const [selectedRecord, setSelectedRecord] = useState<HealthRecordItem | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  const showToast = useUIStore((state) => state.showToast);

  const handleUploadPress = () => {
    setUploadModalVisible(true);
  };

  const handleConfirmUpload = () => {
    setUploadModalVisible(false);
    showToast('Document uploaded successfully to your Health Vault.', 'success');
  };

  const handleDownloadPdf = () => {
    if (!selectedRecord) return;
    setIsDownloading(true);
    setTimeout(() => {
      setIsDownloading(false);
      const title = selectedRecord.title;
      setSelectedRecord(null);
      showToast(`Downloaded ${title} securely.`, 'success');
    }, 1200);
  };

  const renderHeader = () => (
    <View>
      {/* Patient Vitals Carousel */}
      <View style={styles.sectionMargin}>
        <SectionHeader title="Patient Health Vitals" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {vitals.map((v) => (
            <VitalCard key={v.id} vital={v} />
          ))}
        </ScrollView>
      </View>

      {/* Search & Category Filter */}
      <View style={styles.searchMargin}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search report name, doctor, or clinic..."
        />
      </View>

      <RecordCategoryFilter
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      <View style={styles.recordsHeader}>
        <SectionHeader title={`Documents (${records.length})`} />
      </View>
    </View>
  );

  return (
    <ScreenContainer padding="none">
      <AppHeader
        title="Health Vault & Records"
        rightAction={
          <SecondaryButton
            title="+ Upload"
            onPress={handleUploadPress}
            fullWidth={false}
            style={styles.uploadBtn}
          />
        }
      />

      {isLoading ? (
        <View style={styles.scrollContent}>
          {renderHeader()}
          <VaultSkeleton />
        </View>
      ) : error ? (
        <View style={styles.scrollContent}>
          {renderHeader()}
          <ErrorState message={error} onRetry={refetch} />
        </View>
      ) : (
        <FlatList
          data={records}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={renderHeader}
          onEndReachedThreshold={0.3}
          onEndReached={loadMore}
          ListEmptyComponent={
            <EmptyState
              icon="folder-open-outline"
              title="No Health Records Found"
              message="Upload lab reports or prescriptions to securely store them."
            />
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
            <RefreshControl refreshing={isRefreshing} onRefresh={refresh} />
          }
          renderItem={({ item }) => (
            <HealthRecordCard
              record={item}
              onPressView={() => setSelectedRecord(item)}
            />
          )}
        />
      )}

      {/* Record Preview Sheet */}
      {selectedRecord ? (
        <BottomSheet
          visible={Boolean(selectedRecord)}
          onClose={() => setSelectedRecord(null)}
          title={selectedRecord.title}
        >
          <View style={styles.previewContainer}>
            <SectionHeader title="Document Information" />
            <PrimaryButton
              title="Download PDF File"
              loading={isDownloading}
              onPress={handleDownloadPdf}
            />
          </View>
        </BottomSheet>
      ) : null}

      <ConfirmationModal
        visible={uploadModalVisible}
        type="permission"
        title="Upload Health Record"
        message="Select PDF or Image from your device storage or camera to upload to your ABHA Health Vault."
        confirmText="Upload File"
        cancelText="Cancel"
        iconName="cloud-upload-outline"
        onConfirm={handleConfirmUpload}
        onCancel={() => setUploadModalVisible(false)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: spacing['4xl'],
  },
  uploadBtn: {
    height: 36,
    paddingHorizontal: spacing.sm,
  },
  sectionMargin: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.md,
  },
  searchMargin: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.md,
  },
  recordsHeader: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.md,
  },
  previewContainer: {
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
});
