import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/theme";

const HISTORY_ITEMS = [
  {
    id: "ML-20261118-042",
    desc: "18 Nov 2026 • Cuci Kering 2.0 kg",
    price: "Rp 14.000",
  },
  {
    id: "ML-20261112-019",
    desc: "12 Nov 2026 • Cuci Komplit 5.0 kg",
    price: "Rp 35.000",
  },
  {
    id: "ML-20261105-008",
    desc: "05 Nov 2026 • Setrika Saja 3.0 kg",
    price: "Rp 21.000",
  },
];

export default function BerandaPelangganScreen() {
  const router = useRouter();
  const [showOfflineBanner, setShowOfflineBanner] = useState(true);
  const [hasUnreadNotif, setHasUnreadNotif] = useState(true);

  return (
    <SafeAreaView style={styles.container}>
      {/* Top App Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => router.back()}>
          <MaterialIcons
            name="arrow-back-ios-new"
            size={20}
            color={Colors.onSurface}
          />
        </TouchableOpacity>
        <View style={styles.avatarCircle}>
          <MaterialIcons name="person" size={18} color={Colors.onPrimary} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Offline Banner */}
        {showOfflineBanner && (
          <View style={styles.offlineBanner}>
            <View style={styles.offlineLeft}>
              <MaterialIcons name="wifi-off" size={20} color={Colors.primary} />
              <Text style={styles.offlineText} numberOfLines={1}>
                Mode Offline: Menampilkan data tersimpan
              </Text>
            </View>
            <TouchableOpacity
              style={styles.closeBannerBtn}
              onPress={() => setShowOfflineBanner(false)}
            >
              <MaterialIcons
                name="close"
                size={18}
                color={Colors.onSurfaceVariant}
              />
            </TouchableOpacity>
          </View>
        )}

        {/* Greeting & Notification */}
        <View style={styles.greetingRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.greetingSub}>Selamat pagi,</Text>
            <Text style={styles.greetingName} numberOfLines={1}>
              Halo, Budi Santoso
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
                Jemput gratis • Estimasi selesai 24 jam
              </Text>
            </View>
          </View>
          <MaterialIcons
            name="arrow-forward-ios"
            size={20}
            color={Colors.onPrimary}
          />
        </TouchableOpacity>

        {/* Pesanan Aktif */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Pesanan Aktif</Text>
            <Text style={styles.sectionBadge}>1 BERJALAN</Text>
          </View>

          <TouchableOpacity
            style={styles.activeOrderCard}
            activeOpacity={0.85}
            onPress={() => router.push("/nota_digital_detail_pesanan")}
          >
            <View style={styles.orderHeaderRow}>
              <View style={styles.orderIdWrap}>
                <MaterialIcons
                  name="receipt-long"
                  size={18}
                  color={Colors.primary}
                />
                <Text style={styles.orderIdText}>ML-20261121-001</Text>
              </View>
              <View style={styles.statusPill}>
                <Text style={styles.statusPillText}>DIPROSES</Text>
              </View>
            </View>

            <View style={styles.orderDetailBox}>
              <View style={{ flex: 1 }}>
                <Text style={styles.serviceName}>
                  Cuci Komplit Kiloan - 3.5 kg
                </Text>
                <Text style={styles.estText}>
                  Estimasi selesai: Hari ini, 17:00 WIB
                </Text>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalPrice}>Rp 24.500</Text>
              </View>
            </View>

            {/* 4-Step Progress Tracker */}
            <View style={styles.stepperGrid}>
              <View style={styles.stepItem}>
                <View
                  style={[
                    styles.stepIcon,
                    { backgroundColor: "rgba(86, 229, 169, 0.2)" },
                  ]}
                >
                  <MaterialIcons
                    name="check-circle"
                    size={18}
                    color={Colors.tertiary}
                  />
                </View>
                <Text style={[styles.stepLabel, { color: Colors.tertiary }]}>
                  Antre
                </Text>
              </View>

              <View style={styles.stepItem}>
                <View
                  style={[styles.stepIcon, { backgroundColor: Colors.primary }]}
                >
                  <MaterialIcons
                    name="dry-cleaning"
                    size={18}
                    color={Colors.onPrimary}
                  />
                </View>
                <Text style={[styles.stepLabel, { color: Colors.primary }]}>
                  Diproses
                </Text>
              </View>

              <View style={styles.stepItem}>
                <View
                  style={[
                    styles.stepIcon,
                    { backgroundColor: Colors.surfaceContainerHighest },
                  ]}
                >
                  <MaterialIcons
                    name="inventory-2"
                    size={18}
                    color={Colors.onSurfaceVariant}
                  />
                </View>
                <Text style={styles.stepLabel}>Siap Diambil/Diantar</Text>
              </View>

              <View style={styles.stepItem}>
                <View
                  style={[
                    styles.stepIcon,
                    { backgroundColor: Colors.surfaceContainerHighest },
                  ]}
                >
                  <MaterialIcons
                    name="verified"
                    size={18}
                    color={Colors.onSurfaceVariant}
                  />
                </View>
                <Text style={styles.stepLabel}>Selesai</Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Riwayat Nota Digital */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Riwayat Nota Digital</Text>
            <TouchableOpacity
              onPress={() => router.push("/nota_digital_desain_pesanan")}
            >
              <Text style={styles.seeAllText}>Lihat Semua</Text>
            </TouchableOpacity>
          </View>

          {HISTORY_ITEMS.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.historyCard}
              activeOpacity={0.8}
              onPress={() => router.push("/nota_digital_desain_pesanan")}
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
                  <Text style={styles.historyId}>{item.id}</Text>
                  <Text style={styles.historyDesc} numberOfLines={1}>
                    {item.desc}
                  </Text>
                </View>
              </View>
              <View style={styles.historyRight}>
                <Text style={styles.historyPrice}>{item.price}</Text>
                <View style={styles.doneBadge}>
                  <Text style={styles.doneBadgeText}>SELESAI</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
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
  closeBannerBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.surfaceContainerHighest,
    alignItems: "center",
    justifyContent: "center",
  },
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
