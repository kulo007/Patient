import React, { useState, useCallback } from 'react';
import { View, FlatList, RefreshControl, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ScreenContainer,
  BackHeader,
  SearchBar,
  EmptyState,
  LoadingState,
  ErrorState,
  DoctorsListSkeleton,
  ListFooterLoader,
} from '@/components/common';
import { DoctorCard } from '@/features/doctors/components/DoctorCard';
import { DoctorFilterBar } from '@/features/doctors/components/DoctorFilterBar';
import { useDoctors } from '@/features/doctors/hooks/useDoctors';
import { spacing } from '@/theme';

export default function DoctorsListScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ query?: string; specialty?: string }>();

  const {
    doctors,
    searchQuery,
    setSearchQuery,
    selectedType,
    setSelectedType,
    selectedSpecialty,
    setSelectedSpecialty,
    availableSpecialties,
    isLoading,
    isLoadingMore,
    hasMore,
    error,
    loadMoreError,
    refresh,
    loadMore,
  } = useDoctors(params.query || '', params.specialty || null);

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refresh();
    } finally {
      setRefreshing(false);
    }
  }, [refresh]);

  return (
    <ScreenContainer padding="none">
      <BackHeader title="Find & Book Doctors" onBackPress={() => router.back()} />

      <View style={styles.searchSection}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search doctor name, specialty, or clinic..."
        />
      </View>

      <DoctorFilterBar
        selectedType={selectedType}
        onSelectType={setSelectedType}
        selectedSpecialty={selectedSpecialty}
        onSelectSpecialty={setSelectedSpecialty}
        availableSpecialties={availableSpecialties}
      />

      {isLoading ? (
        <DoctorsListSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={onRefresh} retryText="Retry Search" />
      ) : doctors.length === 0 ? (
        <EmptyState
          icon="search-outline"
          title="No Doctors Found"
          message="Try searching with a different specialty or keyword."
        />
      ) : (
        <FlatList
          data={doctors}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          onEndReachedThreshold={0.3}
          onEndReached={loadMore}
          ListFooterComponent={
            <ListFooterLoader
              isLoadingMore={isLoadingMore}
              hasMore={hasMore}
              error={loadMoreError}
              onRetry={loadMore}
            />
          }
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#05A970']} />
          }
          renderItem={({ item }) => (
            <DoctorCard
              doctor={item}
              onPressCard={() => router.push(`/doctors/${item.id}` as any)}
              onPressBook={() => router.push(`/doctors/booking/${item.id}` as any)}
            />
          )}
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  searchSection: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: spacing['4xl'],
  },
});
