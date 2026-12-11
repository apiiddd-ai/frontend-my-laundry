import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/theme";

const SERVICES = [
  {
    id: "kiloan",
    name: "Cuci Komplit Kiloan",
    price: 7000,
    unit: "kg",
    est: "Est. 24 Jam",
    defaultQty: 3.5,
    step: 0.5,
    icon: "local-laundry-service" as const,
  },
  {
    id: "satuan",
    name: "Cuci Satuan",
    price: 15000,
    unit: "pcs",
    est: "Est. 48 Jam",
    defaultQty: 2,
    step: 1,
    icon: "dry-cleaning" as const,
  },
  {
    id: "kering",
    name: "Cuci Kering",
    price: 5000,
    unit: "kg",
    est: "Est. 12 Jam",
    defaultQty: 3,
    step: 0.5,
    icon: "air" as const,
  },
];

export default function BuatPesananScreen() {
  const router = useRouter();
  const [selectedService, setSelectedService] = useState(SERVICES[0]);
  const [qty, setQty] = useState(SERVICES[0].defaultQty);
  const [isDelivery, setIsDelivery] = useState(true);
  const [gpsLabel, setGpsLabel] = useState(
    "Geser pin untuk sesuaikan titik jemput",
  );
  const [addressDetail, setAddressDetail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSelectService = (srv: (typeof SERVICES)[0]) => {
    setSelectedService(srv);
    setQty(srv.defaultQty);
  };

  const handleStep = (delta: number) => {
    const next = Math.round((qty + delta) * 10) / 10;
    if (next >= selectedService.step) {
      setQty(next);
    }
  };

  const formatRupiah = (val: number) =>
    "Rp " + Math.round(val).toLocaleString("id-ID");

  const handleCreateOrder = () => {
    setSubmitted(true);
    setTimeout(() => {
      router.push("/nota_digital_detail_pesanan");
    }, 800);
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
          Create New Order & Gps Pin Point
        </Text>
        <View style={styles.avatarCircle}>
          <MaterialIcons name="person" size={18} color={Colors.onPrimary} />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Pilih Layanan */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Pilih Layanan</Text>
            <Text style={styles.badgeText}>3 TERSEDIA</Text>
          </View>

          {SERVICES.map((srv) => {
            const active = srv.id === selectedService.id;
            return (
              <TouchableOpacity
                key={srv.id}
                style={[styles.serviceCard, active && styles.serviceCardActive]}
                activeOpacity={0.85}
                onPress={() => handleSelectService(srv)}
              >
                <View style={styles.serviceLeft}>
                  <View
                    style={[
                      styles.serviceIcon,
                      active && styles.serviceIconActive,
                    ]}
                  >
                    <MaterialIcons
                      name={srv.icon}
                      size={24}
                      color={
                        active ? Colors.onPrimary : Colors.onSurfaceVariant
                      }
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.serviceName}>{srv.name}</Text>
                    <View style={styles.serviceMeta}>
                      <Text
                        style={[
                          styles.servicePrice,
                          active && { color: Colors.primary },
                        ]}
                      >
                        {formatRupiah(srv.price)}/{srv.unit}
                      </Text>
                      <View style={styles.dot} />
                      <Text style={styles.serviceEst}>{srv.est}</Text>
                    </View>
                  </View>
                </View>
                <View
                  style={[
                    styles.checkCircle,
                    active && styles.checkCircleActive,
                  ]}
                >
                  {active && (
                    <MaterialIcons
                      name="check"
                      size={16}
                      color={Colors.onPrimary}
                    />
                  )}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Quantity Stepper & Total */}
        <View style={styles.card}>
          <View style={styles.stepperRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>Perkiraan Berat / Jumlah</Text>
              <Text style={styles.cardSub}>
                Ditimbang ulang saat penjemputan
              </Text>
            </View>
            <View style={styles.stepperBox}>
              <TouchableOpacity
                style={styles.stepBtn}
                onPress={() => handleStep(-selectedService.step)}
              >
                <MaterialIcons
                  name="remove"
                  size={20}
                  color={Colors.onSurface}
                />
              </TouchableOpacity>
              <View style={styles.qtyDisplay}>
                <Text style={styles.qtyText}>
                  {Number.isInteger(qty) ? qty : qty.toFixed(1)}
                </Text>
                <Text style={styles.unitText}>{selectedService.unit}</Text>
              </View>
              <TouchableOpacity
                style={[styles.stepBtn, { backgroundColor: Colors.primary }]}
                onPress={() => handleStep(selectedService.step)}
              >
                <MaterialIcons name="add" size={20} color={Colors.onPrimary} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.totalBox}>
            <Text style={styles.totalLabel}>Total Estimasi Biaya</Text>
            <Text style={styles.totalValue}>
              {formatRupiah(qty * selectedService.price)}
            </Text>
          </View>
        </View>

        {/* Delivery Toggle */}
        <View style={styles.deliveryCard}>
          <View style={styles.deliveryLeft}>
            <View style={styles.deliveryIcon}>
              <MaterialIcons
                name="two-wheeler"
                size={22}
                color={Colors.tertiary}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>Layanan Antar-Jemput</Text>
              <Text style={styles.cardSub}>
                Kurir jemput & antar ke lokasimu
              </Text>
            </View>
          </View>
          <Switch
            value={isDelivery}
            onValueChange={setIsDelivery}
            trackColor={{
              false: Colors.surfaceContainerHighest,
              true: Colors.primary,
            }}
            thumbColor={isDelivery ? Colors.onPrimary : Colors.onSurfaceVariant}
          />
        </View>

        {/* Conditional Map & Address */}
        {isDelivery && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Lokasi Penjemputan</Text>
              <TouchableOpacity
                style={styles.gpsBtn}
                onPress={() =>
                  setGpsLabel("Lokasi GPS terkunci: Jl. Sudirman No. 45")
                }
              >
                <MaterialIcons
                  name="my-location"
                  size={16}
                  color={Colors.primary}
                />
                <Text style={styles.gpsBtnText}>Gunakan Lokasi Saat Ini</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.mapContainer}>
              <Image
                source={{
                  uri: "https://lh3.googleusercontent.com/aida-public/AB6AXuCG6y3jOPtQVBKG9OC5I7VXCA7mYaSRHOcJUYnK6xRGBBF_ifUPB1e-HukmeXlZGwWIXFUL1iLB6Tic5nE_5MXviIKIGu_Xe-dgLBRMD-sacxC1WKT_RkO_4sPJSz9COBWQqdL6acvKqJCcH-FqJ8R2rCh0ZxqkR3w5UI0SV5axUfXkE1b9SRNiCH3X-ZuPUMx6Kt-9ERpdmble_NxCuQL-_wNyOVfiXEVjyipKLkw",
                }}
                style={styles.mapImage}
              />
              <View style={styles.pinCenter}>
                <View style={styles.pinBadge}>
                  <Text style={styles.pinBadgeText}>Titik Jemput</Text>
                </View>
                <MaterialIcons
                  name="location-on"
                  size={40}
                  color={Colors.primary}
                />
              </View>
              <View style={styles.gpsPill}>
                <Text style={styles.gpsPillText} numberOfLines={1}>
                  {gpsLabel}
                </Text>
                <MaterialIcons
                  name="verified"
                  size={18}
                  color={Colors.tertiary}
                />
              </View>
            </View>

            <View style={{ gap: 6 }}>
              <Text style={styles.inputLabel}>
                Detail Alamat / Patokan Penjemputan
              </Text>
              <TextInput
                style={styles.textArea}
                placeholder="Contoh: Depan gerbang pabrik / Kost warna biru"
                placeholderTextColor={Colors.outline}
                multiline
                numberOfLines={3}
                value={addressDetail}
                onChangeText={setAddressDetail}
              />
            </View>
          </View>
        )}

        {/* Submit CTA */}
        <TouchableOpacity
          style={styles.submitBtn}
          activeOpacity={0.85}
          onPress={handleCreateOrder}
        >
          <MaterialIcons
            name="receipt-long"
            size={22}
            color={Colors.onPrimary}
          />
          <Text style={styles.submitBtnText}>Buat Pesanan Digital</Text>
        </TouchableOpacity>
        {submitted && (
          <Text style={styles.feedbackText}>
            Pesanan digital berhasil dibuat! Mengalihkan ke ringkasan...
          </Text>
        )}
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
  scrollContent: { paddingHorizontal: 20, paddingBottom: 36, gap: 20 },
  section: { gap: 10 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: { fontSize: 18, fontWeight: "600", color: Colors.onSurface },
  badgeText: { fontSize: 11, fontWeight: "700", color: Colors.primary },
  serviceCard: {
    backgroundColor: Colors.surfaceContainer,
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  serviceCardActive: { backgroundColor: Colors.surfaceContainerHigh },
  serviceLeft: { flexDirection: "row", alignItems: "center", gap: 14, flex: 1 },
  serviceIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: Colors.surfaceContainerHighest,
    alignItems: "center",
    justifyContent: "center",
  },
  serviceIconActive: { backgroundColor: Colors.primary },
  serviceName: { fontSize: 15, fontWeight: "600", color: Colors.onSurface },
  serviceMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  servicePrice: {
    fontSize: 14,
    fontWeight: "600",
    color: Colors.onSurfaceVariant,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.outline,
  },
  serviceEst: { fontSize: 12, color: Colors.onSurfaceVariant },
  checkCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.surfaceContainerHighest,
    alignItems: "center",
    justifyContent: "center",
  },
  checkCircleActive: { backgroundColor: Colors.primary },
  card: {
    backgroundColor: Colors.surfaceContainer,
    borderRadius: 16,
    padding: 16,
    gap: 14,
  },
  stepperRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  cardTitle: { fontSize: 15, fontWeight: "600", color: Colors.onSurface },
  cardSub: { fontSize: 12, color: Colors.onSurfaceVariant, marginTop: 2 },
  stepperBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surfaceContainerHigh,
    padding: 4,
    borderRadius: 999,
  },
  stepBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceContainerHighest,
    alignItems: "center",
    justifyContent: "center",
  },
  qtyDisplay: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
    paddingHorizontal: 12,
  },
  qtyText: { fontSize: 20, fontWeight: "600", color: Colors.onSurface },
  unitText: { fontSize: 13, fontWeight: "600", color: Colors.primary },
  totalBox: {
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: 14,
    padding: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: { fontSize: 14, color: Colors.onSurfaceVariant },
  totalValue: { fontSize: 20, fontWeight: "700", color: Colors.primary },
  deliveryCard: {
    backgroundColor: Colors.surfaceContainer,
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  deliveryLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  deliveryIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "rgba(86, 229, 169, 0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  gpsBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "rgba(142, 213, 255, 0.15)",
  },
  gpsBtnText: { fontSize: 12, fontWeight: "600", color: Colors.primary },
  mapContainer: {
    height: 220,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: Colors.surfaceContainerHigh,
    justifyContent: "center",
    alignItems: "center",
  },
  mapImage: { width: "100%", height: "100%" },
  pinCenter: { position: "absolute", alignItems: "center" },
  pinBadge: {
    backgroundColor: Colors.surfaceContainerHighest,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 4,
  },
  pinBadgeText: { fontSize: 11, fontWeight: "700", color: Colors.onSurface },
  gpsPill: {
    position: "absolute",
    bottom: 10,
    left: 10,
    right: 10,
    backgroundColor: "rgba(11, 19, 38, 0.9)",
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  gpsPillText: {
    fontSize: 12,
    color: Colors.onSurface,
    flex: 1,
    marginRight: 8,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.onSurfaceVariant,
  },
  textArea: {
    backgroundColor: Colors.surfaceContainer,
    borderRadius: 16,
    padding: 14,
    color: Colors.onSurface,
    fontSize: 14,
    minHeight: 84,
    textAlignVertical: "top",
  },
  submitBtn: {
    height: 54,
    borderRadius: 999,
    backgroundColor: Colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  submitBtnText: { fontSize: 15, fontWeight: "600", color: Colors.onPrimary },
  feedbackText: { textAlign: "center", fontSize: 12, color: Colors.tertiary },
});
