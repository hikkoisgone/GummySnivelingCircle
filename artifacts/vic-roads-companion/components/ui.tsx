import { Feather, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { PropsWithChildren } from 'react';
import { Image, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';
import { useProfile } from '@/context/profile-context';

export const iconAsset = require('../assets/images/icon.png');
export const licencePhoto = require('../assets/images/licence-photo.jpg');
export const signatureAsset = require('../assets/images/signature.jpg');

export function BrandMark({
  size = 34,
  onPress,
  onLongPress,
  accessibilityLabel,
  accessibilityHint,
  testID,
}: {
  size?: number;
  onPress?: () => void;
  onLongPress?: () => void;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  testID?: string;
}) {
  const image = <Image source={iconAsset} style={{ width: size, height: size, borderRadius: size * 0.22 }} />;

  if (!onPress && !onLongPress) return image;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      delayLongPress={900}
      hitSlop={8}
      onLongPress={onLongPress}
      onPress={onPress}
      testID={testID}
      style={({ pressed }) => ({ opacity: pressed ? 0.72 : 1 })}
    >
      {image}
    </Pressable>
  );
}

export function Screen({ children, scroll = true, lavender = false, refreshing = false, onRefresh }: PropsWithChildren<{ scroll?: boolean; lavender?: boolean; refreshing?: boolean; onRefresh?: () => void }>) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const content = (
    <View style={[styles.screen, { backgroundColor: lavender ? colors.paleLavender : colors.background, paddingTop: insets.top }]}>
      {children}
    </View>
  );
  if (!scroll) return content;
  return <ScrollView
    contentInsetAdjustmentBehavior="never"
    showsVerticalScrollIndicator={false}
    refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} colors={[colors.primary]} /> : undefined}
    style={{ backgroundColor: lavender ? colors.paleLavender : colors.background }}
    contentContainerStyle={{ paddingBottom: 110 }}
  >{content}</ScrollView>;
}

export function Header({ title, back, right }: { title: string; back?: boolean; right?: React.ReactNode }) {
  const colors = useColors();
  const router = useRouter();
  return (
    <View style={[styles.header, { borderBottomColor: colors.border }]}>
      {back ? (
        <Pressable accessibilityRole="button" testID="header-back" onPress={() => router.back()} style={styles.headerIcon}>
          <Feather name="arrow-left" size={22} color={colors.foreground} />
        </Pressable>
      ) : <View style={{ width: 36 }} />}
      <Text style={[styles.headerTitle, { color: colors.foreground }]}>{title}</Text>
      <View style={styles.headerRight}>{right}</View>
    </View>
  );
}

export function LinkRow({ title, subtitle, icon = 'external-link', onPress }: { title: string; subtitle?: string; icon?: keyof typeof Feather.glyphMap; onPress: () => void }) {
  const colors = useColors();
  return (
    <Pressable testID={`link-${title}`} onPress={onPress} style={({ pressed }) => [styles.linkRow, { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.72 : 1 }]}>
      <View style={{ flex: 1 }}>
        <Text style={[styles.linkTitle, { color: colors.foreground }]}>{title}</Text>
        {subtitle ? <Text style={[styles.linkSubtitle, { color: colors.mutedForeground }]}>{subtitle}</Text> : null}
      </View>
      <Feather name={icon} size={18} color={colors.navy} />
    </Pressable>
  );
}

export function SectionLabel({ children }: PropsWithChildren) {
  const colors = useColors();
  return <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>{children}</Text>;
}

export function LicenceCard({ onPress, compact = false }: { onPress: () => void; compact?: boolean }) {
  const colors = useColors();
  return (
    <Pressable testID="licence-card" onPress={onPress} style={({ pressed }) => [styles.licenceCard, compact && styles.compactLicenceCard, { opacity: pressed ? 0.9 : 1 }]}>
      <LinearGradient colors={compact ? [colors.navy, colors.navySoft] : [colors.navySoft, colors.navy]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      {compact ? (
        <>
          <View style={styles.compactLicenceCopy}>
            <Text style={styles.compactLicenceTitle}>My licence</Text>
            <Text style={styles.compactLicenceHint}>Tap to view licence</Text>
          </View>
          <Feather name="maximize-2" size={19} color="#fff" style={styles.compactLicenceIcon} />
        </>
      ) : (
        <>
          <View style={styles.licenceTop}>
            <View><Text style={styles.licenceOverline}>VICTORIA</Text><Text style={styles.licenceTitle}>My licence</Text></View>
            <BrandMark size={31} />
          </View>
          <View style={styles.licenceBottom}><Text style={styles.licenceHint}>Tap to view licence</Text><Feather name="external-link" size={18} color="#fff" /></View>
        </>
      )}
    </Pressable>
  );
}

export function HomeServiceCard({ title, kind, onPress }: { title: string; kind: 'demerit' | 'vehicles'; onPress?: () => void }) {
  const colors = useColors();
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.serviceCard, { backgroundColor: colors.card, opacity: pressed ? 0.72 : 1 }]}>
      <View style={styles.serviceIcon}>
        {kind === 'demerit' ? (
          <View style={styles.demeritIcon}>
            <View style={[styles.demeritRail, { backgroundColor: colors.navy }]} />
            <View style={[styles.demeritKnob, { backgroundColor: colors.leaf, borderColor: colors.mint }]} />
          </View>
        ) : (
          <View style={styles.vehicleIcon}>
            <Ionicons name="car-outline" size={22} color={colors.navy} />
            <View style={[styles.treeBack, { borderBottomColor: colors.leaf }]} />
            <View style={[styles.treeFront, { borderBottomColor: colors.leaf }]} />
          </View>
        )}
      </View>
      <Text style={[styles.serviceTitle, { color: colors.foreground }]}>{title}</Text>
    </Pressable>
  );
}

export const styles = StyleSheet.create({
  screen: { flex: 1, minHeight: '100%' },
  header: { height: 62, backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, borderBottomWidth: StyleSheet.hairlineWidth },
  headerTitle: { fontSize: 20, fontFamily: 'Inter_600SemiBold', letterSpacing: -0.3 },
  headerIcon: { width: 36, height: 36, justifyContent: 'center' },
  headerRight: { width: 50, alignItems: 'flex-end' },
  linkRow: { minHeight: 76, borderRadius: 15, borderWidth: 1, paddingHorizontal: 17, paddingVertical: 15, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  linkTitle: { fontSize: 15, fontFamily: 'Inter_600SemiBold', marginBottom: 5 },
  linkSubtitle: { fontSize: 12.5, fontFamily: 'Inter_400Regular', lineHeight: 18 },
  sectionLabel: { fontSize: 12, fontFamily: 'Inter_600SemiBold', textTransform: 'uppercase', letterSpacing: 1.1, marginBottom: 11 },
  licenceCard: { height: 164, borderRadius: 20, overflow: 'hidden', padding: 19, justifyContent: 'space-between', shadowColor: '#102d4a', shadowOpacity: 0.2, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 4 },
  compactLicenceCard: { padding: 29, justifyContent: 'flex-start' },
  compactLicenceCopy: { gap: 9 },
  compactLicenceTitle: { color: '#fff', fontSize: 22, fontFamily: 'Inter_600SemiBold', letterSpacing: -0.4 },
  compactLicenceHint: { color: '#fff', fontSize: 15, fontFamily: 'Inter_600SemiBold' },
  compactLicenceIcon: { position: 'absolute', right: 20, top: 28 },
  licenceTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  licenceOverline: { color: '#b9d0da', fontSize: 10, letterSpacing: 2, fontFamily: 'Inter_600SemiBold' },
  licenceTitle: { color: '#fff', fontSize: 26, fontFamily: 'Inter_700Bold', marginTop: 7, letterSpacing: -0.7 },
  licenceBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  licenceHint: { color: '#d8e6e9', fontSize: 13, fontFamily: 'Inter_500Medium' },
  serviceCard: { width: '100%', height: 115, borderRadius: 17, paddingHorizontal: 22, paddingTop: 21, shadowColor: '#1d3c4d', shadowOpacity: 0.05, shadowRadius: 7, shadowOffset: { width: 0, height: 3 }, elevation: 1 },
  serviceIcon: { height: 28, justifyContent: 'center', alignItems: 'flex-start', paddingLeft: 8 },
  serviceTitle: { fontSize: 21, fontFamily: 'Inter_600SemiBold', lineHeight: 27, marginTop: 18, letterSpacing: -0.4 },
  demeritIcon: { width: 36, height: 22, justifyContent: 'center', alignItems: 'center' },
  demeritRail: { width: 31, height: 5, borderRadius: 3 },
  demeritKnob: { position: 'absolute', width: 16, height: 16, borderRadius: 8, borderWidth: 4 },
  vehicleIcon: { width: 43, height: 28, justifyContent: 'flex-end', position: 'relative' },
  treeBack: { position: 'absolute', right: 1, bottom: 4, width: 0, height: 0, borderLeftWidth: 9, borderRightWidth: 9, borderBottomWidth: 23, borderLeftColor: 'transparent', borderRightColor: 'transparent' },
  treeFront: { position: 'absolute', right: 9, bottom: 4, width: 0, height: 0, borderLeftWidth: 7, borderRightWidth: 7, borderBottomWidth: 16, borderLeftColor: 'transparent', borderRightColor: 'transparent' },
});