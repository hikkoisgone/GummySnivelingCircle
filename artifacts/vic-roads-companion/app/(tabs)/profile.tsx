import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BrandMark, Header, LinkRow, LicenceCard, Screen, SectionLabel } from '@/components/ui';
import { useColors } from '@/hooks/useColors';
import { useProfile } from '@/context/profile-context';

export default function ProfileScreen() {
  const colors = useColors();
  const router = useRouter();
  const { profile } = useProfile();
  const symbolTaps = useRef<number[]>([]);
  const openService = (title: string, description: string) => router.push(`/service-info?title=${encodeURIComponent(title)}&description=${encodeURIComponent(description)}`);
  const openAdmin = () => {
    symbolTaps.current = [];
    router.push('/admin-panel');
  };
  const handleSymbolTap = () => {
    const now = Date.now();
    const recentTaps = [...symbolTaps.current, now].filter((timestamp) => now - timestamp <= 1400);
    symbolTaps.current = recentTaps;

    if (recentTaps.length >= 5) openAdmin();
  };
  return <Screen><Header title="Profile" /><View style={styles.wrap}><View style={styles.profileHead}><BrandMark size={39} onPress={handleSymbolTap} onLongPress={openAdmin} accessibilityLabel="VicRoads symbol" accessibilityHint="Tap five times quickly, or press and hold, to open the profile editor." testID="vic-roads-symbol" /><View><Text style={[styles.eyebrow, { color: colors.mutedForeground }]}>YOUR VICROADS ACCOUNT</Text><Text style={[styles.name, { color: colors.foreground }]}>Hi {profile.firstName}</Text></View></View><SectionLabel>Account</SectionLabel><LinkRow title="Personal information" icon="chevron-right" onPress={() => openService('Personal information', 'Review the personal information currently saved in your VicRoads companion profile.')} /><LinkRow title="Security settings" icon="chevron-right" onPress={() => openService('Security settings', 'Review the security options available for your account.')} /><LinkRow title="Passcode settings" icon="chevron-right" onPress={() => openService('Passcode settings', 'Manage the passcode settings used to protect your licence details.')} /><LinkRow title="Help and support" icon="chevron-right" onPress={() => openService('Help and support', 'Find guidance for using the VicRoads companion.')} /><LinkRow title="Provide feedback" icon="chevron-right" onPress={() => openService('Provide feedback', 'Tell us what would make this companion more useful.')} /><View style={styles.licenceLabel}><SectionLabel>Documents</SectionLabel></View><LicenceCard onPress={() => router.push('/licence-details')} /><Pressable testID="admin-panel" onPress={() => router.push('/admin-panel')} style={({ pressed }) => [styles.admin, { backgroundColor: colors.navy, opacity: pressed ? 0.82 : 1 }]}><Feather name="edit-3" size={17} color="#fff" /><Text style={styles.adminText}>Admin Panel</Text><Feather name="arrow-up-right" size={16} color="#fff" /></Pressable></View></Screen>;
}

const styles = StyleSheet.create({ wrap: { paddingHorizontal: 18, paddingTop: 24 }, profileHead: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 32 }, eyebrow: { fontFamily: 'Inter_600SemiBold', fontSize: 10, letterSpacing: 1.1, marginBottom: 5 }, name: { fontFamily: 'Inter_700Bold', fontSize: 26, letterSpacing: -0.7 }, licenceLabel: { marginTop: 20 }, admin: { height: 52, borderRadius: 15, marginTop: 14, paddingHorizontal: 17, flexDirection: 'row', alignItems: 'center', gap: 10 }, adminText: { color: '#fff', fontFamily: 'Inter_600SemiBold', flex: 1, fontSize: 14 } });