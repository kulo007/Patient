import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer, BackHeader, Card, EmptyState, ListFooterLoader } from '@/components/common';
import { useInfiniteList } from '@/hooks/useInfiniteList';
import { colors, typography, spacing } from '@/theme';

type NotificationType = 'appointment' | 'medicine' | 'report' | 'payment' | 'offer' | 'system';

interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string; // ISO or readable
  isRead: boolean;
  route?: string;
}

const mockNotifications: AppNotification[] = [
  {
    id: '1',
    type: 'appointment',
    title: 'Upcoming Appointment',
    message: 'Your appointment with Dr. Sarah Smith is scheduled for Tomorrow at 10:30 AM.',
    timestamp: 'Just now',
    isRead: false,
    route: '/(main)/appointments',
  },
  {
    id: '2',
    type: 'report',
    title: 'Lab Report Ready',
    message: 'Your Complete Blood Count (CBC) report is now available in your Vault.',
    timestamp: '2 hours ago',
    isRead: false,
    route: '/(main)/vault',
  },
  {
    id: '3',
    type: 'medicine',
    title: 'Medicine Reminder',
    message: 'Time to take Paracetamol (500mg) - After meal.',
    timestamp: 'Yesterday',
    isRead: true,
  },
  {
    id: '4',
    type: 'payment',
    title: 'Payment Successful',
    message: 'Receipt for consultation with Dr. Anil Kumar (₹500) has been generated.',
    timestamp: '2 days ago',
    isRead: true,
    route: '/more/payments',
  },
];

const getNotificationIcon = (type: NotificationType) => {
  switch (type) {
    case 'appointment': return { name: 'calendar-outline', color: colors.primary };
    case 'medicine': return { name: 'medical-outline', color: colors.warning };
    case 'report': return { name: 'document-text-outline', color: colors.info };
    case 'payment': return { name: 'receipt-outline', color: colors.success };
    case 'offer': return { name: 'gift-outline', color: colors.secondary };
    case 'system':
    default: return { name: 'notifications-outline', color: colors.textSecondary };
  }
};

export default function NotificationsScreen() {
  const router = useRouter();

  const fetchNotificationPage = useCallback(async (page: number, limit: number) => {
    await new Promise((res) => setTimeout(res, 300));
    const start = (page - 1) * limit;
    const items = mockNotifications.slice(start, start + limit);
    return {
      items,
      total: mockNotifications.length,
      hasMore: start + limit < mockNotifications.length,
    };
  }, []);

  const {
    data: notifications,
    setData: setNotifications,
    isLoadingMore,
    isRefreshing,
    hasMore,
    loadMoreError,
    loadMore,
    refresh,
  } = useInfiniteList<AppNotification>({
    fetchPage: fetchNotificationPage,
    limit: 15,
  });

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const handleNotificationPress = (notif: AppNotification) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notif.id ? { ...n, isRead: true } : n))
    );
    if (notif.route) {
      router.push(notif.route as any);
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <ScreenContainer padding="none">
      <BackHeader 
        title="Notifications" 
        onBackPress={() => router.back()} 
        rightAction={
          unreadCount > 0 ? (
            <TouchableOpacity onPress={markAllRead}>
              <Text style={styles.headerAction}>Mark all read</Text>
            </TouchableOpacity>
          ) : null
        }
      />
      
      <FlatList
        data={notifications}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        onEndReachedThreshold={0.3}
        onEndReached={loadMore}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <EmptyState 
              icon="notifications-off-outline" 
              title="No Notifications" 
              message="You're all caught up! We'll notify you when there's an update." 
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
        renderItem={({ item: notif }) => {
          const iconData = getNotificationIcon(notif.type);
          return (
            <TouchableOpacity 
              onPress={() => handleNotificationPress(notif)}
              activeOpacity={0.7}
            >
              <Card style={[styles.notificationCard, !notif.isRead && styles.unreadCard]}>
                <View style={[styles.iconContainer, { backgroundColor: `${iconData.color}15` }]}>
                  <Ionicons name={iconData.name as any} size={24} color={iconData.color} />
                </View>
                <View style={styles.contentContainer}>
                  <View style={styles.titleRow}>
                    <Text style={[styles.title, !notif.isRead && styles.unreadText]}>{notif.title}</Text>
                    {!notif.isRead && <View style={styles.unreadDot} />}
                  </View>
                  <Text style={styles.message} numberOfLines={2}>{notif.message}</Text>
                  <Text style={styles.timestamp}>{notif.timestamp}</Text>
                </View>
              </Card>
            </TouchableOpacity>
          );
        }}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing['4xl'],
  },
  headerAction: {
    ...typography.bodyMedium,
    color: colors.primary,
    fontWeight: '600',
  },
  emptyContainer: {
    marginTop: spacing['3xl'],
  },
  notificationCard: {
    flexDirection: 'row',
    padding: spacing.md,
    marginBottom: spacing.md,
    backgroundColor: colors.surface,
  },
  unreadCard: {
    backgroundColor: '#F4F9F7',
    borderColor: colors.primaryLight,
    borderWidth: 1,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  contentContainer: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  title: {
    ...typography.bodyMedium,
    color: colors.text,
    fontWeight: '500',
  },
  unreadText: {
    fontWeight: '700',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
  },
  message: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
    lineHeight: 20,
  },
  timestamp: {
    ...typography.caption,
    color: colors.textMuted,
  },
});
