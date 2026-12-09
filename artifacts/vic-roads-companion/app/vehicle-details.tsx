import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Header, Screen } from '@/components/ui';
import { useColors } from '@/hooks/useColors';

export default function VehicleDetailsScreen() {
  const colors = useColors();
  const router = useRouter();
  return (
    <Screen lavender>
      <Header title="My registered vehicle" back />
      <View style={styles.content}>
        <View style={[styles.vehicleCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.vehicleIcon, { backgroundColor: colors.mint }]}>
            <Feather name="truck" size={25} color={colors.navy} />
          </View>
          <Text style={[styles.vehicleName, { color: colors.foreground }]}>Toyota Corolla</Text>
          <Text style={[styles.vehicleMeta, { color: colors.mutedForeground }]}>Passenger vehicle · Current registration</Text>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <Detail label="Registration number" value="1ABC234" colors={colors} />
          <Detail label="Registration expiry" value="30/01/2027" colors={colors} />
          <Detail label="Garage address" value="Oak Park, Victoria" colors={colors} />
        </View>
        <Text testID="vehicle-details-back" onPress={() => router.back()} style={[styles.backHint, { color: colors.navy }]}>Back to vehicles</Text>
      </View>
    </Screen>
  );
}

function Detail({ label, value, colors }: { label: string; value: string; colors: ReturnType<typeof useColors> }) {
  return <View style={styles.detail}><Text style={[styles.label, { color: colors.mutedForeground }]}>{label}</Text><Text style={[styles.value, { color: colors.foreground }]}>{value}</Text></View>;
}

const styles = StyleSheet.create({
  content: { padding: 18 },
  vehicleCard: { borderRadius: 19, borderWidth: 1, padding: 20 },
  vehicleIcon: { width: 54, height: 54, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  vehicleName: { fontFamily: 'Inter_700Bold', fontSize: 23, letterSpacing: -0.5, marginTop: 18 },
  vehicleMeta: { fontFamily: 'Inter_400Regular', fontSize: 13, marginTop: 6 },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: 18 },
  detail: { paddingVertical: 9 },
  label: { fontFamily: 'Inter_500Medium', fontSize: 11.5, marginBottom: 4 },
  value: { fontFamily: 'Inter_600SemiBold', fontSize: 15 },
  backHint: { fontFamily: 'Inter_600SemiBold', fontSize: 14, marginTop: 22, paddingHorizontal: 2 },
});