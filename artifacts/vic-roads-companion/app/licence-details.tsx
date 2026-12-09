import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Header, Screen } from '@/components/ui';
import { useColors } from '@/hooks/useColors';
import { useProfile } from '@/context/profile-context';

type LicenceTab = 'Permit' | 'Identity' | 'Age';

export default function LicenceDetailsScreen() {
  const colors = useColors();
  const router = useRouter();
  const { profile } = useProfile();
  const [tab, setTab] = useState<LicenceTab>('Permit');
  const [refreshing, setRefreshing] = useState(false);
  const refreshLicence = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 650);
  }, []);
  return (
    <Screen refreshing={refreshing} onRefresh={refreshLicence}>
      <Header title="View details" back />
      <View style={styles.body}>
        <View style={[styles.licenceHeader, { backgroundColor: colors.red }]}>
          <View><Text style={styles.headerSmall}>PROBATIONARY DRIVER LICENCE</Text><Text style={styles.headerCountry}>Victoria Australia</Text></View>
          <View style={styles.vicRoadsMini}><Text style={styles.vrText}>V</Text><Text style={styles.vrLabel}>VicRoads</Text></View>
        </View>
        <View style={[styles.shareArea, { backgroundColor: colors.mint }]}>
          {profile.photoUri ? (
            <Image source={{ uri: profile.photoUri }} style={styles.photo} />
          ) : (
            <View style={[styles.photoPlaceholder, { backgroundColor: colors.card }]}>
              <Feather name="user" size={22} color={colors.mutedForeground} />
              <Text style={[styles.placeholderText, { color: colors.mutedForeground }]}>No photo</Text>
            </View>
          )}
          <View style={[styles.sharePanel, { backgroundColor: colors.card }]}>
            <Text style={[styles.shareTitle, { color: colors.navy }]}>Share your licence</Text>
            <Text style={[styles.shareCopy, { color: colors.foreground }]}>Show your details securely when you need to.</Text>
            <Pressable testID="reveal-qr" onPress={() => router.push('/share-licence')} style={({ pressed }) => [styles.revealButton, { backgroundColor: colors.navy, opacity: pressed ? 0.8 : 1 }]}>
              <Feather name="maximize" size={14} color="#fff" />
              <Text style={styles.revealText}>Reveal QR code</Text>
            </Pressable>
          </View>
        </View>
        <View style={[styles.segmented, { backgroundColor: colors.muted }]}>
          {(['Permit', 'Identity', 'Age'] as LicenceTab[]).map((item) => <Pressable key={item} testID={`licence-tab-${item}`} onPress={() => setTab(item)} style={[styles.segment, tab === item && { backgroundColor: colors.navy }]}><Text style={[styles.segmentText, { color: tab === item ? '#fff' : colors.mutedForeground }]}>{item}</Text></Pressable>)}
        </View>
        {tab === 'Age' ? <AgeView /> : tab === 'Identity' ? <IdentityView profile={profile} /> : <PermitView profile={profile} />}
      </View>
    </Screen>
  );
}

function PermitView({ profile }: { profile: ReturnType<typeof useProfile>['profile'] }) {
  const colors = useColors();
  return (
    <View style={styles.identityBlock}>
      <Text style={[styles.personName, { color: colors.foreground }]}>{profile.fullName}</Text>
      <View style={[styles.rule, { backgroundColor: colors.border }]} />
      <View style={styles.detailGrid}>
        <View style={styles.gridCell}><Detail label="Permit number" value={profile.licenceNumber} /></View>
        <View style={[styles.gridCell, styles.gridCellRight, { borderLeftColor: colors.border }]}><Detail label="Expiry" value={profile.licenceExpiryDate} /></View>
        <View style={styles.gridCell}>
          <View style={styles.detail}>
            <Text style={[styles.detailLabel, { color: colors.mutedForeground }]}>Permit type</Text>
            <View style={styles.carLine}>
              <Text style={[styles.detailValue, { color: colors.foreground }]}>Car</Text>
              <View style={[styles.pBadge, { backgroundColor: colors.red }]}><Text style={styles.pBadgeText}>P</Text></View>
            </View>
          </View>
        </View>
        <View style={[styles.gridCell, styles.gridCellRight, { borderLeftColor: colors.border }]}>
          <Detail label="Date of birth" value={profile.dateOfBirth} />
        </View>
      </View>
      <View style={[styles.fullWidth, { borderBottomColor: colors.border }]}>
        <Detail label="Address" value={`${profile.addressLine1}, ${profile.addressLine2}`} />
      </View>
      <View style={styles.signatureWrap}>
        <Text style={[styles.detailLabel, { color: colors.mutedForeground }]}>Signature</Text>
        {profile.signatureUri
          ? <Image source={{ uri: profile.signatureUri }} style={styles.signature} />
          : <Text style={[styles.noSignature, { color: colors.mutedForeground }]}>No signature added</Text>}
      </View>
    </View>
  );
}

function IdentityView({ profile }: { profile: ReturnType<typeof useProfile>['profile'] }) {
  const colors = useColors();
  return <View style={styles.identityBlock}><Text style={[styles.personName, { color: colors.foreground }]}>Identity details</Text><View style={[styles.rule, { backgroundColor: colors.border }]} /><Detail label="Full name" value={profile.fullName} /><Detail label="Date of birth" value={profile.dateOfBirth} /><Detail label="Address" value={`${profile.addressLine1}, ${profile.addressLine2}`} /><Detail label="Licence number" value={profile.licenceNumber} /><Detail label="Licence expiry" value={profile.licenceExpiryDate} /></View>;
}

function AgeView() {
  const colors = useColors();
  return <View style={[styles.ageView, { backgroundColor: colors.mint }]}><View style={[styles.ageCheck, { backgroundColor: colors.success }]}><Feather name="check" size={27} color="#fff" /></View><Text style={[styles.ageTitle, { color: colors.navy }]}>Over 18</Text></View>;
}

function Detail({ label, value }: { label: string; value: string }) {
  const colors = useColors();
  return <View style={styles.detail}><Text style={[styles.detailLabel, { color: colors.mutedForeground }]}>{label}</Text><Text style={[styles.detailValue, { color: colors.foreground }]}>{value}</Text></View>;
}

const styles = StyleSheet.create({
  body: { paddingTop: 0 },
  licenceHeader: { minHeight: 60, paddingHorizontal: 18, paddingVertical: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerSmall: { color: '#fff', fontFamily: 'Inter_700Bold', fontSize: 12, letterSpacing: 0.35, maxWidth: 240 },
  headerCountry: { color: '#f5c8c9', fontFamily: 'Inter_500Medium', fontSize: 12, marginTop: 2 },
  vicRoadsMini: { alignItems: 'center', justifyContent: 'center' },
  vrText: { color: '#fff', fontFamily: 'Inter_700Bold', fontSize: 29, lineHeight: 29, fontStyle: 'italic' },
  vrLabel: { color: '#fff', fontSize: 8, fontFamily: 'Inter_600SemiBold', marginTop: -1 },
  shareArea: { minHeight: 220, padding: 14, paddingHorizontal: 18, flexDirection: 'row', gap: 12, alignItems: 'stretch' },
  photo: { width: '41%', height: 192, borderRadius: 5 },
  photoPlaceholder: { width: '41%', height: 192, borderRadius: 5, alignItems: 'center', justifyContent: 'center', gap: 5 },
  placeholderText: { fontFamily: 'Inter_500Medium', fontSize: 10 },
  sharePanel: { flex: 1, borderRadius: 5, padding: 13, justifyContent: 'center' },
  shareTitle: { fontFamily: 'Inter_700Bold', fontSize: 15, lineHeight: 20 },
  shareCopy: { fontFamily: 'Inter_400Regular', fontSize: 11.5, lineHeight: 16, marginTop: 7, marginBottom: 12 },
  revealButton: { alignSelf: 'flex-start', height: 34, borderRadius: 18, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 7 },
  revealText: { color: '#fff', fontFamily: 'Inter_600SemiBold', fontSize: 11.5 },
  segmented: { marginTop: 16, marginHorizontal: 18, borderRadius: 20, borderWidth: 1, borderColor: '#d9e3e5', padding: 3, flexDirection: 'row' },
  segment: { flex: 1, paddingVertical: 8, borderRadius: 16, alignItems: 'center' },
  segmentText: { fontFamily: 'Inter_600SemiBold', fontSize: 13 },
  identityBlock: { marginHorizontal: 18, paddingVertical: 25 },
  personName: { fontFamily: 'Inter_700Bold', fontSize: 21, letterSpacing: -0.4, marginBottom: 15 },
  detail: { paddingVertical: 11 },
  detailLabel: { fontFamily: 'Inter_500Medium', fontSize: 11.5, marginBottom: 5 },
  detailValue: { fontFamily: 'Inter_600SemiBold', fontSize: 14.5, lineHeight: 20 },
  rule: { height: StyleSheet.hairlineWidth, marginTop: 1 },
  detailGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  gridCell: { width: '50%', paddingRight: 12, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#d9e3e5' },
  gridCellRight: { paddingLeft: 14, paddingRight: 0, borderLeftWidth: StyleSheet.hairlineWidth },
  fullWidth: { borderBottomWidth: StyleSheet.hairlineWidth },
  carLine: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pBadge: { width: 24, height: 24, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  pBadgeText: { color: '#fff', fontFamily: 'Inter_700Bold', fontSize: 14 },
  signatureWrap: { paddingTop: 15 },
  signature: { width: 160, height: 48, resizeMode: 'cover', opacity: 0.72, marginTop: 4 },
  noSignature: { fontFamily: 'Inter_400Regular', fontSize: 13, marginTop: 3 },
  ageView: { borderRadius: 18, marginTop: 22, marginHorizontal: 18, padding: 28, alignItems: 'center' },
  ageCheck: { width: 54, height: 54, borderRadius: 27, justifyContent: 'center', alignItems: 'center' },
  ageTitle: { fontFamily: 'Inter_700Bold', fontSize: 24, marginTop: 16 },
});