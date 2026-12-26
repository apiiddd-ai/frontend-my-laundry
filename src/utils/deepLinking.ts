import * as Linking from "expo-linking";
import { Alert, Platform } from "react-native";

function normalizePhoneForWa(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}

export async function openWhatsAppChat(
  phoneNumber: string,
  orderCode: string,
  customMessage?: string,
) {
  const cleanPhone = normalizePhoneForWa(phoneNumber);
  const message =
    customMessage ??
    `Halo, saya ingin menanyakan status pesanan laundry dengan kode nota *${orderCode}*.`;
  const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;

  const canOpen = await Linking.canOpenURL(url);
  if (canOpen) {
    await Linking.openURL(url);
  } else {
    Alert.alert(
      "WhatsApp Tidak Tersedia",
      "Pastikan aplikasi WhatsApp sudah terpasang di perangkat Anda.",
    );
  }
}

export async function openExternalNavigation(
  latitude: number,
  longitude: number,
  label = "Titik Jemput/Antar",
) {
  const url = Platform.select({
    ios: `maps:0,0?q=${encodeURIComponent(label)}@${latitude},${longitude}`,
    android: `geo:${latitude},${longitude}?q=${latitude},${longitude}(${encodeURIComponent(label)})`,
    default: `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`,
  });

  if (url) {
    await Linking.openURL(url);
  }
}
