import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/theme";

type OrderStatus = "antre" | "diproses" | "siap" | "selesai";

const INITIAL_ORDERS = [
  {
    id: "ML-20261121-001",
    status: "diproses" as OrderStatus,
    customer: "Budi Santoso • 0812-3456-7890",
    phone: "6281234567890",
    service: "Cuci Komplit – 4 kg",
    delivery: "Antar-Jemput",
    deliveryIcon: "local-shipping" as const,
    total: "Rp 28.000",
    cta: "Tandai Siap",
  },
  {
    id: "ML-20261121-002",
    status: "antre" as OrderStatus,
    customer: "Siti Rahmawati • 0857-9912-4401",
    phone: "6285799124401",
    service: "Setrika Saja – 3 kg",
    delivery: "Ambil Sendiri",
    deliveryIcon: "storefront" as const,
    total: "Rp 15.000",
    cta: "Mulai Cuci",
  },
  {
    id: "ML-20261121-003",
    status: "siap" as OrderStatus,
    customer: "Andi Wijaya • 0813-7788-1122",
    phone: "6281377881122",
    service: "Cuci Kering Express – 5 kg",
    delivery: "Antar-Jemput",
    deliveryIcon: "local-shipping" as const,
    total: "Rp 45.000",
    cta: "Selesaikan",
  },
  {
    id: "ML-20261120-019",
    status: "selesai" as OrderStatus,
    customer: "Dewi Lestari • 0821-5500-9876",
    phone: "6282155009876",
    service: "Bedcover & Selimut – 2 pcs",
    delivery: "Ambil Sendiri",
    deliveryIcon: "storefront" as const,
    total: "Rp 36.000",
    cta: "",
  },
];

const FILTERS: { key: "semua" | OrderStatus; label: string }[] = [
  { key: "semua", label: "Semua" },
  { key: "antre", label: "Antre" },
  { key: "diproses", label: "Diproses" },
  { key: "siap", label: "Siap" },
  { key: "selesai", label: "Selesai" },
];

export default function AdminDashboardScreen() {
  const router = useRouter();
  const [filter, setFilter] = useState<"semua" | OrderStatus>("semua");
  const [orders, setOrders] = useState(INITIAL_ORDERS);

  const advanceOrder = (id: string) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== id) return o;
        if (o.status === "antre")
          return { ...o, status: "diproses", cta: "Tandai Siap" };
        if (o.status === "diproses")
          return { ...o, status: "siap", cta: "Selesaikan" };
        if (o.status === "siap") return { ...o, status: "selesai", cta: "" };
        return o;
      }),
    );
  };

  const filtered =
    filter === "semua" ? orders : orders.filter((o) => o.status === filter);

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Admin Order Dashboard</Text>
        <View style={styles.avatarCircle}>
          <MaterialIcons name="person" size={18} color={Colors.onPrimary} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Top Summary Metrics */}
        <View style={styles.metricsRow}>
          <TouchableOpacity
            style={styles.metricCard}
            onPress={() => setFilter("antre")}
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
              <Text style={styles.metricVal}>5</Text>
              <Text style={styles.metricUnit}>order</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.metricCard}
            onPress={() => setFilter("diproses")}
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
                8
              </Text>
              <Text style={styles.metricUnit}>order</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.metricCard}
            onPress={() => setFilter("siap")}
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
                3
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
        {filtered.length === 0 ? (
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
          filtered.map((order) => (
            <TouchableOpacity
              key={order.id}
              style={[
                styles.orderCard,
                order.status === "selesai" && { opacity: 0.85 },
              ]}
              activeOpacity={0.85}
              onPress={() => router.push("/kelola_pesanan_lokasi_admin")}
            >
              <View style={styles.cardTop}>
                <Text style={styles.orderCode}>{order.id}</Text>
                <View style={styles.statusChip}>
                  <Text style={styles.statusChipText}>
                    {order.status.toUpperCase()}
                  </Text>
                </View>
              </View>

              <Text style={styles.customerName} numberOfLines={1}>
                {order.customer}
              </Text>

              <View style={styles.serviceRow}>
                <Text style={styles.serviceText} numberOfLines={1}>
                  {order.service}
                </Text>
                <View style={styles.deliveryChip}>
                  <MaterialIcons
                    name={order.deliveryIcon}
                    size={14}
                    color={Colors.onSurfaceVariant}
                  />
                  <Text style={styles.deliveryChipText}>{order.delivery}</Text>
                </View>
              </View>

              <View style={styles.cardBottom}>
                <View>
                  <Text style={styles.totalHint}>Total Biaya</Text>
                  <Text style={styles.totalVal}>{order.total}</Text>
                </View>

                {order.status === "selesai" ? (
                  <View style={styles.lunasRow}>
                    <MaterialIcons
                      name="payments"
                      size={16}
                      color={Colors.tertiary}
                    />
                    <Text style={styles.lunasText}>Lunas</Text>
                  </View>
                ) : (
                  <View style={styles.actionsRow}>
                    <TouchableOpacity
                      style={styles.waIconBtn}
                      onPress={() =>
                        Linking.openURL(`https://wa.me/${order.phone}`)
                      }
                    >
                      <MaterialIcons
                        name="chat"
                        size={20}
                        color={Colors.tertiary}
                      />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.advanceBtn}
                      onPress={() => advanceOrder(order.id)}
                    >
                      <Text style={styles.advanceBtnText}>{order.cta}</Text>
                      <MaterialIcons
                        name="arrow-forward"
                        size={18}
                        color={Colors.onPrimary}
                      />
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          ))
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
