import { ordersApi } from "@/api/endpoint";
import { useAuth } from "@/context/AuthContext";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import type { OrderDTO, OrderStatus } from "@/types/api";
import { openWhatsAppChat } from "@/utils/deepLinking";
import { MaterialIcons } from "@expo/vector-icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/theme";

const FILTERS: { key: "semua" | OrderStatus; label: string }[] = [
  { key: "semua", label: "Semua" },
  { key: "queued", label: "Antre" },
  { key: "processing", label: "Diproses" },
  { key: "ready", label: "Siap" },
  { key: "completed", label: "Selesai" },
];

const STATUS_LABEL: Record<OrderStatus, string> = {
  queued: "ANTRE",
  processing: "DIPROSES",
  ready: "SIAP",
  completed: "SELESAI",
};

const NEXT_STATUS: Partial<
  Record<OrderStatus, { next: OrderStatus; cta: string }>
> = {
  queued: { next: "processing", cta: "Mulai Cuci" },
  processing: { next: "ready", cta: "Tandai Siap" },
  ready: { next: "completed", cta: "Selesaikan" },
};

const formatRupiah = (val: number) =>
  "Rp " + Math.round(val).toLocaleString("id-ID");

export default function AdminDashboardScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { logout } = useAuth();
  const { isOffline } = useNetworkStatus();
  const [filter, setFilter] = useState<"semua" | OrderStatus>("semua");

  const {
    data: orders = [],
    isLoading,
    isRefetching,
    refetch,
  } = useQuery<OrderDTO[]>({
    queryKey: ["orders"],
    queryFn: () => ordersApi.getAll(),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: OrderStatus }) =>
      ordersApi.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
    onError: () => {
      Alert.alert("Gagal", "Tidak dapat memperbarui status pesanan.");
    },
  });

  const metrics = useMemo(() => {
    return {
      queued: orders.filter((o) => o.status === "queued").length,
      processing: orders.filter((o) => o.status === "processing").length,
      ready: orders.filter((o) => o.status === "ready").length,
    };
  }, [orders]);

  const filtered = useMemo(
    () =>
      filter === "semua" ? orders : orders.filter((o) => o.status === filter),
    [orders, filter],
  );

  const handleLogout = async () => {
    await logout();
    router.replace("/login_akun");
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Admin Order Dashboard</Text>
        <TouchableOpacity style={styles.avatarCircle} onPress={handleLogout}>
          <MaterialIcons name="logout" size={18} color={Colors.onPrimary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => void refetch()}
            tintColor={Colors.primary}
          />
        }
      >
        {/* Top Summary Metrics */}
        <View style={styles.metricsRow}>
          <TouchableOpacity
            style={styles.metricCard}
            onPress={() => setFilter("queued")}
          >
            <View style={styles.metricTop}>
              <View
                style={[
                  styles.metricIcon,
                  { backgroundColor: Colors.secondaryContainer },
                ]}
              >
                <MaterialIcons
                  name="hourglass-top"
                  size={18}
                  color={Colors.onSecondaryContainer}
                />
              </View>
              <Text style={styles.metricLabel}>ANTRE</Text>
            </View>
            <View style={styles.metricBottom}>
              <Text style={styles.metricVal}>{metrics.queued}</Text>
              <Text style={styles.metricUnit}>order</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.metricCard}
            onPress={() => setFilter("processing")}
          >
            <View style={styles.metricTop}>
              <View
                style={[
                  styles.metricIcon,
                  { backgroundColor: "rgba(142, 213, 255, 0.15)" },
                ]}
              >
                <MaterialIcons
                  name="local-laundry-service"
                  size={18}
                  color={Colors.primary}
                />
              </View>
              <Text style={[styles.metricLabel, { color: Colors.primary }]}>
                PROSES
              </Text>
            </View>
            <View style={styles.metricBottom}>
              <Text style={[styles.metricVal, { color: Colors.primary }]}>
                {metrics.processing}
              </Text>
              <Text style={styles.metricUnit}>order</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.metricCard}
            onPress={() => setFilter("ready")}
          >
            <View style={styles.metricTop}>
              <View
                style={[
                  styles.metricIcon,
                  { backgroundColor: "rgba(86, 229, 169, 0.15)" },
                ]}
              >
                <MaterialIcons
                  name="check-circle"
                  size={18}
                  color={Colors.tertiary}
                />
              </View>
              <Text style={[styles.metricLabel, { color: Colors.tertiary }]}>
                SIAP
              </Text>
            </View>
            <View style={styles.metricBottom}>
              <Text style={[styles.metricVal, { color: Colors.tertiary }]}>
                {metrics.ready}
              </Text>
              <Text style={styles.metricUnit}>order</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Filter Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsRow}
        >
          {FILTERS.map((t) => {
            const active = filter === t.key;
            return (
              <TouchableOpacity
                key={t.key}
                style={[styles.tabPill, active && styles.tabPillActive]}
                onPress={() => setFilter(t.key)}
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>
                  {t.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Order Cards */}
        {isLoading && orders.length === 0 ? (
          <ActivityIndicator
            size="large"
            color={Colors.primary}
            style={{ marginVertical: 32 }}
          />
        ) : filtered.length === 0 ? (
          <View style={styles.emptyBox}>
            <MaterialIcons
              name="dry-cleaning"
              size={28}
              color={Colors.primary}
            />
            <Text style={styles.emptyTitle}>Belum Ada Pesanan</Text>
            <Text style={styles.emptySub}>
              Tidak ada cucian pada kategori status ini saat ini.
            </Text>
          </View>
        ) : (
          filtered.map((order) => {
            const transition = NEXT_STATUS[order.status];
            const customerPhone = order.customer?.phone_number ?? "";
            const isUpdating =
              updateStatusMutation.isPending &&
              updateStatusMutation.variables?.id === order.id;

            return (
              <TouchableOpacity
                key={order.id}
                style={[
                  styles.orderCard,
                  order.status === "completed" && { opacity: 0.85 },
                ]}
                activeOpacity={0.85}
                onPress={() =>
                  router.push({
                    pathname: "/kelola_pesanan_lokasi_admin",
                    params: { id: String(order.id) },
                  })
                }
              >
                <View style={styles.cardTop}>
                  <Text style={styles.orderCode}>{order.order_code}</Text>
                  <View style={styles.statusChip}>
                    <Text style={styles.statusChipText}>
                      {STATUS_LABEL[order.status]}
                    </Text>
                  </View>
                </View>

                <Text style={styles.customerName} numberOfLines={1}>
                  {order.customer?.name ?? "Pelanggan"} • {customerPhone || "-"}
                </Text>

                <View style={styles.serviceRow}>
                  <Text style={styles.serviceText} numberOfLines={1}>
                    {order.service?.service_name ?? "Layanan Laundry"} –{" "}
                    {order.weight_or_qty} {order.service?.unit ?? "kg"}
                  </Text>
                  <View style={styles.deliveryChip}>
                    <MaterialIcons
                      name={order.is_delivery ? "local-shipping" : "storefront"}
                      size={14}
                      color={Colors.onSurfaceVariant}
                    />
                    <Text style={styles.deliveryChipText}>
                      {order.is_delivery ? "Antar-Jemput" : "Ambil Sendiri"}
                    </Text>
                  </View>
                </View>

                <View style={styles.cardBottom}>
                  <View>
                    <Text style={styles.totalHint}>Total Biaya</Text>
                    <Text style={styles.totalVal}>
                      {formatRupiah(order.total_price)}
                    </Text>
                  </View>

                  {order.status === "completed" || !transition ? (
                    <View style={styles.lunasRow}>
                      <MaterialIcons
                        name="check-circle"
                        size={16}
                        color={Colors.tertiary}
                      />
                      <Text style={styles.lunasText}>Selesai</Text>
                    </View>
                  ) : (
                    <View style={styles.actionsRow}>
                      {customerPhone ? (
                        <TouchableOpacity
                          style={styles.waIconBtn}
                          onPress={() =>
                            openWhatsAppChat(customerPhone, order.order_code)
                          }
                        >
                          <MaterialIcons
                            name="chat"
                            size={20}
                            color={Colors.tertiary}
                          />
                        </TouchableOpacity>
                      ) : null}
                      <TouchableOpacity
                        style={[
                          styles.advanceBtn,
                          (isOffline || isUpdating) && { opacity: 0.6 },
                        ]}
                        disabled={isOffline || isUpdating}
                        onPress={() =>
                          updateStatusMutation.mutate({
                            id: order.id,
                            status: transition.next,
                          })
                        }
                      >
                        {isUpdating ? (
                          <ActivityIndicator
                            size="small"
                            color={Colors.onPrimary}
                          />
                        ) : (
                          <>
                            <Text style={styles.advanceBtnText}>
                              {transition.cta}
                            </Text>
                            <MaterialIcons
                              name="arrow-forward"
                              size={18}
                              color={Colors.onPrimary}
                            />
                          </>
                        )}
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      {/* Bottom Tab Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem}>
          <MaterialIcons name="receipt-long" size={22} color={Colors.primary} />
          <Text style={[styles.navText, { color: Colors.primary }]}>
            Pesanan
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.push("/manajemen_layanan_tarif")}
        >
          <MaterialIcons
            name="local-laundry-service"
            size={22}
            color={Colors.onSurfaceVariant}
          />
          <Text style={styles.navText}>Layanan & Tarif</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.surface },
  header: {
    height: 64,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitle: { fontSize: 20, fontWeight: "600", color: Colors.onSurface },
  avatarCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 96, gap: 16 },
  metricsRow: { flexDirection: "row", gap: 8 },
  metricCard: {
    flex: 1,
    backgroundColor: Colors.surfaceContainer,
    borderRadius: 16,
    padding: 12,
    gap: 10,
  },
  metricTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  metricIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  metricLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.onSurfaceVariant,
  },
  metricBottom: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
  },
  metricVal: { fontSize: 28, fontWeight: "700", color: Colors.onSurface },
  metricUnit: { fontSize: 12, color: Colors.onSurfaceVariant },
  tabsRow: { gap: 8, paddingVertical: 4 },
  tabPill: {
    height: 42,
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: Colors.surfaceContainer,
    justifyContent: "center",
  },
  tabPillActive: { backgroundColor: Colors.primary },
  tabText: { fontSize: 13, fontWeight: "600", color: Colors.onSurfaceVariant },
  tabTextActive: { color: Colors.onPrimary },
  orderCard: {
    backgroundColor: Colors.surfaceContainer,
    borderRadius: 16,
    padding: 16,
    gap: 10,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  orderCode: { fontSize: 13, fontWeight: "600", color: Colors.primary },
  statusChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "rgba(142, 213, 255, 0.15)",
  },
  statusChipText: { fontSize: 11, fontWeight: "700", color: Colors.primary },
  customerName: { fontSize: 18, fontWeight: "600", color: Colors.onSurface },
  serviceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  serviceText: { fontSize: 14, color: Colors.onSurfaceVariant, flex: 1 },
  deliveryChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: Colors.surfaceContainerHigh,
  },
  deliveryChipText: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.onSurfaceVariant,
  },
  cardBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 6,
  },
  totalHint: { fontSize: 12, color: Colors.onSurfaceVariant },
  totalVal: { fontSize: 20, fontWeight: "600", color: Colors.onSurface },
  actionsRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  waIconBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(86, 229, 169, 0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  advanceBtn: {
    height: 48,
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: Colors.primary,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  advanceBtnText: { fontSize: 14, fontWeight: "600", color: Colors.onPrimary },
  lunasRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  lunasText: { fontSize: 12, fontWeight: "600", color: Colors.tertiary },
  emptyBox: {
    backgroundColor: Colors.surfaceContainer,
    borderRadius: 16,
    padding: 32,
    alignItems: "center",
    gap: 8,
  },
  emptyTitle: { fontSize: 18, fontWeight: "600", color: Colors.onSurface },
  emptySub: {
    fontSize: 14,
    color: Colors.onSurfaceVariant,
    textAlign: "center",
  },
  bottomNav: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 64,
    backgroundColor: Colors.surfaceContainer,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  navItem: { alignItems: "center", justifyContent: "center", gap: 4 },
  navText: { fontSize: 11, fontWeight: "700", color: Colors.onSurfaceVariant },
});
