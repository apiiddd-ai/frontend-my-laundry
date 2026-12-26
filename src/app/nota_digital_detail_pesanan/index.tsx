import { ordersApi } from "@/api/endpoint";
import type { OrderDTO, OrderStatus } from "@/types/api";
import { openWhatsAppChat } from "@/utils/deepLinking";
import { MaterialIcons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import * as Clipboard from "expo-clipboard";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { Marker } from "react-native-maps";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/theme";

// Sesuaikan dengan nomor WhatsApp admin (akun seeder default: 6281234567890)
const ADMIN_WA_PHONE = "6281234567890";

const STATUS_LABEL: Record<OrderStatus, string> = {
  queued: "ANTRE",
  processing: "DIPROSES",
  ready: "SIAP",
  completed: "SELESAI",
};

const TIMELINE_STEPS: {
  key: OrderStatus;
  title: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  mutedDesc: string;
}[] = [
  {
    key: "queued",
    title: "Antre",
    icon: "hourglass-top",
    mutedDesc: "Menunggu masuk antrean",
  },
  {
    key: "processing",
    title: "Diproses",
    icon: "local-laundry-service",
    mutedDesc: "Menunggu proses pencucian",
  },
  {
    key: "ready",
    title: "Siap Diambil / Diantar",
    icon: "inventory-2",
    mutedDesc: "Menunggu proses selesai",
  },
  {
    key: "completed",
    title: "Selesai",
    icon: "verified",
    mutedDesc: "Menunggu konfirmasi",
  },
];

const formatRupiah = (val: number) =>
  "Rp " + Math.round(val).toLocaleString("id-ID");

const formatDateTime = (iso?: string) => {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function NotaDigitalDetailPesananScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const orderId = Number(id);
  const [copied, setCopied] = useState(false);

  const {
    data: order,
    isLoading,
    isRefetching,
    refetch,
  } = useQuery<OrderDTO>({
    queryKey: ["order", orderId],
    queryFn: () => ordersApi.getById(orderId),
    enabled: Number.isFinite(orderId) && orderId > 0,
  });

  const handleCopy = async () => {
    if (!order) return;
    await Clipboard.setStringAsync(order.order_code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleWhatsApp = () => {
    if (!order) return;
    openWhatsAppChat(ADMIN_WA_PHONE, order.order_code);
  };

  const getLogTime = (status: OrderStatus) => {
    const found = order?.status_logs?.find((l) => l.status === status);
    return found ? formatDateTime(found.created_at) : null;
  };

  const currentIdx = order
    ? TIMELINE_STEPS.findIndex((s) => s.key === order.status)
    : 0;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <MaterialIcons
            name="arrow-back-ios-new"
            size={20}
            color={Colors.onSurface}
          />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          Nota Digital & Detail Pesanan
        </Text>
        <View style={styles.avatarCircle}>
          <MaterialIcons name="person" size={18} color={Colors.onPrimary} />
        </View>
      </View>

      {isLoading || !order ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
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
          {/* Receipt Card */}
          <View style={styles.receiptCard}>
            <View style={styles.codeRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.smallLabel}>KODE PESANAN</Text>
                <TouchableOpacity style={styles.copyRow} onPress={handleCopy}>
                  <Text style={styles.codeText}>{order.order_code}</Text>
                  <MaterialIcons
                    name="content-copy"
                    size={18}
                    color={Colors.primary}
                  />
                  {copied && (
                    <View style={styles.copiedBadge}>
                      <Text style={styles.copiedText}>Tersalin</Text>
                    </View>
                  )}
                </TouchableOpacity>
              </View>
              <View style={styles.activeBadge}>
                <Text style={styles.activeBadgeText}>
                  {STATUS_LABEL[order.status]}
                </Text>
              </View>
            </View>

            {/* Pelanggan */}
            <View style={styles.infoBox}>
              <View style={styles.customerIcon}>
                <MaterialIcons name="person" size={20} color={Colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.smallLabel}>PELANGGAN</Text>
                <Text style={styles.infoValue}>
                  {order.customer?.name ?? "Pelanggan"} •{" "}
                  {order.customer?.phone_number ?? "-"}
                </Text>
              </View>
            </View>

            {/* Layanan & Berat */}
            <View style={styles.gridRow}>
              <View
                style={[
                  styles.infoBox,
                  {
                    flex: 1,
                    flexDirection: "column",
                    alignItems: "flex-start",
                  },
                ]}
              >
                <Text style={styles.smallLabel}>LAYANAN</Text>
                <Text style={styles.gridValue}>
                  {order.service?.service_name ?? "Layanan Laundry"}
                </Text>
              </View>
              <View
                style={[
                  styles.infoBox,
                  {
                    flex: 1,
                    flexDirection: "column",
                    alignItems: "flex-start",
                  },
                ]}
              >
                <Text style={styles.smallLabel}>BERAT / JUMLAH</Text>
                <Text style={styles.weightValue}>
                  {order.weight_or_qty} {order.service?.unit ?? "kg"}
                </Text>
              </View>
            </View>

            {/* Total Harga */}
            <View style={styles.totalRow}>
              <View>
                <Text style={styles.smallLabel}>TOTAL HARGA</Text>
                <Text style={styles.subNote}>
                  {order.is_delivery
                    ? "Layanan Antar-Jemput"
                    : "Ambil Sendiri di Gerai"}
                </Text>
              </View>
              <Text style={styles.priceBig}>
                {formatRupiah(order.total_price)}
              </Text>
            </View>

            {/* Map Preview */}
            {order.is_delivery &&
              order.pickup_latitude !== null &&
              order.pickup_longitude !== null && (
                <View style={{ gap: 6 }}>
                  <Text style={styles.smallLabel}>KOORDINAT PENGANTARAN</Text>
                  <View style={styles.mapBox}>
                    <MapView
                      style={styles.mapImg}
                      initialRegion={{
                        latitude: order.pickup_latitude,
                        longitude: order.pickup_longitude,
                        latitudeDelta: 0.004,
                        longitudeDelta: 0.004,
                      }}
                      scrollEnabled={false}
                      zoomEnabled={false}
                    >
                      <Marker
                        coordinate={{
                          latitude: order.pickup_latitude,
                          longitude: order.pickup_longitude,
                        }}
                      />
                    </MapView>
                    <View style={styles.mapBadge}>
                      <MaterialIcons
                        name="location-on"
                        size={16}
                        color={Colors.primary}
                      />
                      <Text style={styles.mapBadgeText} numberOfLines={1}>
                        {order.address_notes || "Titik Antar Terkonfirmasi"}
                      </Text>
                    </View>
                  </View>
                </View>
              )}
          </View>

          {/* Riwayat Status */}
          <View style={{ gap: 10 }}>
            <Text style={styles.sectionTitle}>Riwayat Status</Text>
            <View style={styles.timelineCard}>
              {TIMELINE_STEPS.map((step, idx) => {
                const isDone = idx < currentIdx;
                const isActive = idx === currentIdx;
                const logTime = getLogTime(step.key);
                const isLast = idx === TIMELINE_STEPS.length - 1;

                return (
                  <View key={step.key} style={styles.timelineItem}>
                    <View style={styles.timelineTrack}>
                      <View
                        style={[
                          styles.dotCircle,
                          isDone && { backgroundColor: Colors.tertiary },
                          isActive && { backgroundColor: Colors.primary },
                        ]}
                      >
                        <MaterialIcons
                          name={isDone ? "check" : step.icon}
                          size={18}
                          color={
                            isDone
                              ? Colors.onTertiary
                              : isActive
                                ? Colors.onPrimary
                                : Colors.onSurfaceVariant
                          }
                        />
                      </View>
                      {!isLast && (
                        <View
                          style={[
                            styles.line,
                            isDone && {
                              backgroundColor: "rgba(86, 229, 169, 0.4)",
                            },
                          ]}
                        />
                      )}
                    </View>
                    <View
                      style={[
                        styles.timelineBody,
                        isLast && { paddingBottom: 0 },
                      ]}
                    >
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          gap: 8,
                        }}
                      >
                        <Text
                          style={[
                            styles.stepTitle,
                            isActive && { color: Colors.primary },
                            !isDone &&
                              !isActive && { color: Colors.onSurfaceVariant },
                          ]}
                        >
                          {step.title}
                        </Text>
                        {isActive && (
                          <View style={styles.activeBadge}>
                            <Text style={styles.activeBadgeText}>AKTIF</Text>
                          </View>
                        )}
                      </View>
                      <Text
                        style={logTime ? styles.stepTime : styles.stepMuted}
                      >
                        {logTime ?? step.mutedDesc}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>

          {/* WhatsApp CTA */}
          <TouchableOpacity
            style={styles.waBtn}
            activeOpacity={0.85}
            onPress={handleWhatsApp}
          >
            <MaterialIcons name="chat" size={20} color={Colors.onTertiary} />
            <Text style={styles.waBtnText}>Hubungi Admin via WhatsApp</Text>
          </TouchableOpacity>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.surface },
  loadingWrap: { flex: 1, alignItems: "center", justifyContent: "center" },
  header: {
    height: 64,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  backBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: "600",
    color: Colors.onSurface,
  },
  avatarCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 36, gap: 18 },
  receiptCard: {
    backgroundColor: Colors.surfaceContainer,
    borderRadius: 24,
    padding: 20,
    gap: 14,
  },
  codeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  smallLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.onSurfaceVariant,
  },
  copyRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4 },
  codeText: { fontSize: 20, fontWeight: "600", color: Colors.onSurface },
  copiedBadge: {
    backgroundColor: "rgba(86, 229, 169, 0.2)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  copiedText: { fontSize: 11, fontWeight: "700", color: Colors.tertiary },
  activeBadge: {
    backgroundColor: "rgba(142, 213, 255, 0.15)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  activeBadgeText: { fontSize: 11, fontWeight: "700", color: Colors.primary },
  infoBox: {
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: 16,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  customerIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(142, 213, 255, 0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  infoValue: { fontSize: 14, color: Colors.onSurface, marginTop: 2 },
  gridRow: { flexDirection: "row", gap: 10 },
  gridValue: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.onSurface,
    marginTop: 4,
  },
  weightValue: {
    fontSize: 18,
    fontWeight: "600",
    color: Colors.onSurface,
    marginTop: 4,
  },
  totalRow: {
    backgroundColor: Colors.surfaceContainerHigh,
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  subNote: { fontSize: 12, color: Colors.onSurfaceVariant, marginTop: 2 },
  priceBig: { fontSize: 24, fontWeight: "700", color: Colors.primary },
  mapBox: {
    height: 148,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: Colors.surfaceContainerHighest,
  },
  mapImg: { width: "100%", height: "100%" },
  mapBadge: {
    position: "absolute",
    bottom: 8,
    left: 8,
    right: 8,
    backgroundColor: "rgba(23, 31, 51, 0.9)",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  mapBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.onSurface,
    flex: 1,
  },
  sectionTitle: { fontSize: 18, fontWeight: "600", color: Colors.onSurface },
  timelineCard: {
    backgroundColor: Colors.surfaceContainer,
    borderRadius: 24,
    padding: 20,
  },
  timelineItem: { flexDirection: "row", gap: 14 },
  timelineTrack: { alignItems: "center" },
  dotCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.surfaceContainerHighest,
    alignItems: "center",
    justifyContent: "center",
  },
  line: {
    width: 2,
    height: 36,
    backgroundColor: Colors.surfaceContainerHighest,
  },
  timelineBody: { flex: 1, paddingBottom: 16 },
  stepTitle: { fontSize: 15, fontWeight: "600", color: Colors.onSurface },
  stepTime: { fontSize: 12, color: Colors.onSurfaceVariant, marginTop: 2 },
  stepMuted: { fontSize: 12, color: Colors.outline, marginTop: 2 },
  waBtn: {
    height: 50,
    borderRadius: 999,
    backgroundColor: Colors.tertiary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  waBtnText: { fontSize: 15, fontWeight: "600", color: Colors.onTertiary },
});
