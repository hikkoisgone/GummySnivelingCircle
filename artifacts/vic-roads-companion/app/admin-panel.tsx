import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useProfile, ProfileData } from '@/context/profile-context';
import { useColors } from '@/hooks/useColors';

const groups: { title: string; fields: { key: keyof ProfileData; label: string }[] }[] = [
  { title: 'Personal Information', fields: [{ key: 'fullName', label: 'Full Name' }, { key: 'firstName', label: 'First Name (for greeting)' }, { key: 'addressLine1', label: 'Address Line 1' }, { key: 'addressLine2', label: 'Address Line 2' }, { key: 'dateOfBirth', label: 'Date of Birth' }] },
  { title: 'Licence details', fields: [{ key: 'licenceNumber', label: 'Licence / permit number' }, { key: 'licenceType', label: 'Licence type' }, { key: 'licenceIssueDate', label: 'Issue date' }, { key: 'licenceExpiryDate', label: 'Expiry date' }] },
  { title: 'Demerit Points', fields: [{ key: 'demeritPoints', label: 'Current points' }, { key: 'demeritLimit', label: 'Point limit' }] },
];

export default function AdminPanelScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile, updateProfile } = useProfile();

  const pickImage = async (key: 'photoUri' | 'signatureUri', label: string, aspect: [number, number]) => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Photo access needed', `Allow photo access to choose a ${label.toLowerCase()}.`);
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect,
        quality: 0.9,
      });

      if (!result.canceled && result.assets[0]?.uri) {
        updateProfile(key, result.assets[0].uri);
      }
    } catch {
      Alert.alert('Could not choose image', `We could not update the ${label.toLowerCase()}. Please try again.`);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={[styles.top, { paddingTop: insets.top + 8, borderBottomColor: colors.border }]}>
        <Pressable testID="admin-back" onPress={() => router.back()} style={styles.back}>
          <Feather name="arrow-left" size={21} color={colors.foreground} />
        </Pressable>
        <Text style={[styles.title, { color: colors.foreground }]}>Admin Panel</Text>
        <Text style={[styles.saved, { color: colors.success }]}>Auto-saved</Text>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 18, paddingBottom: 102 }}>
        <View style={[styles.editorCard, { backgroundColor: colors.mint }]}>
          <View style={[styles.editIcon, { backgroundColor: colors.success }]}>
            <Feather name="edit-3" color="#fff" size={17} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.editorTitle, { color: colors.navy }]}>Editor mode</Text>
            <Text style={[styles.editorCopy, { color: colors.foreground }]}>Changes are saved locally and reflected throughout the app.</Text>
          </View>
        </View>
        <Text style={[styles.access, { backgroundColor: colors.navy }]}>Access Management</Text>
        {groups.map((group) => (
          <View key={group.title} style={styles.group}>
            <Text style={[styles.groupTitle, { color: colors.foreground }]}>{group.title}</Text>
            {group.fields.map((field) => (
              <View key={field.key} style={styles.field}>
                <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>{field.label}</Text>
                <TextInput
                  testID={`input-${field.key}`}
                  value={profile[field.key]}
                  onChangeText={(value) => updateProfile(field.key, value)}
                  style={[styles.input, { color: colors.foreground, backgroundColor: colors.card, borderColor: colors.input }]}
                  placeholderTextColor={colors.mutedForeground}
                />
              </View>
            ))}
          </View>
        ))}
        <Text style={[styles.groupTitle, styles.mediaHeading, { color: colors.foreground }]}>Licence images</Text>
        <Text style={[styles.mediaIntro, { color: colors.mutedForeground }]}>Choose your own images. They stay on this device and appear on the licence details screen.</Text>
        <MediaEditor
          testID="upload-photo"
          label="Licence photo"
          description="Portrait photo shown on your digital licence."
          uri={profile.photoUri}
          onPress={() => pickImage('photoUri', 'licence photo', [4, 5])}
          colors={colors}
        />
        <MediaEditor
          testID="upload-signature"
          label="Signature"
          description="Signature shown on the permit details."
          uri={profile.signatureUri}
          onPress={() => pickImage('signatureUri', 'signature', [4, 1])}
          colors={colors}
        />
      </ScrollView>
      <Pressable testID="back-to-home" onPress={() => router.replace('/')} style={({ pressed }) => [styles.homeButton, { backgroundColor: colors.success, bottom: Math.max(12, insets.bottom + 5), opacity: pressed ? 0.82 : 1 }]}>
        <Feather name="arrow-left" size={17} color="#fff" />
        <Text style={styles.homeText}>Back to Home</Text>
      </Pressable>
    </View>
  );
}

function MediaEditor({
  testID,
  label,
  description,
  uri,
  onPress,
  colors,
}: {
  testID: string;
  label: string;
  description: string;
  uri: string;
  onPress: () => void;
  colors: ReturnType<typeof useColors>;
}) {
  return (
    <Pressable testID={testID} accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.mediaCard, { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.72 : 1 }]}>
      <View style={[styles.mediaPreview, { backgroundColor: colors.mint }]}>
        {uri ? <Image source={{ uri }} style={styles.mediaImage} /> : <Feather name={label === 'Signature' ? 'edit-3' : 'image'} size={22} color={colors.success} />}
      </View>
      <View style={styles.mediaCopy}>
        <Text style={[styles.mediaLabel, { color: colors.foreground }]}>{label}</Text>
        <Text style={[styles.mediaDescription, { color: colors.mutedForeground }]}>{description}</Text>
        <Text style={[styles.mediaAction, { color: colors.navy }]}>{uri ? 'Replace image' : 'Upload image'}</Text>
      </View>
      <Feather name="chevron-right" size={18} color={colors.navy} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  top: { minHeight: 69, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth },
  back: { width: 38, height: 38, justifyContent: 'center' },
  title: { fontFamily: 'Inter_700Bold', fontSize: 20, flex: 1 },
  saved: { fontFamily: 'Inter_500Medium', fontSize: 11 },
  editorCard: { borderRadius: 16, padding: 15, flexDirection: 'row', gap: 12, alignItems: 'center' },
  editIcon: { width: 35, height: 35, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  editorTitle: { fontFamily: 'Inter_700Bold', fontSize: 15 },
  editorCopy: { fontFamily: 'Inter_400Regular', fontSize: 12, lineHeight: 17, marginTop: 3 },
  access: { color: '#fff', fontFamily: 'Inter_700Bold', fontSize: 14, paddingVertical: 13, paddingHorizontal: 15, borderRadius: 11, marginTop: 22 },
  group: { marginTop: 24 },
  groupTitle: { fontFamily: 'Inter_700Bold', fontSize: 17, marginBottom: 11 },
  field: { marginBottom: 13 },
  fieldLabel: { fontFamily: 'Inter_500Medium', fontSize: 11.5, marginBottom: 6 },
  input: { borderWidth: 1, borderRadius: 10, height: 44, paddingHorizontal: 12, fontFamily: 'Inter_500Medium', fontSize: 14 },
  mediaHeading: { marginTop: 30, marginBottom: 5 },
  mediaIntro: { fontFamily: 'Inter_400Regular', fontSize: 12.5, lineHeight: 18, marginBottom: 13 },
  mediaCard: { minHeight: 86, borderRadius: 14, borderWidth: 1, padding: 11, flexDirection: 'row', alignItems: 'center', gap: 11, marginBottom: 10 },
  mediaPreview: { width: 58, height: 62, borderRadius: 10, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  mediaImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  mediaCopy: { flex: 1 },
  mediaLabel: { fontFamily: 'Inter_700Bold', fontSize: 14, marginBottom: 3 },
  mediaDescription: { fontFamily: 'Inter_400Regular', fontSize: 11.5, lineHeight: 16 },
  mediaAction: { fontFamily: 'Inter_600SemiBold', fontSize: 11.5, marginTop: 5 },
  homeButton: { position: 'absolute', left: 18, right: 18, height: 52, borderRadius: 15, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 9 },
  homeText: { color: '#fff', fontFamily: 'Inter_700Bold', fontSize: 14 },
});