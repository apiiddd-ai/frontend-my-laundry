import { MaterialIcons } from "@expo/vector-icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { Region } from "react-native-maps";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/theme";
import { ordersApi, servicesApi } from "@/api/endpoint";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import type { ServiceDTO } from "@/types/api";

const INITIAL_REGION: Region = {
  latitude: -7.9132763,
  longitude: 112.5841074,
  latitudeDelta: 0.005,
  longitudeDelta: 0.005,
};

const formatRupiah = (val: number) =>
  "Rp " + Math.round(val).toLocaleString("id-ID");

export default function BuatPesananScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const mapRef = useRef<MapView | null>(null);
  const { isOffline } = useNetworkStatus();

  const { data: services = [], isLoading: loadingServices } = useQuery<
    ServiceDTO[]
  >({
    queryKey: ["services"],
    queryFn: () => servicesApi.getAll(),
  });

  const [selectedService, setSelectedService] = useState<ServiceDTO | null>(
    null,
  );
  const [qty, setQty] = useState(1);
  const [isDelivery, setIsDelivery] = useState(true);
  const [region, setRegion] = useState<Region>(INITIAL_REGION);
  const [gpsLabel, setGpsLabel] = useState(
    "Geser peta untuk sesuaikan titik jemput",
  );
  const [loadingGps, setLoadingGps] = useState(false);
  const [addressDetail, setAddressDetail] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (services.length > 0 && !selectedService) {
      const first = services[0];
      setSelectedService(first);
      setQty(first.unit === "kg" ? 3 : 2);
    }
  }, [services, selectedService]);

  const stepValue = selectedService?.unit === "kg" ? 0.5 : 1;

  const handleSelectService = (srv: ServiceDTO) => {
    setSelectedService(srv);
    setQty(srv.unit === "kg" ? 3 : 2);
  };

  const handleStep = (delta: number) => {
    const next = Math.round((qty + delta) * 10) / 10;
    if (next >= stepValue) {
      setQty(next);
    }
  };

  const updateAddressLabel = async (latitude: number, longitude: number) => {
    try {
      const results = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });
      if (results.length > 0) {
        const place = results[0];
        const parts = [place.street, place.district, place.city].filter(
          Boolean,
        );
        if (parts.length > 0) {
          setGpsLabel(parts.join(", "));
          return;
        }
      }
    } catch {
      // Fallback ke angka koordinat jika offline
    }
    setGpsLabel(`Titik: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
  };

  const handleUseCurrentLocation = async () => {
    try {
      setLoadingGps(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Izin Lokasi Ditolak",
          "Aktifkan izin lokasi di pengaturan perangkat untuk menggunakan GPS saat ini.",
        );
        return;
      }

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const nextRegion: Region = {
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
        latitudeDelta: 0.004,
        longitudeDelta: 0.004,
      };

      setRegion(nextRegion);
      mapRef.current?.animateToRegion(nextRegion, 600);
      await updateAddressLabel(loc.coords.latitude, loc.coords.longitude);
    } catch {
      Alert.alert(
        "Gagal Mengambil Lokasi",
        "Pastikan GPS perangkat aktif lalu coba lagi.",
      );
    } finally {
      setLoadingGps(false);
    }
  };

  const handleRegionChangeComplete = (newRegion: Region) => {
    setRegion(newRegion);
    setGpsLabel(
      `Titik: ${newRegion.latitude.toFixed(5)}, ${newRegion.longitude.toFixed(5)}`,
    );
  };

  const createOrderMutation = useMutation({
    mutationFn: () =>
      ordersApi.create({
        service_id: selectedService!.id,
        weight_or_qty: qty,
        is_delivery: isDelivery,
        pickup_latitude: isDelivery ? region.latitude : null,
        pickup_longitude: isDelivery ? region.longitude : null,
        address_notes: isDelivery ? addressDetail.trim() : null,
      }),
    onSuccess: (createdOrder) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      router.replace({
        pathname: "/nota_digital_detail_pesanan",
        params: { id: String(createdOrder.id) },
      });
    },
    onError: (err) => {
      if (axios.isAxiosError(err) && err.response?.status === 422) {
        const msg =
          err.response.data?.message || "Periksa kembali data pesanan Anda.";
        setErrorMsg(msg);
      } else {
        setErrorMsg("Gagal membuat pesanan. Silakan coba lagi.");
      }
    },
  });

  const handleCreateOrder = () => {
    setErrorMsg("");
    if (!selectedService) {
      setErrorMsg("Pilih salah satu layanan terlebih dahulu.");
      return;
    }
    if (isDelivery && !addressDetail.trim()) {
      setErrorMsg("Detail alamat / patokan wajib diisi untuk antar-jemput.");
      return;
    }
    createOrderMutation.mutate();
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
          Buat Pesanan Baru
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
            <Text style={styles.badgeText}>{services.length} TERSEDIA</Text>
          </View>

          {loadingServices ? (
            <ActivityIndicator size="small" color={Colors.primary} />
          ) : (
            services.map((srv) => {
              const active = srv.id === selectedService?.id;
              return (
                <TouchableOpacity
                  key={srv.id}
                  style={[
                    styles.serviceCard,
                    active && styles.serviceCardActive,
                  ]}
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
                        name={
                          srv.unit === "pcs"
                            ? "dry-cleaning"
                            : "local-laundry-service"
                        }
                        size={24}
                        color={
                          active ? Colors.onPrimary : Colors.onSurfaceVariant
                        }
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.serviceName}>{srv.service_name}</Text>
                      <View style={styles.serviceMeta}>
                        <Text
                          style={[
                            styles.servicePrice,
                            active && { color: Colors.primary },
                          ]}
                        >
                          {formatRupiah(srv.price_per_unit)}/{srv.unit}
                        </Text>
                        <View style={styles.dot} />
                        <Text style={styles.serviceEst}>
                          Est. {srv.estimated_hours} Jam
                        </Text>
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
            })
          )}
        </View>

        {/* Quantity Stepper & Total */}
        {selectedService && (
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
                  onPress={() => handleStep(-stepValue)}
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
                  onPress={() => handleStep(stepValue)}
                >
                  <MaterialIcons
                    name="add"
                    size={20}
                    color={Colors.onPrimary}
                  />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.totalBox}>
              <Text style={styles.totalLabel}>Total Estimasi Biaya</Text>
              <Text style={styles.totalValue}>
                {formatRupiah(qty * selectedService.price_per_unit)}
              </Text>
            </View>
          </View>
        )}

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
                disabled={loadingGps}
                onPress={handleUseCurrentLocation}
              >
                {loadingGps ? (
                  <ActivityIndicator size="small" color={Colors.primary} />
                ) : (
                  <MaterialIcons
                    name="my-location"
                    size={16}
                    color={Colors.primary}
                  />
                )}
                <Text style={styles.gpsBtnText}>
                  {loadingGps ? "Mencari..." : "Gunakan Lokasi Saat Ini"}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.mapContainer}>
              <MapView
                ref={mapRef}
                style={styles.mapImage}
                initialRegion={region}
                showsUserLocation
                showsMyLocationButton={false}
                onRegionChangeComplete={handleRegionChangeComplete}
              />

              <View style={styles.pinCenter} pointerEvents="none">
                <View style={styles.pinBadge}>
                  <Text style={styles.pinBadgeText}>Titik Jemput</Text>
                </View>
                <MaterialIcons
                  name="location-on"
                  size={40}
                  color={Colors.primary}
                />
              </View>

              <View style={styles.gpsPill} pointerEvents="none">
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

        {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

        {/* Submit CTA */}
        <TouchableOpacity
          style={[
            styles.submitBtn,
            (createOrderMutation.isPending || isOffline || !selectedService) &&
              styles.submitBtnDisabled,
          ]}
          activeOpacity={0.85}
          disabled={
            createOrderMutation.isPending || isOffline || !selectedService
          }
          onPress={handleCreateOrder}
        >
          {createOrderMutation.isPending ? (
            <ActivityIndicator size="small" color={Colors.onPrimary} />
          ) : (
            <>
              <MaterialIcons
                name="receipt-long"
                size={22}
                color={Colors.onPrimary}
              />
              <Text style={styles.submitBtnText}>Buat Pesanan Digital</Text>
            </>
          )}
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
  pinCenter: {
    position: "absolute",
    alignItems: "center",
    transform: [{ translateY: -20 }],
  },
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
  errorText: { fontSize: 12, color: Colors.error, textAlign: "center" },
  submitBtn: {
    height: 54,
    borderRadius: 999,
    backgroundColor: Colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnText: { fontSize: 15, fontWeight: "600", color: Colors.onPrimary },
});
