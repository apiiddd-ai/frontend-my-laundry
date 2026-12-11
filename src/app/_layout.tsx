import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Colors } from "../constants/theme";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.surface },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="login_akun/index" />
        <Stack.Screen name="daftar_akun_baru/index" />
        <Stack.Screen name="beranda_pelanggan/index" />
        <Stack.Screen name="buat_pesanan/index" />
        <Stack.Screen name="nota_digital_detail_pesanan/index" />
        <Stack.Screen name="admin_dashboard/index" />
        <Stack.Screen name="kelola_pesanan_lokasi_admin/index" />
        <Stack.Screen name="manajemen_layanan_tarif/index" />
      </Stack>
    </SafeAreaProvider>
  );
}
