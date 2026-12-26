import { ordersApi } from "@/api/endpoint";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import type { OrderDTO, OrderStatus } from "@/types/api";
import { openExternalNavigation, openWhatsAppChat } from "@/utils/deepLinking";
import { MaterialIcons } from "@expo/vector-icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as Clipboard from "expo-clipboard";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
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
import MapView, { Marker } from "react-native-maps";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/theme";

const STATUS_STEPS: {
  key: OrderStatus;
  label: string;
  icon: keyof typeof MaterialIcons.glyphMap;
}[] = [
  { key: "queued", label: "Antre", icon: "hourglass-top" },
  { key: "processing", label: "Diproses", icon: "sync" },
  { key: "ready", label: "Siap Diambil / Diantar", icon: "local-shipping" },
  { key: "completed", label: "Selesai", icon: "check-circle" },
];

const STATUS_LABEL: Record<OrderStatus, string> = {
  queued: "ANTRE",
  processing: "DIPROSES",
  ready: "SIAP",
  completed: "SELESAI",
};

const formatRupiah = (val: number) =>
  "Rp " + Math.round(val).toLocaleString("id-ID");

const getInitials = (name?: string) => {
  if (!name) return "PL";
  const parts = name.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
};

export default function KelolaPesananLokasiAdminScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const orderId = Number(id);
  const { isOffline } = useNetworkStatus();

  const [selectedStatus, setSelectedStatus] = useState<OrderStatus>("queued");
  const [toastText, setToastText] = useState("");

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

  useEffect(() => {
    if (order) {
      setSelectedStatus(order.status);
    }
  }, [order]);

  const showToast = (msg: string) => {
    setToastText(msg);
    setTimeout(() => setToastText(""), 2500);
  };

  const updateStatusMutation = useMutation({
    mutationFn: (newStatus: OrderStatus) =>
      ordersApi.updateStatus(orderId, newStatus),
    onSuccess: (updated) => {
      queryClient.setQueryData(["order", orderId], updated);
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      showToast(
        `Status "${STATUS_LABEL[updated.status]}" disimpan & notifikasi terkirim!`,
      );
    },
    onError: () => {
      Alert.alert("Gagal", "Tidak dapat memperbarui status pesanan.");
    },
  });

  const handleCopy = async () => {
    if (!order) return;
    await Clipboard.setStringAsync(order.order_code);
    showToast(`Kode pesanan ${order.order_code} disalin`);
  };

  const handleSaveStatus = () => {
    if (!order || selectedStatus === order.status) return;
    updateStatusMutation.mutate(selectedStatus);
  };

  const hasCoords =
    order?.is_delivery &&
    order.pickup_latitude !== null &&
    order.pickup_longitude !== null;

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
          Kelola Pesanan & Lokasi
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
          {/* Order Summary Card */}
          <View style={styles.card}>
            <View style={styles.topRow}>
              <View>
                <Text style={styles.smallLabel}>KODE PESANAN</Text>
                <View style={styles.codeRow}>
                  <Text style={styles.codeText}>{order.order_code}</Text>
                  <TouchableOpacity style={styles.copyBtn} onPress={handleCopy}>
                    <MaterialIcons
                      name="content-copy"
                      size={16}
                      color={Colors.onSurfaceVariant}
                    />
                  </TouchableOpacity>
                </View>
              </View>
              <View
                style={[
                  styles.statusBadge,
                  order.status === "completed" && {
                    backgroundColor: "rgba(86, 229, 169, 0.15)",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.statusBadgeText,
                    order.status === "completed" && { color: Colors.tertiary },
                  ]}
                >
                  {STATUS_LABEL[order.status]}
                </Text>
              </View>
            </View>

            {/* Customer Info */}
            <View style={styles.customerBox}>
              <View style={styles.initialsCircle}>
                <Text style={styles.initialsText}>
                  {getInitials(order.customer?.name)}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.customerName}>
                  {order.customer?.name ?? "Pelanggan"}
                </Text>
                <Text style={styles.customerMeta}>
                  {order.customer?.phone_number ?? "-"} •{" "}
                  {order.is_delivery ? "Antar Jemput" : "Ambil Sendiri"}
                </Text>
              </View>
            </View>

            {/* Digital Receipt Breakdown */}
            <View style={styles.receiptBox}>
              <View style={styles.receiptHeader}>
                <Text style={styles.smallLabel}>RINCIAN STRUK DIGITAL</Text>
              </View>
              <View style={styles.receiptRow}>
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
                >
                  <MaterialIcons
                    name="local-laundry-service"
                    size={20}
                    color={Colors.primary}
                  />
                  <Text style={styles.receiptService}>
                    {order.service?.service_name ?? "Layanan"} •{" "}
                    {order.weight_or_qty} {order.service?.unit ?? "kg"}
                  </Text>
                </View>
                <Text style={styles.receiptPrice}>
                  {formatRupiah(order.total_price)}
                </Text>
              </View>
            </View>
          </View>

          {/* Quick Status Update Control */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>Perbarui Status Cucian</Text>
              <Text style={styles.cardSub}>Pilih tahap</Text>
            </View>

            <View style={styles.statusGrid}>
              {STATUS_STEPS.map((st) => {
                const active = selectedStatus === st.key;
                const isDone = active && st.key === "completed";
                return (
                  <TouchableOpacity
                    key={st.key}
                    style={[
                      styles.statusOption,
                      active && {
                        backgroundColor: isDone
                          ? Colors.tertiary
                          : Colors.primary,
                      },
                    ]}
                    onPress={() => setSelectedStatus(st.key)}
                  >
                    <MaterialIcons
                      name={st.icon}
                      size={20}
                      color={
                        active
                          ? isDone
                            ? Colors.onTertiary
                            : Colors.onPrimary
                          : Colors.onSurfaceVariant
                      }
                    />
                    <Text
                      style={[
                        styles.statusOptionText,
                        active && {
                          color: isDone ? Colors.onTertiary : Colors.onPrimary,
                        },
                      ]}
                    >
                      {st.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={[
                styles.saveBtn,
                (isOffline ||
                  updateStatusMutation.isPending ||
                  selectedStatus === order.status) && { opacity: 0.6 },
              ]}
              disabled={
                isOffline ||
                updateStatusMutation.isPending ||
                selectedStatus === order.status
              }
              onPress={handleSaveStatus}
            >
              {updateStatusMutation.isPending ? (
                <ActivityIndicator
                  size="small"
                  color={Colors.onPrimaryContainer}
                />
              ) : (
                <>
                  <MaterialIcons
                    name="notifications-active"
                    size={20}
                    color={Colors.onPrimaryContainer}
                  />
                  <Text style={styles.saveBtnText}>
                    Simpan & Kirim Notifikasi
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Customer Location Card */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 6 }}
              >
                <MaterialIcons
                  name="location-on"
                  size={22}
                  color={Colors.primary}
                />
                <Text style={styles.cardTitle}>Lokasi Pengantaran</Text>
              </View>
              {hasCoords && (
                <View style={styles.coordChip}>
                  <Text style={styles.coordText}>
                    {order.pickup_latitude!.toFixed(4)},{" "}
                    {order.pickup_longitude!.toFixed(4)}
                  </Text>
                </View>
              )}
            </View>

            {hasCoords ? (
              <>
                <TouchableOpacity
                  activeOpacity={0.9}
                  style={styles.mapPreview}
                  onPress={() =>
                    openExternalNavigation(
                      order.pickup_latitude!,
                      order.pickup_longitude!,
                      order.customer?.name ?? "Titik Jemput/Antar",
                    )
                  }
                >
                  <MapView
                    style={styles.mapImage}
                    initialRegion={{
                      latitude: order.pickup_latitude!,
                      longitude: order.pickup_longitude!,
                      latitudeDelta: 0.005,
                      longitudeDelta: 0.005,
                    }}
                    scrollEnabled={false}
                    zoomEnabled={false}
                    rotateEnabled={false}
                    pitchEnabled={false}
                    pointerEvents="none"
                  >
                    <Marker
                      coordinate={{
                        latitude: order.pickup_latitude!,
                        longitude: order.pickup_longitude!,
                      }}
                      pinColor={Colors.primary}
                    />
                  </MapView>
                  <View style={styles.verifiedPill}>
                    <View style={styles.greenDot} />
                    <Text style={styles.verifiedText}>
                      Pin Pelanggan Terverifikasi
                    </Text>
                  </View>
                </TouchableOpacity>

                <View style={styles.addressNote}>
                  <MaterialIcons
                    name="signpost"
                    size={20}
                    color={Colors.primary}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.smallLabel}>CATATAN ALAMAT</Text>
                    <Text style={styles.noteBody}>
                      {order.address_notes || "Tidak ada catatan alamat."}
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.mapsBtn}
                  onPress={() =>
                    openExternalNavigation(
                      order.pickup_latitude!,
                      order.pickup_longitude!,
                      order.customer?.name ?? "Titik Jemput/Antar",
                    )
                  }
                >
                  <MaterialIcons
                    name="directions"
                    size={20}
                    color={Colors.onPrimary}
                  />
                  <Text style={styles.mapsBtnText}>
                    Buka di Google Maps / Navigasi
                  </Text>
                </TouchableOpacity>
              </>
            ) : (
              <View style={styles.addressNote}>
                <MaterialIcons
                  name="storefront"
                  size={20}
                  color={Colors.onSurfaceVariant}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.smallLabel}>METODE</Text>
                  <Text style={styles.noteBody}>
                    Pelanggan memilih Ambil Sendiri di gerai.
                  </Text>
                </View>
              </View>
            )}

            {order.customer?.phone_number ? (
              <TouchableOpacity
                style={styles.waBtn}
                onPress={() =>
                  openWhatsAppChat(
                    order.customer!.phone_number,
                    order.order_code,
                    `Halo ${order.customer?.name ?? ""}, pesanan MyLaundry *${order.order_code}* saat ini berstatus *${STATUS_LABEL[order.status]}*.`,
                  )
                }
              >
                <MaterialIcons
                  name="chat"
                  size={20}
                  color={Colors.onTertiary}
                />
                <Text style={styles.waBtnText}>Chat WhatsApp Pelanggan</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </ScrollView>
      )}

      {/* Toast Feedback */}
      {toastText ? (
        <View style={styles.toast}>
          <MaterialIcons
            name="check-circle"
            size={20}
            color={Colors.tertiary}
          />
          <Text style={styles.toastText} numberOfLines={1}>
            {toastText}
          </Text>
        </View>
      ) : null}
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
  scrollContent: { paddingHorizontal: 20, paddingBottom: 36, gap: 16 },
  card: {
    backgroundColor: Colors.surfaceContainer,
    borderRadius: 16,
    padding: 16,
    gap: 14,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  smallLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.onSurfaceVariant,
  },
  codeRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4 },
  codeText: { fontSize: 20, fontWeight: "600", color: Colors.primary },
  copyBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.surfaceContainerHigh,
    alignItems: "center",
    justifyContent: "center",
  },
  statusBadge: {
    backgroundColor: "rgba(142, 213, 255, 0.15)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusBadgeText: { fontSize: 11, fontWeight: "700", color: Colors.primary },
  customerBox: {
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: 14,
    padding: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  initialsCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primaryContainer,
    alignItems: "center",
    justifyContent: "center",
  },
  initialsText: {
    fontSize: 16,
    fontWeight: "700",
    color: Colors.onPrimaryContainer,
  },
  customerName: { fontSize: 15, fontWeight: "600", color: Colors.onSurface },
  customerMeta: { fontSize: 12, color: Colors.onSurfaceVariant, marginTop: 2 },
  receiptBox: {
    backgroundColor: Colors.surfaceContainerHigh,
    borderRadius: 14,
    padding: 14,
    gap: 8,
  },
  receiptHeader: { flexDirection: "row", justifyContent: "space-between" },
  receiptRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  receiptService: { fontSize: 14, color: Colors.onSurface },
  receiptPrice: { fontSize: 15, fontWeight: "600", color: Colors.onSurface },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardTitle: { fontSize: 18, fontWeight: "600", color: Colors.onSurface },
  cardSub: { fontSize: 12, color: Colors.onSurfaceVariant },
  statusGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  statusOption: {
    width: "48.5%",
    minHeight: 56,
    borderRadius: 14,
    padding: 10,
    backgroundColor: Colors.surfaceContainerHigh,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statusOptionText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.onSurfaceVariant,
    flex: 1,
  },
  saveBtn: {
    height: 52,
    borderRadius: 999,
    backgroundColor: Colors.primaryContainer,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  saveBtnText: {
    fontSize: 15,
    fontWeight: "600",
    color: Colors.onPrimaryContainer,
  },
  coordChip: {
    backgroundColor: Colors.surfaceContainerHigh,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  coordText: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.onSurfaceVariant,
  },
  mapPreview: {
    height: 176,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: Colors.surfaceContainerLowest,
  },
  mapImage: { width: "100%", height: "100%" },
  verifiedPill: {
    position: "absolute",
    bottom: 8,
    left: 8,
    backgroundColor: "rgba(23, 31, 51, 0.9)",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  greenDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.tertiary,
  },
  verifiedText: { fontSize: 12, color: Colors.onSurface },
  addressNote: {
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: 14,
    padding: 12,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  noteBody: { fontSize: 14, color: Colors.onSurface, marginTop: 2 },
  mapsBtn: {
    height: 52,
    borderRadius: 999,
    backgroundColor: Colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  mapsBtnText: { fontSize: 15, fontWeight: "600", color: Colors.onPrimary },
  waBtn: {
    height: 52,
    borderRadius: 999,
    backgroundColor: Colors.tertiary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  waBtnText: { fontSize: 15, fontWeight: "600", color: Colors.onTertiary },
  toast: {
    position: "absolute",
    bottom: 24,
    left: 20,
    right: 20,
    backgroundColor: Colors.surfaceContainerHighest,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  toastText: { fontSize: 14, color: Colors.onSurface, flex: 1 },
});
