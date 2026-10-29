import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer, BackHeader, AppInput, PrimaryButton, Divider, OptionSelector, PhoneInput, COUNTRIES, Country, validatePhoneNumber, EmailInput, AppDatePicker, ConfirmationModal } from '@/components/common';
import * as ImagePicker from 'expo-image-picker';
import { compressProfileImage } from '@/utils/compressProfileImage';
import { useAuthStore, AuthUser } from '@/store/auth.store';
import { usePatientStore } from '@/store/patient.store';
import { useAuth } from '@/features/auth/useAuth';
import { ProfileHeaderPhoto } from '@/features/profile/ProfileHeaderPhoto';
import { colors, typography, spacing, radius } from '@/theme';

export default function ProfileAndPersonalDetailsScreen() {
  const router = useRouter();
  const { user, setUser } = useAuthStore();
  const { profile: patientProfile } = usePatientStore();
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState<Country>(
    COUNTRIES.find((c) => c.code === 'IN')!
  );
  const [emergencySelectedCountry, setEmergencySelectedCountry] = useState<Country>(
    COUNTRIES.find((c) => c.code === 'IN')!
  );

  const [modalConfig, setModalConfig] = useState<{
    visible: boolean;
    type: 'success' | 'error' | 'info' | 'confirm';
    title: string;
    message: string;
    onConfirm?: () => void;
  }>({ visible: false, type: 'info', title: '', message: '' });

  const closeModal = () => setModalConfig(prev => ({ ...prev, visible: false }));


  // Form State
  const [formData, setFormData] = useState<Partial<AuthUser>>({
    fullName: user?.fullName || '',
    dob: user?.dob || '',
    gender: user?.gender || '',
    bloodGroup: user?.bloodGroup || '',
    maritalStatus: user?.maritalStatus || '',
    phoneNumber: user?.phoneNumber || '',
    email: user?.email || '',
    address: user?.address || '',
    pinCode: user?.pinCode || '',
    height: user?.height || '',
    weight: user?.weight || '',
    allergies: user?.allergies || '',
    chronicConditions: user?.chronicConditions || '',
    currentMedications: user?.currentMedications || '',
    emergencyContactName: user?.emergencyContactName || '',
    emergencyContactRelation: user?.emergencyContactRelation || '',
    emergencyContactPhone: user?.emergencyContactPhone || '',
    avatarUrl: user?.avatarUrl || '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const updateField = (field: keyof AuthUser, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const calculateCompletion = () => {
    const fieldsToCheck: (keyof AuthUser)[] = [
      'fullName', 'dob', 'gender', 'bloodGroup', 'phoneNumber', 'email', 'address', 'pinCode', 'height', 'weight', 'emergencyContactName', 'emergencyContactPhone'
    ];
    let filled = 0;
    fieldsToCheck.forEach(f => {
      if (formData[f] && String(formData[f]).trim() !== '') filled++;
    });
    return Math.round((filled / fieldsToCheck.length) * 100);
  };

  const calculateAge = (birthDateString: string) => {
    if (!birthDateString) return null;
    const birthDate = new Date(birthDateString);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const completionPercentage = useMemo(() => calculateCompletion(), [formData]);

  const getPinCodeConfig = (countryCode: string) => {
    switch (countryCode) {
      case 'IN': return { maxLength: 6, regex: /^\d{6}$/, error: 'Valid 6-digit PIN code is required (digits only)' };
      case 'US': return { maxLength: 10, regex: /^\d{5}(-\d{4})?$/, error: 'Valid US ZIP code is required' };
      case 'GB': return { maxLength: 8, regex: /^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/i, error: 'Valid UK postcode is required' };
      default: return { maxLength: 10, regex: /^[A-Za-z0-9\s-]{4,10}$/, error: 'Valid postal code is required' };
    }
  };

  const sanitizePinCode = (input: string) => {
    // Strictly do not allow periods, commas, underscores, or other disallowed symbols
    return input.replace(/[.,_]/g, '');
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.fullName?.trim()) newErrors.fullName = 'Full Name is required';
    
    const phoneError = validatePhoneNumber(formData.phoneNumber || '', selectedCountry);
    if (phoneError) {
      newErrors.phoneNumber = phoneError;
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Valid email is required';
    }
    
    if (formData.pinCode) {
      const pin = formData.pinCode.trim();
      if (/[.,_]/.test(pin)) {
        newErrors.pinCode = 'PIN code cannot contain periods, commas, or underscores';
      } else {
        const pinConfig = getPinCodeConfig(selectedCountry.code);
        if (!pinConfig.regex.test(pin)) {
          newErrors.pinCode = pinConfig.error;
        }
      }
    }

    if (formData.emergencyContactPhone) {
      const emergencyPhoneError = validatePhoneNumber(formData.emergencyContactPhone, emergencySelectedCountry);
      if (emergencyPhoneError) {
        newErrors.emergencyContactPhone = emergencyPhoneError;
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const { updateProfile, isLoading } = useAuth();
  
  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      setModalConfig({
        visible: true,
        type: 'info',
        title: 'Permission Required',
        message: 'We need camera roll permissions to upload your photo.'
      });
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1, // full quality input — compression handled by utility
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      const asset = result.assets[0];
      // Reject files larger than 10 MB before compression
      if (asset.fileSize && asset.fileSize > 10 * 1024 * 1024) {
        setModalConfig({
          visible: true,
          type: 'error',
          title: 'File Too Large',
          message: 'Please select an image smaller than 10MB.'
        });
        return;
      }
      try {
        // Auto-compress to ≤ 200 KB (400×400 JPEG, progressive quality reduction)
        const compressedUri = await compressProfileImage(asset.uri);
        updateField('avatarUrl', compressedUri);
      } catch (err) {
        setModalConfig({
          visible: true,
          type: 'error',
          title: 'Error',
          message: 'Failed to compress image.'
        });
      }
    }
  };
  
  const handleSave = async () => {
    if (validate()) {
      try {
        await updateProfile(formData as any);
        setIsEditMode(false);
        setModalConfig({
          visible: true,
          type: 'success',
          title: 'Success',
          message: 'Profile updated successfully.'
        });
      } catch (err: any) {
        setModalConfig({
          visible: true,
          type: 'error',
          title: 'Error',
          message: err.message || 'Failed to update profile'
        });
      }
    }
  };

  // Remove photo — clears immediately and saves to store
  const handleRemovePhoto = () => {
    setModalConfig({
      visible: true,
      type: 'confirm',
      title: 'Remove Photo',
      message: 'Are you sure you want to remove your profile photo?',
      onConfirm: async () => {
        closeModal();
        updateField('avatarUrl', '');
        try {
          await updateProfile({ ...formData, avatarUrl: '' } as any);
        } catch {}
      }
    });
  };

  const bmi = useMemo(() => {
    if (formData.height && formData.weight) {
      const h = parseFloat(formData.height) / 100;
      const w = parseFloat(formData.weight);
      if (h > 0 && w > 0) {
        return (w / (h * h)).toFixed(1);
      }
    }
    return '--';
  }, [formData.height, formData.weight]);

  const renderViewField = (label: string, value: string | undefined) => (
    <View style={styles.viewField}>
      <Text style={styles.viewFieldLabel}>{label}</Text>
      <Text style={styles.viewFieldValue}>{value || 'Not provided'}</Text>
    </View>
  );

  // Converts UPPERCASE enum values to Title Case for display (e.g. MALE → Male)
  const toDisplayCase = (val: string | undefined) =>
    val ? val.charAt(0).toUpperCase() + val.slice(1).toLowerCase() : undefined;

  return (
    <ScreenContainer padding="none">
      <BackHeader 
        title="Profile & Details" 
        onBackPress={() => router.back()} 
        rightAction={
          !isEditMode ? (
            <TouchableOpacity onPress={() => setIsEditMode(true)}>
              <Text style={styles.editBtn}>Edit</Text>
            </TouchableOpacity>
          ) : null
        }
      />
      
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <ProfileHeaderPhoto 
          name={formData.fullName || 'Patient'} 
          avatarUrl={formData.avatarUrl} 
          medicalId="PID-8849-2026" 
          onEditPhotoPress={handlePickImage}
          onRemovePhotoPress={formData.avatarUrl ? handleRemovePhoto : undefined}
        />

        {/* Completion Bar */}
        <View style={styles.completionContainer}>
          <View style={styles.completionHeader}>
            <Text style={styles.completionTitle}>Profile Completion</Text>
            <Text style={styles.completionValue}>{completionPercentage}%</Text>
          </View>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${completionPercentage}%` }]} />
          </View>
        </View>

        {/* Basic Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Basic Information</Text>
          {isEditMode ? (
            <>
              <AppInput label="Full Name *" value={formData.fullName} onChangeText={(t) => updateField('fullName', t)} error={errors.fullName} />
              
              <AppDatePicker
                label={`Date of Birth${formData.dob ? ` (${calculateAge(formData.dob)} age)` : ''}`}
                placeholder="DD/MM/YYYY"
                value={formData.dob ? new Date(formData.dob) : null}
                onChange={(date) => {
                  if (date) {
                    const year = date.getFullYear();
                    const month = String(date.getMonth() + 1).padStart(2, '0');
                    const day = String(date.getDate()).padStart(2, '0');
                    updateField('dob', `${year}-${month}-${day}`);
                  } else {
                    updateField('dob', '');
                  }
                }}
              />
              
              <OptionSelector 
                label="Gender" 
                options={[{label:'Male', value:'MALE'}, {label:'Female', value:'FEMALE'}, {label:'Other', value:'OTHER'}]} 
                selectedValue={formData.gender || ''} 
                onSelect={(v) => updateField('gender', v)} 
              />
              <OptionSelector 
                label="Blood Group" 
                options={[{label:'A+', value:'A+'}, {label:'B+', value:'B+'}, {label:'O+', value:'O+'}, {label:'AB+', value:'AB+'}, {label:'A-', value:'A-'}, {label:'B-', value:'B-'}, {label:'O-', value:'O-'}, {label:'AB-', value:'AB-'}]} 
                selectedValue={formData.bloodGroup || ''} 
                onSelect={(v) => updateField('bloodGroup', v)} 
              />

              <OptionSelector 
                label="Marital Status" 
                options={[{label:'Single', value:'Single'}, {label:'Married', value:'Married'}]} 
                selectedValue={formData.maritalStatus || ''} 
                onSelect={(v) => updateField('maritalStatus', v)} 
              />
            </>
          ) : (
            <>
              {renderViewField('Full Name', formData.fullName)}
              {renderViewField('Date of Birth', formData.dob ? `${formData.dob} (${calculateAge(formData.dob)} age)` : undefined)}
              {renderViewField('Gender', toDisplayCase(formData.gender))}
              {renderViewField('Blood Group', formData.bloodGroup)}
              {renderViewField('Marital Status', formData.maritalStatus)}
            </>
          )}
        </View>

        <Divider style={styles.divider} />

        {/* Contact Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Information</Text>
          {isEditMode ? (
            <>
              <PhoneInput
                label="MOBILE NUMBER *"
                value={formData.phoneNumber || ''}
                onChangeText={(t) => updateField('phoneNumber', t)}
                selectedCountry={selectedCountry}
                onCountryChange={(country) => {
                  setSelectedCountry(country);
                  updateField('phoneNumber', '');
                }}
                error={errors.phoneNumber}
              />
              <EmailInput label="Email Address" value={formData.email} onChangeText={(t) => updateField('email', t)} error={errors.email} />
              <AppInput label="Address" value={formData.address} onChangeText={(t) => updateField('address', t)} multiline maxLength={150} />
              <AppInput 
                label="PIN Code" 
                value={formData.pinCode} 
                onChangeText={(t) => updateField('pinCode', sanitizePinCode(t))} 
                error={errors.pinCode} 
                maxLength={getPinCodeConfig(selectedCountry.code).maxLength}
                keyboardType={selectedCountry.code === 'IN' || selectedCountry.code === 'US' ? 'number-pad' : 'default'} 
              />
            </>
          ) : (
            <>
              {renderViewField('Mobile Number', formData.phoneNumber)}
              {renderViewField('Email', formData.email)}
              {renderViewField('Address', formData.address)}
              {renderViewField('PIN Code', formData.pinCode)}
            </>
          )}
        </View>

        <Divider style={styles.divider} />

        {/* Vitals */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Vitals & Medical History</Text>
          {isEditMode ? (
            <>
              <View style={styles.row}>
                <View style={styles.flex1}>
                  <AppInput label="Height (cm)" value={formData.height} onChangeText={(t) => updateField('height', t)} keyboardType="numeric" />
                </View>
                <View style={styles.flex1}>
                  <AppInput label="Weight (kg)" value={formData.weight} onChangeText={(t) => updateField('weight', t)} keyboardType="numeric" />
                </View>
              </View>
              <View style={styles.bmiBox}>
                <Text style={styles.bmiText}>BMI: {bmi}</Text>
              </View>
              <AppInput label="Allergies" value={formData.allergies} onChangeText={(t) => updateField('allergies', t)} placeholder="enter your allergies" />
              <AppInput label="Chronic Conditions" value={formData.chronicConditions} onChangeText={(t) => updateField('chronicConditions', t)} placeholder="enter your chronic conditions" />
              <AppInput label="Current Medications" value={formData.currentMedications} onChangeText={(t) => updateField('currentMedications', t)} placeholder="enter your current medications" />
            </>
          ) : (
            <>
              <View style={styles.row}>
                <View style={styles.flex1}>{renderViewField('Height (cm)', formData.height)}</View>
                <View style={styles.flex1}>{renderViewField('Weight (kg)', formData.weight)}</View>
              </View>
              <View style={styles.bmiBox}>
                <Text style={styles.bmiText}>BMI: {bmi}</Text>
              </View>
              {renderViewField('Allergies', formData.allergies)}
              {renderViewField('Chronic Conditions', formData.chronicConditions)}
              {renderViewField('Current Medications', formData.currentMedications)}
            </>
          )}
        </View>

        <Divider style={styles.divider} />

        {/* ABHA Health Identity */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>ABHA Health Identity</Text>
          <TouchableOpacity
            style={styles.abhaBanner}
            onPress={() => router.push('/more/abha' as any)}
            activeOpacity={0.8}
          >
            <View style={styles.abhaBannerLeft}>
              <View style={styles.abhaIconBadge}>
                <Ionicons name="id-card-outline" size={22} color={colors.primary} />
              </View>
              <View style={styles.abhaBannerText}>
                <Text style={styles.abhaBannerTitle}>
                  {patientProfile?.abhaLinked ? 'ABHA ID Linked' : 'Link your ABHA ID'}
                </Text>
                <Text style={styles.abhaBannerSub}>
                  {patientProfile?.abhaLinked
                    ? patientProfile.abhaId || 'Ayushman Bharat Health Account'
                    : 'Manage & sync national digital health records'}
                </Text>
              </View>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </TouchableOpacity>
        </View>

        <Divider style={styles.divider} />

        {/* Emergency Contact */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Emergency Contact</Text>
          {isEditMode ? (
            <>
              <AppInput label="Contact Name" value={formData.emergencyContactName} onChangeText={(t) => updateField('emergencyContactName', t)} />
              <AppInput label="Relationship" value={formData.emergencyContactRelation} onChangeText={(t) => updateField('emergencyContactRelation', t)} />
              <PhoneInput
                label="CONTACT PHONE NUMBER"
                value={formData.emergencyContactPhone || ''}
                onChangeText={(t) => updateField('emergencyContactPhone', t)}
                selectedCountry={emergencySelectedCountry}
                onCountryChange={(country) => {
                  setEmergencySelectedCountry(country);
                  updateField('emergencyContactPhone', '');
                }}
                error={errors.emergencyContactPhone}
              />
            </>
          ) : (
            <>
              {renderViewField('Contact Name', formData.emergencyContactName)}
              {renderViewField('Relationship', formData.emergencyContactRelation)}
              {renderViewField('Contact Phone Number', formData.emergencyContactPhone)}
            </>
          )}
        </View>

        {isEditMode && (
          <View style={styles.actionContainer}>
            <PrimaryButton title="Save Profile" onPress={handleSave} />
            <TouchableOpacity style={styles.cancelBtn} onPress={() => setIsEditMode(false)}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        )}

      </ScrollView>

      <ConfirmationModal
        visible={modalConfig.visible}
        type={modalConfig.type as any}
        title={modalConfig.title}
        message={modalConfig.message}
        onClose={closeModal}
        onCancel={closeModal}
        onConfirm={modalConfig.onConfirm || closeModal}
        isDanger={modalConfig.type === 'confirm'}
        confirmText={modalConfig.type === 'confirm' ? 'Remove' : undefined}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing['4xl'],
  },
  editBtn: {
    ...typography.bodyMedium,
    color: colors.primary,
    fontWeight: '600',
  },
  completionContainer: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  completionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  completionTitle: {
    ...typography.bodyMedium,
    color: colors.text,
    fontWeight: '600',
  },
  completionValue: {
    ...typography.bodyMedium,
    color: colors.primary,
    fontWeight: '700',
  },
  progressBarBg: {
    height: 8,
    backgroundColor: colors.border,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: colors.primary,
  },
  section: {
    marginBottom: spacing.md,
  },
  sectionTitle: {
    ...typography.h4,
    color: colors.text,
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  flex1: {
    flex: 1,
  },
  viewField: {
    marginBottom: spacing.md,
  },
  viewFieldLabel: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: 4,
  },
  viewFieldValue: {
    ...typography.bodyMedium,
    color: colors.text,
    fontWeight: '500',
  },
  divider: {
    marginVertical: spacing.md,
  },
  bmiBox: {
    backgroundColor: colors.background,
    padding: spacing.sm,
    borderRadius: radius.sm,
    marginBottom: spacing.md,
    alignItems: 'center',
  },
  bmiText: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  actionContainer: {
    marginTop: spacing.xl,
    gap: spacing.md,
  },
  cancelBtn: {
    padding: spacing.md,
    alignItems: 'center',
  },
  cancelBtnText: {
    ...typography.bodyMedium,
    color: colors.error,
    fontWeight: '600',
  },
  abhaBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: spacing.xs,
  },
  abhaBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  abhaIconBadge: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  abhaBannerText: {
    flex: 1,
  },
  abhaBannerTitle: {
    ...typography.bodyMedium,
    fontWeight: '600',
    color: colors.text,
  },
  abhaBannerSub: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
});
