import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { compressProfileImage } from '@/utils/compressProfileImage';
import {
  ScreenContainer,
  BackHeader,
  AppInput,
  OptionSelector,
  PrimaryButton,
  KeyboardAvoidingScreen,
  AppDatePicker,
  ErrorState,
  ConfirmationModal,
} from '@/components/common';
import { AuthHeader } from '@/features/auth/AuthHeader';
import { Gender, BloodGroup } from '@/types/patient.types';
import { colors, typography, spacing } from '@/theme';
import { Feather, MaterialIcons } from '@expo/vector-icons';
import { useAuth } from '@/features/auth/useAuth';
import { useAuthStore } from '@/store/auth.store';

const GENDER_OPTIONS: { label: string; value: Gender }[] = [
  { label: 'Male', value: 'MALE' },
  { label: 'Female', value: 'FEMALE' },
  { label: 'Other', value: 'OTHER' },
];

const BLOOD_GROUP_OPTIONS: { label: string; value: BloodGroup }[] = [
  { label: 'A+', value: 'A+' },
  { label: 'A-', value: 'A-' },
  { label: 'B+', value: 'B+' },
  { label: 'B-', value: 'B-' },
  { label: 'O+', value: 'O+' },
  { label: 'O-', value: 'O-' },
  { label: 'AB+', value: 'AB+' },
  { label: 'AB-', value: 'AB-' },
];

export default function OnboardingStep1Screen() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { updateProfile, isLoading, error } = useAuth();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [dob, setDob] = useState<Date | null>(null);
  const [gender, setGender] = useState<Gender | null>(null);
  const [bloodGroup, setBloodGroup] = useState<BloodGroup | null>(null);
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  const [formErrors, setFormErrors] = useState<{
    fullName?: string;
    dob?: string;
    gender?: string;
  }>({});

  const [modalConfig, setModalConfig] = useState<{
    visible: boolean;
    type: 'success' | 'error' | 'info';
    title: string;
    message: string;
  }>({ visible: false, type: 'info', title: '', message: '' });

  const closeModal = () => setModalConfig(prev => ({ ...prev, visible: false }));


  // Button enabled only when all mandatory fields are filled
  const isFormValid =
    fullName.trim().length > 0 &&
    dob !== null &&
    gender !== null;

  const calculateAge = (birthDate: Date) => {
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const validate = () => {
    const errors: { fullName?: string; dob?: string; gender?: string } = {};

    if (!fullName.trim()) {
      errors.fullName = 'Full Name is required.';
    }

    if (!dob) {
      errors.dob = 'Date of Birth is required.';
    }

    if (!gender) {
      errors.gender = 'Gender selection is required.';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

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
        setPhotoUri(compressedUri);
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

  const handleNext = async () => {
    if (!validate()) return;
    
    // Format date in local timezone to avoid UTC offset issues (e.g., saving previous day)
    let dobString: string | undefined;
    if (dob) {
      const year = dob.getFullYear();
      const month = String(dob.getMonth() + 1).padStart(2, '0');
      const day = String(dob.getDate()).padStart(2, '0');
      dobString = `${year}-${month}-${day}`;
    }

    try {
      await updateProfile({
        fullName,
        dob: dobString,
        gender: gender || undefined,
        bloodGroup: bloodGroup || undefined,
        age: dob ? calculateAge(dob) : undefined,
        avatarUrl: photoUri || undefined,
      });
      router.push('/(auth)/onboarding/done' as any);
    } catch {
      // handled via store/hook error state
    }
  };

  return (
    <ScreenContainer padding="none">
      <BackHeader 
        title="Your Profile" 
        onBackPress={() => router.back()} 
      />
      <KeyboardAvoidingScreen contentContainerStyle={styles.content}>
        <View style={styles.stepperContainer}>
          <View style={styles.stepActive} />
          <View style={styles.stepActive} />
          <View style={styles.stepActive} />
        </View>

        <AuthHeader
          title="Tell us about you"
          subtitle="Just the basics — you can fill in the rest later."
        />

        <View style={styles.photoContainer}>
          <View>
            <TouchableOpacity style={styles.photoButton} onPress={handlePickImage}>
              {photoUri ? (
                <Image source={{ uri: photoUri }} style={styles.profileImage} />
              ) : (
                <>
                  <Feather name="user" size={24} color={colors.primary} />
                  <Text style={styles.photoText}>Add Photo</Text>
                </>
              )}
            </TouchableOpacity>
            {photoUri ? (
              <TouchableOpacity 
                style={styles.removePhotoButton}
                onPress={() => setPhotoUri(null)}
              >
                <Feather name="x" size={14} color="#FFF" />
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        <AppInput
          label="FULL NAME"
          required
          placeholder="Enter your full name"
          value={fullName}
          onChangeText={(text) => {
            // Allow letters (including international/accented) and spaces only
            const lettersOnly = text.replace(/[^a-zA-Z\u00C0-\u024F\u1E00-\u1EFF\s]/g, '');
            setFullName(lettersOnly);
            if (formErrors.fullName) setFormErrors((prev) => ({ ...prev, fullName: undefined }));
          }}
          error={formErrors.fullName}
        />

        <AppDatePicker
          label={`DATE OF BIRTH${dob ? ` (${calculateAge(dob)} age)` : ''}`}
          required
          placeholder="DD/MM/YYYY"
          value={dob}
          onChange={(date) => {
            setDob(date);
            if (formErrors.dob) setFormErrors((prev) => ({ ...prev, dob: undefined }));
          }}
          maximumDate={new Date()}
          error={formErrors.dob}
        />

        <OptionSelector<Gender>
          label="GENDER"
          required
          options={GENDER_OPTIONS}
          selectedValue={gender}
          onSelect={(val) => {
            setGender(val);
            if (formErrors.gender) setFormErrors((prev) => ({ ...prev, gender: undefined }));
          }}
          error={formErrors.gender}
        />

        <OptionSelector<BloodGroup>
          label="BLOOD GROUP (Optional)"
          options={BLOOD_GROUP_OPTIONS}
          selectedValue={bloodGroup}
          onSelect={(val) => setBloodGroup(val)}
        />

        <PrimaryButton
          title="Save & Continue"
          onPress={handleNext}
          loading={isLoading}
          disabled={!isFormValid || isLoading}
          style={styles.nextButton}
        />

        {error ? (
          <ErrorState
            title="Unable to save profile"
            message={error}
            onRetry={handleNext}
            retryText="Try Again"
            style={styles.errorContainer}
          />
        ) : null}
      </KeyboardAvoidingScreen>
      <ConfirmationModal
        visible={modalConfig.visible}
        type={modalConfig.type as any}
        title={modalConfig.title}
        message={modalConfig.message}
        onClose={closeModal}
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: spacing.lg,
  },
  stepperContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: spacing.xl,
    gap: 8,
  },
  stepActive: {
    width: 24,
    height: 4,
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
  stepInactive: {
    width: 24,
    height: 4,
    backgroundColor: colors.border,
    borderRadius: 2,
  },
  photoContainer: {
    alignItems: 'center',
    marginVertical: spacing.md,
  },
  removePhotoButton: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: colors.error || '#FF3B30',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  photoButton: {
    width: 80,
    height: 80,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    overflow: 'hidden',
  },
  profileImage: {
    width: '100%',
    height: '100%',
  },
  photoText: {
    ...typography.caption,
    color: colors.primary,
    marginTop: 4,
    fontWeight: '600',
    fontSize: 10,
  },
  nextButton: {
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
  errorContainer: {
    marginBottom: spacing.xl,
  },
});

