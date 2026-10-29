import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, palette, spacing, radius, fontSizes } from '@/theme';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalItems?: number;
  pageSize?: number;
  style?: any;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  totalItems,
  pageSize = 10,
  style,
}) => {
  if (totalPages <= 1) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = totalItems ? Math.min(currentPage * pageSize, totalItems) : currentPage * pageSize;

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      let start = Math.max(1, currentPage - 1);
      let end = Math.min(totalPages, start + 2);

      if (end === totalPages) {
        start = Math.max(1, end - 2);
      }

      if (start > 1) {
        pages.push(1);
        if (start > 2) pages.push('...');
      }

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      if (end < totalPages) {
        if (end < totalPages - 1) pages.push('...');
        pages.push(totalPages);
      }
    }
    return pages;
  };

  return (
    <View style={[styles.container, style]}>
      {totalItems !== undefined && (
        <Text style={styles.infoText}>
          Showing {startItem}-{endItem} of {totalItems}
        </Text>
      )}

      <View style={styles.controlsRow}>
        <TouchableOpacity
          style={[styles.arrowButton, currentPage === 1 && styles.disabledButton]}
          onPress={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          activeOpacity={0.7}
        >
          <Ionicons
            name="chevron-back"
            size={18}
            color={currentPage === 1 ? palette.neutral[300] : colors.primary}
          />
        </TouchableOpacity>

        <View style={styles.pagesRow}>
          {getPageNumbers().map((page, index) => {
            if (typeof page === 'string') {
              return (
                <Text key={`ellipsis-${index}`} style={styles.ellipsis}>
                  {page}
                </Text>
              );
            }

            const isActive = page === currentPage;
            return (
              <TouchableOpacity
                key={`page-${page}`}
                style={[styles.pageChip, isActive && styles.activeChip]}
                onPress={() => onPageChange(page)}
                activeOpacity={0.7}
              >
                <Text style={[styles.pageText, isActive && styles.activePageText]}>
                  {page}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          style={[styles.arrowButton, currentPage === totalPages && styles.disabledButton]}
          onPress={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          activeOpacity={0.7}
        >
          <Ionicons
            name="chevron-forward"
            size={18}
            color={currentPage === totalPages ? palette.neutral[300] : colors.primary}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  infoText: {
    fontSize: fontSizes.xs,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  arrowButton: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  disabledButton: {
    backgroundColor: colors.background,
    borderColor: palette.neutral[100],
  },
  pagesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.xs,
  },
  pageChip: {
    minWidth: 34,
    height: 34,
    paddingHorizontal: spacing.xs,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeChip: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  pageText: {
    fontSize: fontSizes.sm,
    fontWeight: '600',
    color: colors.text,
  },
  activePageText: {
    color: colors.surface,
  },
  ellipsis: {
    fontSize: fontSizes.sm,
    color: colors.textMuted,
    paddingHorizontal: 2,
  },
});
