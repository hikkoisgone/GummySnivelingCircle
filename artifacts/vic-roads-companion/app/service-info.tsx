import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { Header, Screen } from '@/components/ui';
import { useColors } from '@/hooks/useColors';

export default function ServiceInfoScreen() {
  const colors = useColors();
  const router = useRouter();
  const params = useLocalSearchParams<{ title?: string; description?: string }>();
  const title = params.title || 'Service';
  const description = params.description || 'Review this service and its available information.';

  return (
    <Screen lavender>
      <Header title={title} back />
      <View style={styles.content}>
        <View style={[styles.icon, { backgroundColor: colors.mint }]}>
          <Feather name="check-circle" size={28} color={colors.success} />
        </View>
        <Text style={[styles.title, { color: colors.foreground }]}>{title}</Text>
        <Text style={[styles.description, { color: colors.mutedForeground }]}>{description}</Text>
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.navy }]}>Service information</Text>
          <Text style={[styles.cardCopy, { color: colors.mutedForeground }]}>This section is ready for the latest account information and actions when the service is connected.</Text>
        </View>
        <Text testID="service-info-back" onPress={() => router.back()} style={[styles.backHint, { color: colors.navy }]}>Back to services</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 22 },
  icon: { width: 56, height: 56, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: 'Inter_700Bold', fontSize: 25, letterSpacing: -0.5, marginTop: 22 },
  description: { fontFamily: 'Inter_400Regular', fontSize: 15, lineHeight: 22, marginTop: 9 },
  card: { borderWidth: 1, borderRadius: 17, padding: 18, marginTop: 28 },
  cardTitle: { fontFamily: 'Inter_700Bold', fontSize: 16 },
  cardCopy: { fontFamily: 'Inter_400Regular', fontSize: 13, lineHeight: 19, marginTop: 8 },
  backHint: { fontFamily: 'Inter_600SemiBold', fontSize: 14, marginTop: 24 },
});