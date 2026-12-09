import { Feather } from '@expo/vector-icons';
import { useCreateLicenceShare } from '@workspace/api-client-react';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  getShareFieldValue,
  SHAREABLE_PROFILE_FIELDS,
  type ShareFieldKey,
  useProfile,
} from '@/context/profile-context';
import { useColors } from '@/hooks/useColors';

function getPublicOrigin() {
  const domain = process.env.EXPO_PUBLIC_DOMAIN?.trim();
  if (domain) {
    return /^https?:\/\//i.test(domain) ? domain.replace(/\/+$/, '') : `https://${domain}`;
  }
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.location.origin) {
    return window.location.origin.replace(/\/+$/, '');
  }
  return null;
}

export default function ShareLicenceScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile, ready, selectedShareFields, setSelectedShareFields } = useProfile();
  const createShare = useCreateLicenceShare();
  const [error, setError] = useState('');
  const values = useMemo(
    () => Object.fromEntries(SHAREABLE_PROFILE_FIELDS.map(({ key }) => [key, getShareFieldValue(profile, key)])) as Record<ShareFieldKey, string>,
    [profile],
  );

  const toggleField = (field: ShareFieldKey) => {
    setError('');
    setSelectedShareFields(
      selectedShareFields.includes(field)
        ? selectedShareFields.filter((selected) => selected !== field)
        : [...selectedShareFields, field],
    );
  };

  const createQrCode = async () => {
    const origin = getPublicOrigin();
    if (!origin) {
      setError('Sharing is unavailable because the app address is missing.');
      return;
    }

    setError('');
    try {
      const share = await createShare.mutateAsync({
        data: {
          fields: selectedShareFields.map((key) => ({ key, value: values[key] })),
        },
      });
      router.push({
        pathname: '/verify-licence',
        params: {
          url: `${origin}/api/shares/${share.token}`,
          token: share.token,
          expiresAt: share.expiresAt,
        },
      });
    } catch {
      setError('Could not create a sharing code. Check your connection and try again.');
    }
  };

  const webInsets = Platform.OS === 'web';
  return (
    <View
      style={[
        styles.root,
        {
          backgroundColor: colors.background,
          paddingTop: webInsets ? Math.max(67, insets.top) : insets.top,
          paddingBottom: webInsets ? Math.max(34, insets.bottom) : insets.bottom,
        },
      ]}
    >
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <Text style={[styles.title, { color: colors.foreground }]}>Choose details to share</Text>
        <Pressable testID="close-share-selection" accessibilityRole="button" onPress={() => router.back()}>
          <Text style={[styles.close, { color: colors.navy }]}>Close</Text>
        </Pressable>
      </View>

      {!ready ? (
        <View style={styles.loading}>
          <ActivityIndicator color={colors.navy} />
        </View>
      ) : (
        <>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.content}
          >
            <Text style={[styles.intro, { color: colors.mutedForeground }]}>
              Only the checked details will appear when someone scans your code.
            </Text>
            <View style={[styles.fieldList, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {SHAREABLE_PROFILE_FIELDS.map(({ key, label }, index) => (
                <ShareFieldRow
                  key={key}
                  field={key}
                  label={label}
                  value={values[key]}
                  checked={selectedShareFields.includes(key)}
                  disabled={!values[key]}
                  last={index === SHAREABLE_PROFILE_FIELDS.length - 1}
                  onPress={() => toggleField(key)}
                />
              ))}
            </View>
            {error ? <Text accessibilityRole="alert" style={[styles.error, { color: colors.red }]}>{error}</Text> : null}
          </ScrollView>

          <View style={[styles.footer, { borderTopColor: colors.border }]}>
            <Pressable
              testID="create-share-qr"
              accessibilityRole="button"
              disabled={selectedShareFields.length === 0 || createShare.isPending}
              onPress={createQrCode}
              style={({ pressed }) => [
                styles.createButton,
                {
                  backgroundColor: colors.navy,
                  opacity: selectedShareFields.length === 0 || createShare.isPending ? 0.5 : pressed ? 0.82 : 1,
                },
              ]}
            >
              {createShare.isPending
                ? <ActivityIndicator color={colors.primaryForeground} />
                : <Feather name="maximize" size={17} color={colors.primaryForeground} />}
              <Text style={[styles.createButtonText, { color: colors.primaryForeground }]}>
                {createShare.isPending ? 'Creating code' : 'Create QR code'}
              </Text>
            </Pressable>
          </View>
        </>
      )}
    </View>
  );
}

function ShareFieldRow({
  field,
  label,
  value,
  checked,
  disabled,
  last,
  onPress,
}: {
  field: ShareFieldKey;
  label: string;
  value: string;
  checked: boolean;
  disabled: boolean;
  last: boolean;
  onPress: () => void;
}) {
  const colors = useColors();
  return (
    <Pressable
      testID={`share-field-${field}`}
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.fieldRow,
        !last && { borderBottomColor: colors.border },
        disabled && styles.disabledRow,
        pressed && !disabled && styles.pressedRow,
      ]}
    >
      <Feather name={checked ? 'check-square' : 'square'} size={20} color={disabled ? colors.mutedForeground : colors.navy} />
      <View style={styles.fieldCopy}>
        <Text style={[styles.fieldLabel, { color: disabled ? colors.mutedForeground : colors.foreground }]}>{label}</Text>
        <Text numberOfLines={2} style={[styles.fieldValue, { color: colors.mutedForeground }]}>
          {value || 'No saved value'}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    minHeight: 62,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: { fontFamily: 'Inter_700Bold', fontSize: 19 },
  close: { fontFamily: 'Inter_600SemiBold', fontSize: 14 },
  content: { paddingHorizontal: 18, paddingTop: 22, paddingBottom: 24 },
  intro: { fontFamily: 'Inter_400Regular', fontSize: 13, lineHeight: 19, marginBottom: 14 },
  fieldList: { borderWidth: 1, borderRadius: 16, paddingHorizontal: 14, overflow: 'hidden' },
  fieldRow: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  disabledRow: { opacity: 0.72 },
  pressedRow: { opacity: 0.7 },
  fieldCopy: { flex: 1, paddingVertical: 10 },
  fieldLabel: { fontFamily: 'Inter_600SemiBold', fontSize: 13.5 },
  fieldValue: { fontFamily: 'Inter_400Regular', fontSize: 11.5, lineHeight: 16, marginTop: 3 },
  error: { fontFamily: 'Inter_500Medium', fontSize: 13, lineHeight: 19, marginTop: 16 },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  footer: { paddingHorizontal: 18, paddingVertical: 14, borderTopWidth: StyleSheet.hairlineWidth },
  createButton: { height: 52, borderRadius: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9 },
  createButtonText: { fontFamily: 'Inter_700Bold', fontSize: 14 },
});
