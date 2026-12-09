import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Header, LinkRow, Screen, SectionLabel } from '@/components/ui';

export default function PaymentsScreen() {
  const router = useRouter();
  const openService = (title: string, description: string) => router.push(`/service-info?title=${encodeURIComponent(title)}&description=${encodeURIComponent(description)}`);
  return <Screen lavender><Header title="Payments" /><View style={styles.wrap}><SectionLabel>Payments & account</SectionLabel><LinkRow title="Manage payment methods" subtitle="Store your credit card and bank account details to make payments" icon="chevron-right" onPress={() => openService('Payment methods', 'Manage the payment methods available for VicRoads services.')} /><LinkRow title="Direct debit payments" subtitle="Manage direct debit preferences" icon="chevron-right" onPress={() => openService('Direct debit payments', 'Review and manage your direct debit preferences.')} /><LinkRow title="Transaction history" subtitle="View recent transactions made using your VicRoads account" icon="chevron-right" onPress={() => openService('Transaction history', 'Review payments and transactions linked to your account.')} /></View></Screen>;
}

const styles = StyleSheet.create({ wrap: { paddingHorizontal: 18, paddingTop: 24 } });