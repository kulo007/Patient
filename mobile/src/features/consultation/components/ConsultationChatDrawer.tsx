import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BottomSheet, PrimaryButton } from '@/components/common';
import { ChatMessage } from '../types/consultation.types';
import { colors, typography, spacing, radius } from '@/theme';

export interface ConsultationChatDrawerProps {
  visible: boolean;
  onClose: () => void;
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  onShareRecord: (title: string) => void;
}

export const ConsultationChatDrawer: React.FC<ConsultationChatDrawerProps> = ({
  visible,
  onClose,
  messages,
  onSendMessage,
  onShareRecord,
}) => {
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (input.trim()) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title="Consultation Chat & Records">
      <View style={styles.container}>
        <ScrollView style={styles.messageList} contentContainerStyle={styles.scrollContent}>
          {messages.map((m) => (
            <View
              key={m.id}
              style={[
                styles.bubble,
                m.isDoctor ? styles.doctorBubble : styles.myBubble,
              ]}
            >
              <Text style={styles.senderName}>{m.senderName}</Text>
              <Text style={styles.messageText}>{m.message}</Text>
              <Text style={styles.timestamp}>{m.timestamp}</Text>
            </View>
          ))}
        </ScrollView>

        <View style={styles.quickAttachRow}>
          <TouchableOpacity
            onPress={() => onShareRecord('Lab_Blood_Panel_Sep2026.pdf')}
            style={styles.attachChip}
          >
            <Ionicons name="attach" size={16} color={colors.primary} />
            <Text style={styles.attachText}>Attach Blood Panel PDF</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder="Type message to doctor..."
            placeholderTextColor={colors.textMuted}
          />
          <TouchableOpacity onPress={handleSend} style={styles.sendButton}>
            <Ionicons name="send" size={18} color={colors.textInverse} />
          </TouchableOpacity>
        </View>
      </View>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 380,
    justifyContent: 'space-between',
  },
  messageList: {
    flex: 1,
  },
  scrollContent: {
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  bubble: {
    maxWidth: '82%',
    padding: spacing.md,
    borderRadius: radius.md,
  },
  doctorBubble: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surfaceSecondary,
  },
  myBubble: {
    alignSelf: 'flex-end',
    backgroundColor: colors.primaryLight,
  },
  senderName: {
    ...typography.caption,
    fontSize: 10,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 2,
  },
  messageText: {
    ...typography.bodyMedium,
    color: colors.text,
  },
  timestamp: {
    ...typography.caption,
    fontSize: 9,
    color: colors.textMuted,
    alignSelf: 'flex-end',
    marginTop: 4,
  },
  quickAttachRow: {
    paddingVertical: spacing.xs,
  },
  attachChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    alignSelf: 'flex-start',
  },
  attachText: {
    ...typography.caption,
    fontWeight: '600',
    color: colors.primary,
    marginLeft: 4,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  input: {
    flex: 1,
    height: 44,
    backgroundColor: colors.surfaceSecondary,
    borderRadius: radius.lg,
    paddingHorizontal: spacing.md,
    ...typography.bodyMedium,
    color: colors.text,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
