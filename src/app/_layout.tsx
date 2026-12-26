import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";
import { asyncStoragePersister, queryClient } from "@/api/queryClient";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { useAppStateSync } from "@/hooks/useAppStateSync";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { usePushNotifications } from "@/hooks/usePushNotifications";

function AppShell() {
  const { user } = useAuth();
  const { isOffline } = useNetworkStatus();

  // Auto-refetch saat aplikasi kembali ke foreground
  useAppStateSync();

  // Minta izin notifikasi secara tertunda setelah user berhasil login
  usePushNotifications(Boolean(user));

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      {isOffline && (
        <View style={styles.offlineBanner}>
          <Text style={styles.offlineText}>
            Mode Offline: Menampilkan data tersimpan
          </Text>
        </View>
      )}
      <Stack screenOptions={{ headerShown: false }} />
    </View>
  );
}

export default function RootLayout() {
  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{ persister: asyncStoragePersister }}
    >
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </PersistQueryClientProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0b1326" },
  offlineBanner: {
    backgroundColor: "#ffb4ab",
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  offlineText: {
    color: "#3b0a07",
    fontSize: 12,
    fontWeight: "600",
  },
});