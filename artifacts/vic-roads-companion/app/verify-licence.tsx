import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRevokeLicenceShare } from '@workspace/api-client-react';
import { QrCode } from '@/components/qr-code';
import { useColors } from '@/hooks/useColors';

export default function VerifyLicenceScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { url, token, expiresAt } = useLocalSearchParams<{ url?: string; token?: string; expiresAt?: string }>();
  const [now, setNow] = useState(Date.now());
  const revokeShare = useRevokeLicenceShare();
  const shareToken = Array.isArray(token) ? token[0] : token;

  useEffect(() => {
    const updateTime = () => setNow(Date.now());
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  useFocusEffect(
    useCallback(() => () => {
      if (shareToken) revokeShare.mutate({ token: shareToken });
    }, [revokeShare.mutate, shareToken]),
  );

  const shareUrl = Array.isArray(url) ? url[0] : url;
  const expiration = Date.parse(Array.isArray(expiresAt) ? expiresAt[0] ?? '' : expiresAt ?? '');
  const secondsRemaining = useMemo(
    () => (Number.isFinite(expiration) ? Math.min(120, Math.max(0, Math.ceil((expiration - now) / 1000))) : 0),
    [expiration, now],
  );
  const time = `${String(Math.floor(secondsRemaining / 60)).padStart(2, '0')}:${String(secondsRemaining % 60).padStart(2, '0')}`;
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
        <Text style={[styles.title, { color: colors.foreground }]}>Share licence</Text>
        <Pressable testID="close-qr" accessibilityRole="button" onPress={() => router.back()}>
          <Text style={[styles.close, { color: colors.navy }]}>Close</Text>
        </Pressable>
      </View>
      <View style={styles.content}>
        {shareUrl && secondsRemaining > 0 ? (
          <QrCode value={shareUrl} color={colors.navy} backgroundColor={colors.card} />
        ) : (
          <View style={[styles.expiredPanel, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.expiredText, { color: colors.foreground }]}>QR code expired</Text>
          </View>
        )}
        <Text accessibilityLiveRegion="polite" style={[styles.expiry, { color: colors.red }]}>
          {secondsRemaining > 0 ? `QR expires ${time}` : 'QR expired'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    height: 62,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: { fontFamily: 'Inter_700Bold', fontSize: 20 },
  close: { fontFamily: 'Inter_600SemiBold', fontSize: 14 },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, gap: 18 },
  expiredPanel: {
    width: 252,
    height: 252,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  expiredText: { fontFamily: 'Inter_600SemiBold', fontSize: 16 },
  expiry: { fontFamily: 'Inter_700Bold', fontSize: 13, letterSpacing: 0.2 },
});
