import React, { useState } from 'react';
import { View, ScrollView, StyleSheet, RefreshControl } from 'react-native';
import {
  ScreenContainer,
  AppHeader,
  SectionHeader,
  PrimaryButton,
  BottomSheet,
  AppInput,
  OptionSelector,
  LoadingState,
  ErrorState,
  EmptyState,
  FamilySkeleton,
} from '@/components/common';
import { FamilyMemberCard } from '@/features/family/components/FamilyMemberCard';
import { useFamilyHub } from '@/features/family/hooks/useFamilyHub';
import { RelationshipType, AccessPermission, FamilyMember } from '@/features/family/mocks/family.mock';
import { spacing } from '@/theme';
import { useUIStore } from '@/store/ui.store';

const RELATION_OPTIONS: { label: string; value: RelationshipType }[] = [
  { label: 'Spouse', value: 'SPOUSE' },
  { label: 'Child', value: 'CHILD' },
  { label: 'Parent', value: 'PARENT' },
  { label: 'Sibling', value: 'SIBLING' },
];

const PERMISSION_OPTIONS: { label: string; value: AccessPermission }[] = [
  { label: 'Full Access', value: 'FULL_ACCESS' },
  { label: 'Booking Only', value: 'BOOKING_ONLY' },
  { label: 'Records Only', value: 'RECORDS_ONLY' },
  { label: 'Read Only', value: 'READ_ONLY' },
];

export default function FamilyScreen() {
  const {
    primaryMember,
    dependents,
    isLoading,
    isRefreshing,
    isSubmitting,
    error,
    refetch,
    refresh,
    addDependent,
    updatePermissions,
  } = useFamilyHub();

  const showToast = useUIStore((state) => state.showToast);
  const [addSheetVisible, setAddSheetVisible] = useState(false);
  const [selectedMember, setSelectedMember] = useState<FamilyMember | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [relation, setRelation] = useState<RelationshipType>('CHILD');
  const [permission, setPermission] = useState<AccessPermission>('FULL_ACCESS');

  const handleAddSubmit = async () => {
    if (!name.trim()) return;
    await addDependent({
      fullName: name,
      age: age ? parseInt(age, 10) : 1,
      gender: 'Other',
      relationship: relation,
      permissionLevel: permission,
      abhaLinked: false,
    });
    setName('');
    setAge('');
    setAddSheetVisible(false);
    showToast(`Family member ${name} added successfully.`, 'success');
  };

  return (
    <ScreenContainer padding="none">
      <AppHeader
        title="Family Members & Access"
        rightAction={
          <PrimaryButton
            title="+ Add"
            onPress={() => setAddSheetVisible(true)}
            fullWidth={false}
            style={styles.addBtn}
          />
        }
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={refresh} />
        }
      >
        {isLoading ? (
          <FamilySkeleton />
        ) : error ? (
          <ErrorState message={error} onRetry={refetch} />
        ) : (
          <>
            {primaryMember ? (
              <View style={styles.section}>
                <SectionHeader title="Primary Account Holder" />
                <FamilyMemberCard
                  member={primaryMember}
                  onManageAccess={() => {}}
                />
              </View>
            ) : null}

            <View style={styles.section}>
              <SectionHeader title={`Dependents & Family (${dependents.length})`} />
              {dependents.length === 0 ? (
                <EmptyState
                  icon="people-outline"
                  title="No Dependents Linked"
                  message="Add family members or dependents to manage their appointments and health records."
                />
              ) : (
                dependents.map((m) => (
                  <FamilyMemberCard
                    key={m.id}
                    member={m}
                    onManageAccess={() => setSelectedMember(m)}
                  />
                ))
              )}
            </View>
          </>
        )}
      </ScrollView>

      {/* Add Dependent Sheet */}
      <BottomSheet
        visible={addSheetVisible}
        onClose={() => setAddSheetVisible(false)}
        title="Add Family Member"
      >
        <View style={styles.sheetForm}>
          <AppInput label="Full Name *" placeholder="enter your full name" value={name} onChangeText={setName} />
          <AppInput label="Age *" placeholder="enter your age" keyboardType="number-pad" value={age} onChangeText={setAge} />

          <OptionSelector<RelationshipType>
            label="Relationship *"
            options={RELATION_OPTIONS}
            selectedValue={relation}
            onSelect={setRelation}
          />

          <OptionSelector<AccessPermission>
            label="Access Permission *"
            options={PERMISSION_OPTIONS}
            selectedValue={permission}
            onSelect={setPermission}
          />

          <PrimaryButton
            title="Save Family Member"
            loading={isSubmitting}
            disabled={!name.trim()}
            onPress={handleAddSubmit}
            style={styles.submitBtn}
          />
        </View>
      </BottomSheet>

      {/* Permission Management Sheet */}
      {selectedMember ? (
        <BottomSheet
          visible={Boolean(selectedMember)}
          onClose={() => setSelectedMember(null)}
          title={`Access for ${selectedMember.fullName}`}
        >
          <View style={styles.sheetForm}>
            <OptionSelector<AccessPermission>
              label="Select Permission Level"
              options={PERMISSION_OPTIONS}
              selectedValue={selectedMember.permissionLevel}
              onSelect={(perm) => {
                updatePermissions(selectedMember.id, perm);
                setSelectedMember(null);
                showToast(`Updated permissions for ${selectedMember.fullName}.`, 'success');
              }}
            />
          </View>
        </BottomSheet>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    padding: spacing.lg,
    paddingBottom: spacing['4xl'],
  },
  addBtn: {
    height: 36,
    paddingHorizontal: spacing.md,
  },
  section: {
    marginBottom: spacing.md,
  },
  sheetForm: {
    paddingVertical: spacing.md,
  },
  submitBtn: {
    marginTop: spacing.md,
  },
});
