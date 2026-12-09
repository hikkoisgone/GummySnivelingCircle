import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BrandMark, HomeServiceCard, LicenceCard, Screen } from '@/components/ui';
import { useColors } from '@/hooks/useColors';
import { useProfile } from '@/context/profile-context';

export default function HomeScreen() {
  const colors = useColors();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { profile, ready } = useProfile();
  if (!ready) return <View style={[styles.loading, { backgroundColor: colors.paleBlue }]}><View style={[styles.skeleton, { backgroundColor: colors.muted }]} /><View style={[styles.skeletonWide, { backgroundColor: colors.muted }]} /></View>;
  return (
    <Screen scroll={false}>
      <StatusBar style="dark" />
      <View style={[styles.content, { backgroundColor: colors.homeBackground, paddingBottom: insets.bottom + 58 }]}>
        <View style={styles.profileLine}>
          <BrandMark size={58} />
          <Text style={[styles.greeting, { color: colors.foreground }]}>Hi {profile.firstName}</Text>
        </View>
        <View style={styles.services}>
          <HomeServiceCard title="Demerit points balance" kind="demerit" onPress={() => router.push('/service-info?title=Demerit%20points%20balance&description=Review%20your%20current%20demerit%20points%20and%20the%20probationary%20driver%20limit.')} />
          <HomeServiceCard title="Registered vehicles" kind="vehicles" onPress={() => router.push('/vehicles')} />
        </View>
        <View style={styles.licenceArea}>
          <LicenceCard compact onPress={() => router.push('/licence-details')} />
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, paddingHorizontal: 20, paddingTop: Platform.OS === 'ios' ? 31 : 20 },
  profileLine: { flexDirection: 'row', alignItems: 'center', height: 58 },
  greeting: { fontFamily: 'Inter_600SemiBold', fontSize: 21, letterSpacing: -0.5, marginLeft: 14 },
  services: { marginTop: 37, gap: 11 },
  licenceArea: { flex: 1, justifyContent: 'flex-end' },
  loading: { flex: 1, padding: 24, paddingTop: 90 },
  skeleton: { width: 110, height: 28, borderRadius: 8 },
  skeletonWide: { width: '100%', height: 155, borderRadius: 18, marginTop: 44 },
});
