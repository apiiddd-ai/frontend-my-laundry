import { ordersApi } from "@/api/endpoint";
import { useAuth } from "@/context/AuthContext";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import type { OrderDTO, OrderStatus } from "@/types/api";
import { MaterialIcons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/theme";

const STATUS_LABEL: Record<OrderStatus, string> = {
  queued: "ANTRE",
  processing: "DIPROSES",
  ready: "SIAP",
  completed: "SELESAI",
};

const STATUS_STEP_INDEX: Record<OrderStatus, number> = {
  queued: 0,
  processing: 1,
  ready: 2,
  completed: 3,
};

const formatRupiah = (val: number) =>
  "Rp " + Math.round(val).toLocaleString("id-ID");

const formatDateShort = (iso: string) => {
  const date = new Date(iso);
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function BerandaPelangganScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { isOffline } = useNetworkStatus();
  const [hasUnreadNotif, setHasUnreadNotif] = useState(false);

  const {
    data: orders = [],
    isLoading,
    isRefetching,
    refetch,
  } = useQuery<OrderDTO[]>({
    queryKey: ["orders"],
    queryFn: () => ordersApi.getAll(),
  });

  const activeOrders = useMemo(
    () => orders.filter((o) => o.status !== "completed"),
    [orders],
  );

  const completedOrders = useMemo(
    () => orders.filter((o) => o.status === "completed"),
    [orders],
  );

  const primaryActive = activeOrders[0] ?? null;
  const activeStep = primaryActive
    ? STATUS_STEP_INDEX[primaryActive.status]
    : 0;

  const handleLogout = async () => {
    await logout();
    router.replace("/login_akun");
  };

  const openOrderDetail = (orderId: number) => {
    router.push({
      pathname: "/nota_digital_detail_pesanan",
      params: { id: String(orderId) },
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Top App Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.iconBtn} onPress={handleLogout}>
          <MaterialIcons name="logout" size={22} color={Colors.onSurface} />
        </TouchableOpacity>
        <View style={styles.avatarCircle}>
          <MaterialIcons name="person" size={18} color={Colors.onPrimary} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => {
              refetch;
            }}
            tintColor={Colors.primary}
          />
        }
      >
        {/* Offline Banner */}
        {isOffline && (
          <View style={styles.offlineBanner}>
            <View style={styles.offlineLeft}>
              <MaterialIcons name="wifi-off" size={20} color={Colors.primary} />
              <Text style={styles.offlineText} numberOfLines={1}>
                Mode Offline: Menampilkan data tersimpan
              </Text>
            </View>
          </View>
        )}

        {/* Greeting & Notification */}
        <View style={styles.greetingRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.greetingSub}>Selamat datang,</Text>
            <Text style={styles.greetingName} numberOfLines={1}>
              Halo, {user?.name ?? "Pelanggan"}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.notifBtn}
            onPress={() => setHasUnreadNotif(false)}
          >
            <MaterialIcons
              name="notifications"
              size={24}
              color={Colors.onSurface}
            />
            {hasUnreadNotif && <View style={styles.notifDot} />}
          </TouchableOpacity>
        </View>

        {/* Primary CTA */}
        <TouchableOpacity
          style={styles.ctaCard}
          activeOpacity={0.85}
          onPress={() => router.push("/buat_pesanan")}
        >
          <View style={styles.ctaLeft}>
            <View style={styles.ctaIconWrap}>
              <MaterialIcons
                name="local-laundry-service"
                size={26}
                color={Colors.onPrimary}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.ctaTitle}>Pesan Laundry Sekarang</Text>
              <Text style={styles.ctaSub}>
                Jemput gratis • Pantau status real-time
              </Text>
            </View>
          </View>
          <MaterialIcons
            name="arrow-forward-ios"
            size={20}
            color={Colors.onPrimary}
          />
        </TouchableOpacity>

        {/* Loading State */}
        {isLoading && orders.length === 0 ? (
          <ActivityIndicator
            size="large"
            color={Colors.primary}
            style={{ marginVertical: 32 }}
          />
        ) : (
          <>
            {/* Pesanan Aktif */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Pesanan Aktif</Text>
                <Text style={styles.sectionBadge}>
                  {activeOrders.length} BERJALAN
                </Text>
              </View>

              {primaryActive ? (
                <TouchableOpacity
                  style={styles.activeOrderCard}
                  activeOpacity={0.85}
                  onPress={() => openOrderDetail(primaryActive.id)}
                >
                  <View style={styles.orderHeaderRow}>
                    <View style={styles.orderIdWrap}>
                      <MaterialIcons
                        name="receipt-long"
                        size={18}
                        color={Colors.primary}
                      />
                      <Text style={styles.orderIdText}>
                        {primaryActive.order_code}
                      </Text>
                    </View>
                    <View style={styles.statusPill}>
                      <Text style={styles.statusPillText}>
                        {STATUS_LABEL[primaryActive.status]}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.orderDetailBox}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.serviceName}>
                        {primaryActive.service?.service_name ??
                          "Layanan Laundry"}{" "}
                        - {primaryActive.weight_or_qty}{" "}
                        {primaryActive.service?.unit ?? "kg"}
                      </Text>
                      <Text style={styles.estText}>
                        {primaryActive.is_delivery
                          ? "Antar-Jemput"
                          : "Ambil Sendiri"}{" "}
                        • {formatDateShort(primaryActive.created_at)}
                      </Text>
                    </View>
                    <View style={{ alignItems: "flex-end" }}>
                      <Text style={styles.totalLabel}>Total</Text>
                      <Text style={styles.totalPrice}>
                        {formatRupiah(primaryActive.total_price)}
                      </Text>
                    </View>
                  </View>

                  {/* 4-Step Progress Tracker */}
                  <View style={styles.stepperGrid}>
                    {[
                      { label: "Antre", icon: "hourglass-top" as const },
                      { label: "Diproses", icon: "dry-cleaning" as const },
                      {
                        label: "Siap Diambil/Diantar",
                        icon: "inventory-2" as const,
                      },
                      { label: "Selesai", icon: "verified" as const },
                    ].map((step, idx) => {
                      const isDone = idx < activeStep;
                      const isCurrent = idx === activeStep;
                      return (
                        <View key={step.label} style={styles.stepItem}>
                          <View
                            style={[
                              styles.stepIcon,
                              isDone && {
                                backgroundColor: "rgba(86, 229, 169, 0.2)",
                              },
                              isCurrent && { backgroundColor: Colors.primary },
                              !isDone &&
                                !isCurrent && {
                                  backgroundColor:
                                    Colors.surfaceContainerHighest,
                                },
                            ]}
                          >
                            <MaterialIcons
                              name={isDone ? "check-circle" : step.icon}
                              size={18}
                              color={
                                isDone
                                  ? Colors.tertiary
                                  : isCurrent
                                    ? Colors.onPrimary
                                    : Colors.onSurfaceVariant
                              }
                            />
                          </View>
                          <Text
                            style={[
                              styles.stepLabel,
                              isDone && { color: Colors.tertiary },
                              isCurrent && { color: Colors.primary },
                            ]}
                          >
                            {step.label}
                          </Text>
                        </View>
                      );
                    })}
                  </View>
                </TouchableOpacity>
              ) : (
                <View style={styles.emptyCard}>
                  <Text style={styles.emptyText}>
                    Belum ada pesanan aktif saat ini.
                  </Text>
                </View>
              )}
            </View>

            {/* Riwayat Nota Digital */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Riwayat Nota Digital</Text>
                <Text style={styles.seeAllText}>
                  {completedOrders.length} SELESAI
                </Text>
              </View>

              {completedOrders.length > 0 ? (
                completedOrders.map((item) => (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.historyCard}
                    activeOpacity={0.8}
                    onPress={() => openOrderDetail(item.id)}
                  >
                    <View style={styles.historyLeft}>
                      <View style={styles.historyIcon}>
                        <MaterialIcons
                          name="receipt"
                          size={20}
                          color={Colors.tertiary}
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.historyId}>{item.order_code}</Text>
                        <Text style={styles.historyDesc} numberOfLines={1}>
                          {formatDateShort(item.created_at)} •{" "}
                          {item.service?.service_name ?? "Laundry"}{" "}
                          {item.weight_or_qty} {item.service?.unit ?? "kg"}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.historyRight}>
                      <Text style={styles.historyPrice}>
                        {formatRupiah(item.total_price)}
                      </Text>
                      <View style={styles.doneBadge}>
                        <Text style={styles.doneBadgeText}>SELESAI</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                ))
              ) : (
                <View style={styles.emptyCard}>
                  <Text style={styles.emptyText}>
                    Riwayat pesanan yang selesai akan muncul di sini.
                  </Text>
                </View>
              )}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.surface },
  topBar: {
    height: 60,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  iconBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 32, gap: 16 },
  offlineBanner: {
    backgroundColor: Colors.surfaceContainerHigh,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  offlineLeft: { flexDirection: "row", alignItems: "center", gap: 8, flex: 1 },
  offlineText: { fontSize: 12, color: Colors.onSurfaceVariant, flex: 1 },
  greetingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
  },
  greetingSub: { fontSize: 12, color: Colors.onSurfaceVariant },
  greetingName: { fontSize: 24, fontWeight: "700", color: Colors.onSurface },
  notifBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.surfaceContainer,
    alignItems: "center",
    justifyContent: "center",
  },
  notifDot: {
    position: "absolute",
    top: 11,
    right: 12,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary,
  },
  ctaCard: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  ctaLeft: { flexDirection: "row", alignItems: "center", gap: 14, flex: 1 },
  ctaIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(0, 53, 74, 0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  ctaTitle: { fontSize: 18, fontWeight: "600", color: Colors.onPrimary },
  ctaSub: { fontSize: 12, color: "rgba(0, 53, 74, 0.8)", marginTop: 2 },
  section: { gap: 10 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: { fontSize: 18, fontWeight: "600", color: Colors.onSurface },
  sectionBadge: { fontSize: 11, fontWeight: "700", color: Colors.primary },
  seeAllText: { fontSize: 13, fontWeight: "600", color: Colors.primary },
  activeOrderCard: {
    backgroundColor: Colors.surfaceContainer,
    borderRadius: 16,
    padding: 16,
    gap: 14,
  },
  orderHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  orderIdWrap: { flexDirection: "row", alignItems: "center", gap: 6 },
  orderIdText: { fontSize: 13, fontWeight: "600", color: Colors.onSurface },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "rgba(142, 213, 255, 0.15)",
  },
  statusPillText: { fontSize: 11, fontWeight: "700", color: Colors.primary },
  orderDetailBox: {
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: 14,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  serviceName: { fontSize: 15, fontWeight: "600", color: Colors.onSurface },
  estText: { fontSize: 12, color: Colors.onSurfaceVariant, marginTop: 2 },
  totalLabel: { fontSize: 12, color: Colors.onSurfaceVariant },
  totalPrice: { fontSize: 18, fontWeight: "600", color: Colors.primary },
  stepperGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 4,
  },
  stepItem: { flex: 1, alignItems: "center", gap: 6 },
  stepIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  stepLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.onSurfaceVariant,
    textAlign: "center",
  },
  emptyCard: {
    backgroundColor: Colors.surfaceContainer,
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
  },
  emptyText: { fontSize: 13, color: Colors.onSurfaceVariant },
  historyCard: {
    backgroundColor: Colors.surfaceContainer,
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  historyLeft: { flexDirection: "row", alignItems: "center", gap: 10, flex: 1 },
  historyIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(86, 229, 169, 0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  historyId: { fontSize: 13, fontWeight: "600", color: Colors.onSurface },
  historyDesc: { fontSize: 12, color: Colors.onSurfaceVariant, marginTop: 2 },
  historyRight: { alignItems: "flex-end", gap: 4 },
  historyPrice: { fontSize: 13, fontWeight: "600", color: Colors.onSurface },
  doneBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: "rgba(86, 229, 169, 0.15)",
  },
  doneBadgeText: { fontSize: 10, fontWeight: "700", color: Colors.tertiary },
});
