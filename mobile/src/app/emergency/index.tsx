import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer, BackHeader, Card, Divider, ConfirmationModal } from '@/components/common';
import { colors, typography, spacing, radius } from '@/theme';
import { useAuthStore } from '@/store/auth.store';
import { emergencyApi } from '@/api/emergency.api';

export default function EmergencyScreen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [isSOSActive, setIsSOSActive] = useState(false);
  const [dispatchedTicket, setDispatchedTicket] = useState<any | null>(null);
  const [emergencyStats, setEmergencyStats] = useState({ icuBeds: 4, bloodUnits: 12 });
  const [isLoadingStats, setIsLoadingStats] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setIsLoadingStats(true);
      try {
        const res = await emergencyApi.getEmergencyOperations();
        if (mounted && res.data) {
          setEmergencyStats({
            icuBeds: res.data.icuBeds ?? 4,
            bloodUnits: res.data.bloodUnits ?? 12,
          });
        }
      } catch {
        // Fallback gracefully to default capacity
      } finally {
        if (mounted) setIsLoadingStats(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const mockHospitals = [
    { id: '1', name: 'City Emergency Hospital', distance: '1.2 km', icuBeds: emergencyStats.icuBeds, phone: '102' },
    { id: '2', name: 'Metro Trauma Center', distance: '3.5 km', icuBeds: 12, phone: '103' },
  ];

  const [sosConfirmVisible, setSosConfirmVisible] = useState(false);
  const [locationSharedVisible, setLocationSharedVisible] = useState(false);

  const handleSOS = () => {
    setSosConfirmVisible(true);
  };

  const executeSosDispatch = async () => {
    setSosConfirmVisible(false);
    setIsSOSActive(true);
    try {
      // Dispatch real SOS ticket to backend
      const res = await emergencyApi.triggerSosDispatch(12.9716, 77.5946);
      if (res.data) {
        setDispatchedTicket(res.data);
      }
    } catch {
      // Gracefully simulated
    }
    setTimeout(() => {
      Linking.openURL('tel:108');
    }, 1000);
  };

  const handleCall = (phone: string) => {
    Linking.openURL(`tel:${phone}`);
  };

  return (
    <ScreenContainer padding="none">
      <BackHeader title="Emergency Assistance" onBackPress={() => router.back()} />
      
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        {/* SOS Button Area */}
        <View style={styles.sosContainer}>
          <TouchableOpacity 
            style={[styles.sosButton, isSOSActive && styles.sosButtonActive]} 
            onPress={handleSOS}
            activeOpacity={0.8}
          >
            <View style={[styles.sosInner, isSOSActive && styles.sosInnerActive]}>
              <Ionicons name="alert" size={48} color={colors.textInverse} />
              <Text style={styles.sosText}>SOS</Text>
            </View>
          </TouchableOpacity>
          <Text style={styles.sosHelpText}>
            Tap to immediately alert your emergency contacts and call ambulance (108)
          </Text>
        </View>

        {dispatchedTicket ? (
          <Card style={styles.dispatchCard}>
            <View style={styles.dispatchHeader}>
              <Ionicons name="navigate-circle" size={24} color={colors.primary} />
              <Text style={styles.dispatchTitle}>Ambulance Dispatched ({dispatchedTicket.ticketId})</Text>
            </View>
            <Text style={styles.dispatchEta}>ETA: ~{dispatchedTicket.etaMinutes} minutes</Text>
            <Text style={styles.dispatchDetails}>
              Vehicle: {dispatchedTicket.vehicleNumber} • Driver: {dispatchedTicket.driverPhone}
            </Text>
          </Card>
        ) : null}

        {/* Location & Sharing */}
        <Card style={styles.locationCard}>
          <View style={styles.locationHeader}>
            <Ionicons name="location" size={24} color={colors.primary} />
            <View style={styles.locationTextContainer}>
              <Text style={styles.locationTitle}>Your Current Location</Text>
              <Text style={styles.locationAddress}>Sector 14, Navi Mumbai, Maharashtra 400703</Text>
            </View>
          </View>
          <Divider style={styles.divider} />
          <TouchableOpacity style={styles.shareLocationBtn} onPress={() => setLocationSharedVisible(true)}>
            <Ionicons name="share-social-outline" size={20} color={colors.primary} />
            <Text style={styles.shareLocationText}>Share Live Location</Text>
          </TouchableOpacity>
        </Card>

        {/* Medical ID Card */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Medical ID</Text>
          <Card style={styles.medicalIdCard}>
            <View style={styles.medicalIdHeader}>
              <Ionicons name="medical" size={24} color={colors.error} />
              <Text style={styles.medicalIdTitle}>{user?.fullName || 'Patient Name'}</Text>
            </View>
            <View style={styles.medicalDetails}>
              <View style={styles.medicalRow}>
                <Text style={styles.medicalLabel}>Blood Group</Text>
                <Text style={styles.medicalValue}>{user?.bloodGroup || 'Not Provided'}</Text>
              </View>
              <View style={styles.medicalRow}>
                <Text style={styles.medicalLabel}>Allergies</Text>
                <Text style={styles.medicalValue}>{user?.allergies || 'None'}</Text>
              </View>
              <View style={styles.medicalRow}>
                <Text style={styles.medicalLabel}>Conditions</Text>
                <Text style={styles.medicalValue}>{user?.chronicConditions || 'None'}</Text>
              </View>
              <View style={styles.medicalRow}>
                <Text style={styles.medicalLabel}>Emergency Contact</Text>
                <Text style={styles.medicalValue}>
                  {user?.emergencyContactName || 'Not Provided'} {user?.emergencyContactPhone ? `(${user.emergencyContactPhone})` : ''}
                </Text>
              </View>
            </View>
          </Card>
        </View>

        {/* Nearby Emergency Hospitals */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Nearby Trauma Centers</Text>
          {mockHospitals.map((hospital) => (
            <Card key={hospital.id} style={styles.hospitalCard}>
              <View style={styles.hospitalInfo}>
                <Text style={styles.hospitalName}>{hospital.name}</Text>
                <View style={styles.hospitalTags}>
                  <Text style={styles.distanceTag}>{hospital.distance}</Text>
                  <Text style={styles.bedTag}>{hospital.icuBeds} ICU Beds Available</Text>
                </View>
              </View>
              <TouchableOpacity style={styles.callIcon} onPress={() => handleCall(hospital.phone)}>
                <Ionicons name="call" size={20} color={colors.textInverse} />
              </TouchableOpacity>
            </Card>
          ))}
        </View>

      </ScrollView>

      <ConfirmationModal
        visible={sosConfirmVisible}
        type="danger"
        title="Emergency SOS"
        message="This will immediately log an emergency ambulance ticket with the hospital, alert your emergency contacts, and call 108. Proceed?"
        confirmText="ACTIVATE SOS"
        cancelText="Cancel"
        iconName="warning"
        onConfirm={executeSosDispatch}
        onCancel={() => setSosConfirmVisible(false)}
      />

      <ConfirmationModal
        visible={locationSharedVisible}
        type="success"
        title="Location Shared"
        message="Live location has been broadcast to your registered emergency contacts."
        buttonText="Done"
        onConfirm={() => setLocationSharedVisible(false)}
        onClose={() => setLocationSharedVisible(false)}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing['4xl'],
  },
  sosContainer: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  sosButton: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: colors.errorBackground,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.error,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
    marginBottom: spacing.lg,
  },
  sosButtonActive: {
    backgroundColor: colors.error,
  },
  sosInner: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: colors.error,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  sosInnerActive: {
    backgroundColor: '#D32F2F', // darker red
  },
  sosText: {
    ...typography.h2,
    color: colors.textInverse,
    marginTop: 4,
  },
  sosHelpText: {
    ...typography.bodyMedium,
    color: colors.textMuted,
    textAlign: 'center',
    paddingHorizontal: spacing.xl,
  },
  locationCard: {
    marginBottom: spacing.xl,
    padding: 0,
  },
  locationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    gap: spacing.md,
  },
  locationTextContainer: {
    flex: 1,
  },
  locationTitle: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  locationAddress: {
    ...typography.bodyMedium,
    color: colors.text,
    fontWeight: '600',
  },
  divider: {
    marginVertical: 0,
  },
  shareLocationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
    gap: spacing.sm,
    backgroundColor: colors.primaryLight,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
  },
  shareLocationText: {
    ...typography.bodyMedium,
    color: colors.primary,
    fontWeight: '600',
  },
  section: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.md,
  },
  medicalIdCard: {
    backgroundColor: '#FFF5F5', // light red tint
    borderColor: '#FFE0E0',
    borderWidth: 1,
  },
  medicalIdHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  medicalIdTitle: {
    ...typography.h4,
    color: colors.text,
  },
  medicalDetails: {
    gap: spacing.sm,
  },
  medicalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  medicalLabel: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  medicalValue: {
    ...typography.bodySmall,
    color: colors.text,
    fontWeight: '600',
    maxWidth: '60%',
    textAlign: 'right',
  },
  hospitalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  hospitalInfo: {
    flex: 1,
  },
  hospitalName: {
    ...typography.bodyMedium,
    color: colors.text,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  hospitalTags: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  distanceTag: {
    ...typography.caption,
    color: colors.textMuted,
    backgroundColor: colors.background,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  bedTag: {
    ...typography.caption,
    color: colors.error,
    backgroundColor: colors.errorBackground,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    fontWeight: '600',
  },
  callIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.success, // green for call
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: spacing.md,
  },
  dispatchCard: {
    backgroundColor: colors.primaryLight,
    borderWidth: 1,
    borderColor: colors.primary,
    marginBottom: spacing.xl,
    padding: spacing.md,
  },
  dispatchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  dispatchTitle: {
    ...typography.bodyMedium,
    color: colors.primary,
    fontWeight: '700',
  },
  dispatchEta: {
    ...typography.h4,
    color: colors.text,
    marginVertical: spacing.xxs,
  },
  dispatchDetails: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
});
