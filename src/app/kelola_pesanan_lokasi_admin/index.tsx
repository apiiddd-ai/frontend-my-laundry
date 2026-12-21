import { MaterialIcons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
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
import MapView, { Marker } from "react-native-maps";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/theme";

const STATUS_STEPS = [
  { label: "Antre", icon: "hourglass-top" as const },
  { label: "Diproses", icon: "sync" as const },
  { label: "Siap Diambil / Diantar", icon: "local-shipping" as const },
  { label: "Selesai", icon: "check-circle" as const },
];

const TARGET_LOCATION = {
  latitude: -7.9151686,
  longitude: 112.5944006,
  latitudeDelta: 0.005,
  longitudeDelta: 0.005,
};

const MAPS_URL = "https://maps.app.goo.gl/1ayonmxmjreaozc4A?g_st=aw";

export default function KelolaPesananLokasiAdminScreen() {
  const router = useRouter();
  const [selectedStatus, setSelectedStatus] = useState("Diproses");
  const [savedStatus, setSavedStatus] = useState("Diproses");
  const [toastText, setToastText] = useState("");

  const showToast = (msg: string) => {
    setToastText(msg);
    setTimeout(() => setToastText(""), 2500);
  };

  const handleCopy = async () => {
    await Clipboard.setStringAsync("ML-20261121-001");
    showToast("Kode pesanan ML-20261121-001 disalin");
  };

  const handleSaveStatus = () => {
    setSavedStatus(selectedStatus);
    showToast(`Status "${selectedStatus}" disimpan & notifikasi terkirim!`);
  };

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
          Admin Order Management & Location Action
        </Text>
        <View style={styles.avatarCircle}>
          <MaterialIcons name="person" size={18} color={Colors.onPrimary} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Order Summary Card */}
        <View style={styles.card}>
          <View style={styles.topRow}>
            <View>
              <Text style={styles.smallLabel}>KODE PESANAN</Text>
              <View style={styles.codeRow}>
                <Text style={styles.codeText}>ML-20261121-001</Text>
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
                savedStatus === "Selesai" && {
                  backgroundColor: "rgba(86, 229, 169, 0.15)",
                },
              ]}
            >
              <Text
                style={[
                  styles.statusBadgeText,
                  savedStatus === "Selesai" && { color: Colors.tertiary },
                ]}
              >
                {savedStatus.toUpperCase()}
              </Text>
            </View>
          </View>

          {/* Customer Info */}
          <View style={styles.customerBox}>
            <View style={styles.initialsCircle}>
              <Text style={styles.initialsText}>BS</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.customerName}>Budi Santoso</Text>
              <Text style={styles.customerMeta}>
                0812-3456-7890 • Antar Jemput
              </Text>
            </View>
            <TouchableOpacity
              style={styles.callBtn}
              onPress={() => Linking.openURL("tel:081234567890")}
            >
              <MaterialIcons name="call" size={20} color={Colors.primary} />
            </TouchableOpacity>
          </View>

          {/* Digital Receipt Breakdown */}
          <View style={styles.receiptBox}>
            <View style={styles.receiptHeader}>
              <Text style={styles.smallLabel}>RINCIAN STRUK DIGITAL</Text>
              <Text style={styles.paidLabel}>Lunas</Text>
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
                <Text style={styles.receiptService}>Cuci Komplit • 4 kg</Text>
              </View>
              <Text style={styles.receiptPrice}>Rp 28.000</Text>
            </View>
            <View style={styles.receiptFooter}>
              <Text style={styles.estLabel}>Estimasi Selesai</Text>
              <Text style={styles.estLabel}>Hari ini, 17:30 WIB</Text>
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
              const active = selectedStatus === st.label;
              const isDone = active && st.label === "Selesai";
              return (
                <TouchableOpacity
                  key={st.label}
                  style={[
                    styles.statusOption,
                    active && {
                      backgroundColor: isDone
                        ? Colors.tertiary
                        : Colors.primary,
                    },
                  ]}
                  onPress={() => setSelectedStatus(st.label)}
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

          <TouchableOpacity style={styles.saveBtn} onPress={handleSaveStatus}>
            <MaterialIcons
              name="notifications-active"
              size={20}
              color={Colors.onPrimaryContainer}
            />
            <Text style={styles.saveBtnText}>Simpan & Kirim Notifikasi</Text>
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
            <View style={styles.coordChip}>
              <Text style={styles.coordText}>-7.9133, 112.5841</Text>
            </View>
          </View>

          <TouchableOpacity
            activeOpacity={0.9}
            style={styles.mapPreview}
            onPress={() => Linking.openURL(MAPS_URL)}
          >
            <MapView
              style={styles.mapImage}
              initialRegion={TARGET_LOCATION}
              scrollEnabled={false}
              zoomEnabled={false}
              rotateEnabled={false}
              pitchEnabled={false}
              pointerEvents="none"
            >
              <Marker coordinate={TARGET_LOCATION} pinColor={Colors.primary} />
            </MapView>
            <View style={styles.verifiedPill}>
              <View style={styles.greenDot} />
              <Text style={styles.verifiedText}>
                Pin Pelanggan Terverifikasi
              </Text>
            </View>
          </TouchableOpacity>

          <View style={styles.addressNote}>
            <MaterialIcons name="signpost" size={20} color={Colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.smallLabel}>CATATAN ALAMAT</Text>
              <Text style={styles.noteBody}>Patokan: Depan gerbang pabrik</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.mapsBtn}
            onPress={() => Linking.openURL(MAPS_URL)}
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

          <TouchableOpacity
            style={styles.waBtn}
            onPress={() =>
              Linking.openURL(
                "https://wa.me/6281234567890?text=Halo%20Budi%20Santoso%2C%20pesanan%20MyLaundry%20ML-20261121-001%20sedang%20kami%20proses.",
              )
            }
          >
            <MaterialIcons name="chat" size={20} color={Colors.onTertiary} />
            <Text style={styles.waBtnText}>Chat WhatsApp Pelanggan</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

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
  callBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surfaceContainerHigh,
    alignItems: "center",
    justifyContent: "center",
  },
  receiptBox: {
    backgroundColor: Colors.surfaceContainerHigh,
    borderRadius: 14,
    padding: 14,
    gap: 8,
  },
  receiptHeader: { flexDirection: "row", justifyContent: "space-between" },
  paidLabel: { fontSize: 12, fontWeight: "600", color: Colors.tertiary },
  receiptRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  receiptService: { fontSize: 14, color: Colors.onSurface },
  receiptPrice: { fontSize: 15, fontWeight: "600", color: Colors.onSurface },
  receiptFooter: { flexDirection: "row", justifyContent: "space-between" },
  estLabel: { fontSize: 12, color: Colors.onSurfaceVariant },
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
