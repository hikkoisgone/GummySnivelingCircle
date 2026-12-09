import React from 'react';
import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Header, LinkRow, Screen, SectionLabel } from '@/components/ui';

export default function VehiclesScreen() {
  const router = useRouter();
  const openService = (title: string, description: string) => router.push(`/service-info?title=${encodeURIComponent(title)}&description=${encodeURIComponent(description)}`);
  return <Screen lavender><Header title="Vehicles" /><View style={styles.wrap}><View style={{ marginBottom: 22 }}><SectionLabel>Vehicle services</SectionLabel><LinkRow title="My registered vehicles" subtitle="View all registered vehicles" icon="chevron-right" onPress={() => router.push('/vehicle-details')} /></View><View style={{ marginBottom: 22 }}><SectionLabel>Registration</SectionLabel><LinkRow title="Manage registration renewal" subtitle="Renew your registration when it's due" icon="chevron-right" onPress={() => openService('Registration renewal', 'Review your registration status and renewal details.')} /><LinkRow title="Change your garage address" icon="chevron-right" onPress={() => openService('Garage address', 'Update the address where your vehicle is normally kept.')} /><LinkRow title="Apprentice registration discount" icon="chevron-right" onPress={() => openService('Apprentice registration discount', 'Review eligibility and supporting documents for the apprentice discount.')} /></View><View><SectionLabel>Permits & reports</SectionLabel><LinkRow title="Unregistered vehicle permits" icon="chevron-right" onPress={() => openService('Unregistered vehicle permits', 'Review permit options for moving an unregistered vehicle legally.')} /><LinkRow title="My vehicle reports" icon="chevron-right" onPress={() => openService('My vehicle reports', 'View your available vehicle history and inspection reports.')} /></View></View></Screen>;
}

const styles = StyleSheet.create({ wrap: { paddingHorizontal: 18, paddingTop: 24 } });