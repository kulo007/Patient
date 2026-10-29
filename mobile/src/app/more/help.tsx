import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer, BackHeader, Card, Divider, ConfirmationModal, PopupType } from '@/components/common';
import { colors, typography, spacing, radius } from '@/theme';

const faqs = [
  { q: "How do I link my ABHA ID?", a: "Go to the More tab, select ABHA Health ID, and follow the OTP verification process." },
  { q: "How can I cancel an appointment?", a: "Go to your upcoming visits, tap the appointment, and select 'Cancel'. Refunds will be processed within 5-7 working days." },
  { q: "Are my medical records safe?", a: "Yes, all data is encrypted and strictly follows ABDM data privacy guidelines." },
];

export default function HelpSupportScreen() {
  const router = useRouter();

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

  const handleContact = (method: string) => {
    setPopupConfig({
      visible: true,
      title: 'Contact Support',
      message: `Opening ${method}...`,
      type: 'info',
    });
  };

  return (
    <ScreenContainer padding="none">
      <BackHeader title="Help & Support" onBackPress={() => router.back()} />
      
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <Text style={styles.greetingTitle}>Hi, how can we help you?</Text>
        
        <View style={styles.contactRow}>
          <TouchableOpacity style={styles.contactBtn} onPress={() => handleContact('Phone Dialer')}>
            <View style={[styles.contactIconBg, { backgroundColor: '#E0F2FE' }]}>
              <Ionicons name="call-outline" size={24} color="#0284C7" />
            </View>
            <Text style={styles.contactText}>Call Us</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.contactBtn} onPress={() => handleContact('Email Client')}>
            <View style={[styles.contactIconBg, { backgroundColor: '#FEF3C7' }]}>
              <Ionicons name="mail-outline" size={24} color="#D97706" />
            </View>
            <Text style={styles.contactText}>Email</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.contactBtn} onPress={() => handleContact('WhatsApp')}>
            <View style={[styles.contactIconBg, { backgroundColor: '#DCFCE7' }]}>
              <Ionicons name="logo-whatsapp" size={24} color="#16A34A" />
            </View>
            <Text style={styles.contactText}>WhatsApp</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
        <Card style={styles.faqCard}>
          {faqs.map((faq, index) => (
            <React.Fragment key={index}>
              <TouchableOpacity
                style={styles.faqItem}
                onPress={() =>
                  setPopupConfig({
                    visible: true,
                    title: faq.q,
                    message: faq.a,
                    type: 'info',
                  })
                }
              >
                <View style={styles.faqInfo}>
                  <Text style={styles.faqQ}>{faq.q}</Text>
                  <Text style={styles.faqA} numberOfLines={2}>{faq.a}</Text>
                </View>
                <Ionicons name="chevron-down" size={20} color={colors.textMuted} />
              </TouchableOpacity>
              {index < faqs.length - 1 && <Divider style={styles.divider} />}
            </React.Fragment>
          ))}
        </Card>

        <TouchableOpacity
          style={styles.ticketBtn}
          onPress={() =>
            setPopupConfig({
              visible: true,
              title: 'Support Ticket',
              message: 'Support ticket request submitted. Our care team will respond shortly.',
              type: 'info',
            })
          }
        >
          <Ionicons name="ticket-outline" size={20} color={colors.primary} />
          <Text style={styles.ticketBtnText}>Raise a Support Ticket</Text>
        </TouchableOpacity>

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
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing['4xl'],
  },
  greetingTitle: {
    ...typography.h3,
    color: colors.text,
    marginBottom: spacing.xl,
    marginTop: spacing.md,
  },
  contactRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing['2xl'],
  },
  contactBtn: {
    alignItems: 'center',
    width: '30%',
  },
  contactIconBg: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  contactText: {
    ...typography.bodySmall,
    color: colors.text,
    fontWeight: '500',
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.md,
  },
  faqCard: {
    padding: 0,
    marginBottom: spacing.xl,
  },
  faqItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
  },
  faqInfo: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  faqQ: {
    ...typography.bodyMedium,
    color: colors.text,
    fontWeight: '600',
    marginBottom: 4,
  },
  faqA: {
    ...typography.caption,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  divider: {
    marginHorizontal: spacing.md,
  },
  ticketBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  ticketBtnText: {
    ...typography.bodyMedium,
    color: colors.primary,
    fontWeight: '600',
  },
});
