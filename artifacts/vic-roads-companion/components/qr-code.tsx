import React from 'react';
import { StyleSheet, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

export function QrCode({
  value,
  color,
  backgroundColor,
  size = 252,
}: {
  value: string;
  color: string;
  backgroundColor: string;
  size?: number;
}) {
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="Temporary profile-sharing QR code"
      testID="licence-share-qr"
      style={[styles.code, { width: size, height: size }]}
    >
      <QRCode value={value} size={size} color={color} backgroundColor={backgroundColor} quietZone={10} ecl="M" />
    </View>
  );
}

const styles = StyleSheet.create({
  code: { alignItems: 'center', justifyContent: 'center' },
});
