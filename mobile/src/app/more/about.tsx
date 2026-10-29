import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer, BackHeader, Card, Divider, ConfirmationModal } from '@/components/common';
import { colors, typography, spacing, radius } from '@/theme';

export default function AboutScreen() {
  const router = useRouter();
  const [activeModal, setActiveModal] = useState<string | null>(null);

  const handleLink = (title: string) => {
    setActiveModal(title);
  };

  const LinkRow = ({ title, icon, isExternal = false }: any) => (
    <TouchableOpacity style={styles.linkRow} onPress={() => handleLink(title)}>
      <View style={styles.linkIconBg}>
        <Ionicons name={icon} size={20} color={colors.primary} />
      </View>
      <Text style={styles.linkText}>{title}</Text>
      <Ionicons name={isExternal ? "open-outline" : "chevron-forward"} size={18} color={colors.textMuted} />
    </TouchableOpacity>
  );

  return (
    <ScreenContainer padding="none">
      <BackHeader title="About" onBackPress={() => router.back()} />
      
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <View style={styles.headerSection}>
          <View style={styles.logoPlaceholder}>
            <Ionicons name="medical" size={40} color={colors.primary} />
          </View>
          <Text style={styles.appName}>PatientCare App</Text>
          <Text style={styles.versionText}>Version 1.0.0 (Build 45)</Text>
        </View>

        <Card style={styles.linksCard}>
          <LinkRow title="Terms & Conditions" icon="document-text-outline" />
          <Divider style={styles.divider} />
          <LinkRow title="Privacy Policy" icon="shield-checkmark-outline" />
          <Divider style={styles.divider} />
          <LinkRow title="Open Source Licenses" icon="code-slash-outline" />
          <Divider style={styles.divider} />
          <LinkRow title="Visit Website" icon="globe-outline" isExternal />
        </Card>

        <Text style={styles.socialTitle}>Connect with us</Text>
        <View style={styles.socialRow}>
          <TouchableOpacity style={styles.socialBtn} onPress={() => handleLink('Facebook')}>
            <Ionicons name="logo-facebook" size={24} color="#1877F2" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.socialBtn} onPress={() => handleLink('Twitter')}>
            <Ionicons name="logo-twitter" size={24} color="#1DA1F2" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.socialBtn} onPress={() => handleLink('Instagram')}>
            <Ionicons name="logo-instagram" size={24} color="#E4405F" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.socialBtn} onPress={() => handleLink('LinkedIn')}>
            <Ionicons name="logo-linkedin" size={24} color="#0A66C2" />
          </TouchableOpacity>
        </View>

        <View style={styles.footerSection}>
          <Text style={styles.footerText}>© 2026 Healthcare Technologies Pvt Ltd.</Text>
          <Text style={styles.footerText}>All Rights Reserved.</Text>
        </View>

      </ScrollView>

      <ConfirmationModal
        visible={!!activeModal}
        type="info"
        title={activeModal || ''}
        message={`Opening ${activeModal}...`}
        buttonText="Close"
        onConfirm={() => setActiveModal(null)}
        onClose={() => setActiveModal(null)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing['4xl'],
  },
  headerSection: {
    alignItems: 'center',
    marginVertical: spacing['2xl'],
  },
  logoPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 20,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  appName: {
    ...typography.h3,
    color: colors.text,
    marginBottom: 4,
  },
  versionText: {
    ...typography.caption,
    color: colors.textMuted,
  },
  linksCard: {
    padding: 0,
    marginBottom: spacing['2xl'],
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },
  linkIconBg: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.surfaceSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  linkText: {
    ...typography.bodyMedium,
    color: colors.text,
    flex: 1,
    fontWeight: '500',
  },
  divider: {
    marginHorizontal: spacing.md,
  },
  socialTitle: {
    ...typography.bodyMedium,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  socialRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.lg,
    marginBottom: spacing['3xl'],
  },
  socialBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  footerSection: {
    alignItems: 'center',
    opacity: 0.6,
  },
  footerText: {
    ...typography.caption,
    color: colors.textMuted,
    lineHeight: 18,
  },
});
