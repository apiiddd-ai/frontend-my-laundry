import { MaterialIcons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/theme";

export default function NotaDigitalDetailPesananScreen() {
  const router = useRouter();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await Clipboard.setStringAsync("ML-20261121-001");
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleWhatsApp = () => {
    Linking.openURL(
      "https://wa.me/6281234567890?text=Halo%20Admin%20MyLaundry,%20saya%20ingin%20tanya%20pesanan%20ML-20261121-001",
    );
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
          Digital Receipt & Order Detail
        </Text>
        <View style={styles.avatarCircle}>
          <MaterialIcons name="person" size={18} color={Colors.onPrimary} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Receipt Card */}
        <View style={styles.receiptCard}>
          <View style={styles.codeRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.smallLabel}>KODE PESANAN</Text>
              <TouchableOpacity style={styles.copyRow} onPress={handleCopy}>
                <Text style={styles.codeText}>ML-20261121-001</Text>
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
              <Text style={styles.activeBadgeText}>DIPROSES</Text>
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
                Budi Santoso • 0812-3456-7890
              </Text>
            </View>
          </View>

          {/* Layanan & Berat */}
          <View style={styles.gridRow}>
            <View
              style={[
                styles.infoBox,
                { flex: 1, flexDirection: "column", alignItems: "flex-start" },
              ]}
            >
              <Text style={styles.smallLabel}>LAYANAN</Text>
              <Text style={styles.gridValue}>Cuci Komplit Kiloan</Text>
            </View>
            <View
              style={[
                styles.infoBox,
                { flex: 1, flexDirection: "column", alignItems: "flex-start" },
              ]}
            >
              <Text style={styles.smallLabel}>BERAT / JUMLAH</Text>
              <Text style={styles.weightValue}>3.5 kg</Text>
            </View>
          </View>

          {/* Total Harga */}
          <View style={styles.totalRow}>
            <View>
              <Text style={styles.smallLabel}>TOTAL HARGA</Text>
              <Text style={styles.subNote}>Sudah termasuk antar-jemput</Text>
            </View>
            <Text style={styles.priceBig}>Rp 24.500</Text>
          </View>

          {/* Map Preview */}
          <View style={{ gap: 6 }}>
            <Text style={styles.smallLabel}>KOORDINAT PENGANTARAN</Text>
            <View style={styles.mapBox}>
              <Image
                source={{
                  uri: "https://lh3.googleusercontent.com/aida-public/AB6AXuCzLkmhqx8kyUYSMgQHAZg2qhnZiHS5bGGH4b-wSS2NdthhClEM2lqg1IIfc5PQs2Cbqm-x2UOo-f2L_r5Wg7iWyQnRhzNSFe8O1ZmNv-VOHp_cvnvalZMzzgDLFOtSv9BkmbjnZfo7Iu3BqAZ1Y9-jPXkdeyTly34dfVYE9FzzFjSQ4ZWtK7lKeacUD4S78u45KUsV88rqhOAdmRpNPWHyBH9Wn2WMoQPzEvPNsUDT",
                }}
                style={styles.mapImg}
              />
              <View style={styles.mapBadge}>
                <MaterialIcons
                  name="location-on"
                  size={16}
                  color={Colors.primary}
                />
                <Text style={styles.mapBadgeText}>
                  Titik Antar Terkonfirmasi
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Riwayat Status */}
        <View style={{ gap: 10 }}>
          <Text style={styles.sectionTitle}>Riwayat Status</Text>
          <View style={styles.timelineCard}>
            {/* Step 1 */}
            <View style={styles.timelineItem}>
              <View style={styles.timelineTrack}>
                <View
                  style={[
                    styles.dotCircle,
                    { backgroundColor: Colors.tertiary },
                  ]}
                >
                  <MaterialIcons
                    name="check"
                    size={18}
                    color={Colors.onTertiary}
                  />
                </View>
                <View
                  style={[
                    styles.line,
                    { backgroundColor: "rgba(86, 229, 169, 0.4)" },
                  ]}
                />
              </View>
              <View style={styles.timelineBody}>
                <Text style={styles.stepTitle}>Antre</Text>
                <Text style={styles.stepTime}>21 Nov, 08:30</Text>
              </View>
            </View>

            {/* Step 2 */}
            <View style={styles.timelineItem}>
              <View style={styles.timelineTrack}>
                <View
                  style={[
                    styles.dotCircle,
                    { backgroundColor: Colors.primary },
                  ]}
                >
                  <MaterialIcons
                    name="local-laundry-service"
                    size={18}
                    color={Colors.onPrimary}
                  />
                </View>
                <View style={styles.line} />
              </View>
              <View style={styles.timelineBody}>
                <View
                  style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
                >
                  <Text style={[styles.stepTitle, { color: Colors.primary }]}>
                    Diproses
                  </Text>
                  <View style={styles.activeBadge}>
                    <Text style={styles.activeBadgeText}>AKTIF</Text>
                  </View>
                </View>
                <Text style={styles.stepTime}>
                  21 Nov, 10:15 • Sedang dicuci & disetrika
                </Text>
              </View>
            </View>

            {/* Step 3 */}
            <View style={styles.timelineItem}>
              <View style={styles.timelineTrack}>
                <View style={styles.dotCircle}>
                  <MaterialIcons
                    name="inventory-2"
                    size={18}
                    color={Colors.onSurfaceVariant}
                  />
                </View>
                <View style={styles.line} />
              </View>
              <View style={styles.timelineBody}>
                <Text
                  style={[styles.stepTitle, { color: Colors.onSurfaceVariant }]}
                >
                  Siap Diambil / Diantar
                </Text>
                <Text style={styles.stepMuted}>Menunggu proses selesai</Text>
              </View>
            </View>

            {/* Step 4 */}
            <View style={styles.timelineItem}>
              <View style={styles.timelineTrack}>
                <View style={styles.dotCircle}>
                  <MaterialIcons
                    name="verified"
                    size={18}
                    color={Colors.onSurfaceVariant}
                  />
                </View>
              </View>
              <View style={[styles.timelineBody, { paddingBottom: 0 }]}>
                <Text
                  style={[styles.stepTitle, { color: Colors.onSurfaceVariant }]}
                >
                  Selesai
                </Text>
                <Text style={styles.stepMuted}>Menunggu konfirmasi</Text>
              </View>
            </View>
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
    height: 128,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: Colors.surfaceContainerHighest,
  },
  mapImg: { width: "100%", height: "100%" },
  mapBadge: {
    position: "absolute",
    bottom: 8,
    left: 8,
    backgroundColor: "rgba(23, 31, 51, 0.9)",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  mapBadgeText: { fontSize: 11, fontWeight: "700", color: Colors.onSurface },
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
