import { MaterialIcons } from "@expo/vector-icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/theme";
import { servicesApi } from "@/api/endpoint";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import type { ServiceDTO, ServiceUnit } from "@/types/api";

export default function ManajemenLayananTarifScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { isOffline } = useNetworkStatus();

  const {
    data: services = [],
    isLoading,
    isRefetching,
    refetch,
  } = useQuery<ServiceDTO[]>({
    queryKey: ["services"],
    queryFn: () => servicesApi.getAll(),
  });

  const [modalVisible, setModalVisible] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [unit, setUnit] = useState<ServiceUnit>("kg");
  const [price, setPrice] = useState("");
  const [duration, setDuration] = useState("");

  const openAddModal = () => {
    setEditId(null);
    setName("");
    setUnit("kg");
    setPrice("");
    setDuration("");
    setModalVisible(true);
  };

  const openEditModal = (item: ServiceDTO) => {
    setEditId(item.id);
    setName(item.service_name);
    setUnit(item.unit);
    setPrice(String(item.price_per_unit));
    setDuration(String(item.estimated_hours));
    setModalVisible(true);
  };

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = {
        service_name: name.trim(),
        unit,
        price_per_unit: Number(price),
        estimated_hours: Number(duration),
      };
      return editId
        ? servicesApi.update(editId, payload)
        : servicesApi.create(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["services"] });
      setModalVisible(false);
    },
    onError: (err) => {
      const msg =
        axios.isAxiosError(err) && err.response?.data?.message
          ? err.response.data.message
          : "Gagal menyimpan layanan.";
      Alert.alert("Gagal", msg);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => servicesApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["services"] });
    },
    onError: (err) => {
      const msg =
        axios.isAxiosError(err) && err.response?.status === 409
          ? err.response.data?.message ||
            "Layanan tidak dapat dihapus karena sudah digunakan pada pesanan."
          : "Gagal menghapus layanan.";
      Alert.alert("Tidak Dapat Dihapus", msg);
    },
  });

  const confirmDelete = (srv: ServiceDTO) => {
    Alert.alert(
      "Hapus Layanan",
      `Yakin ingin menghapus "${srv.service_name}"?`,
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Hapus",
          style: "destructive",
          onPress: () => deleteMutation.mutate(srv.id),
        },
      ]
    );
  };

  const handleSave = () => {
    if (!name.trim() || !price || !duration) {
      Alert.alert("Validasi", "Semua kolom wajib diisi.");
      return;
    }
    if (Number(price) <= 0 || Number(duration) <= 0) {
      Alert.alert("Validasi", "Harga dan durasi harus bernilai positif.");
      return;
    }
    saveMutation.mutate();
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle} numberOfLines={1}>
          Manajemen Layanan & Tarif
        </Text>
        <View style={styles.avatarCircle}>
          <MaterialIcons name="person" size={18} color={Colors.onPrimary} />
        </View>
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
        {/* Top Summary & Add CTA */}
        <View style={styles.topBar}>
          <View>
            <Text style={styles.katalogLabel}>KATALOG AKTIF</Text>
            <Text style={styles.countText}>
              {services.length} Layanan Tersedia
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.addBtn, isOffline && { opacity: 0.6 }]}
            disabled={isOffline}
            onPress={openAddModal}
          >
            <MaterialIcons name="add" size={20} color={Colors.onPrimary} />
            <Text style={styles.addBtnText}>Tambah Layanan</Text>
          </TouchableOpacity>
        </View>

        {isLoading && services.length === 0 ? (
          <ActivityIndicator
            size="large"
            color={Colors.primary}
            style={{ marginVertical: 32 }}
          />
        ) : (
          services.map((srv) => {
            const isKg = srv.unit === "kg";
            return (
              <View key={srv.id} style={styles.serviceCard}>
                <View style={styles.serviceLeft}>
                  <View
                    style={[
                      styles.iconBox,
                      {
                        backgroundColor: isKg
                          ? "rgba(142, 213, 255, 0.15)"
                          : "rgba(86, 229, 169, 0.15)",
                      },
                    ]}
                  >
                    <MaterialIcons
                      name={isKg ? "local-laundry-service" : "checkroom"}
                      size={24}
                      color={isKg ? Colors.primary : Colors.tertiary}
                    />
                  </View>

                  <View style={{ flex: 1, gap: 4 }}>
                    <View style={styles.titleRow}>
                      <Text style={styles.serviceName} numberOfLines={1}>
                        {srv.service_name}
                      </Text>
                      <View
                        style={[
                          styles.unitBadge,
                          {
                            backgroundColor: isKg
                              ? "rgba(142, 213, 255, 0.15)"
                              : "rgba(86, 229, 169, 0.15)",
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.unitBadgeText,
                            { color: isKg ? Colors.primary : Colors.tertiary },
                          ]}
                        >
                          {srv.unit.toUpperCase()}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.metaRow}>
                      <Text style={styles.priceText}>
                        Rp {Math.round(srv.price_per_unit).toLocaleString("id-ID")}{" "}
                        / {srv.unit}
                      </Text>
                      <View style={styles.durationWrap}>
                        <MaterialIcons
                          name="schedule"
                          size={15}
                          color={Colors.onSurfaceVariant}
                        />
                        <Text style={styles.durationText}>
                          {srv.estimated_hours} Jam
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>

                <View style={styles.actionBtns}>
                  <TouchableOpacity
                    style={[styles.circleAction, isOffline && { opacity: 0.5 }]}
                    disabled={isOffline}
                    onPress={() => openEditModal(srv)}
                  >
                    <MaterialIcons
                      name="edit"
                      size={20}
                      color={Colors.onSurfaceVariant}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.circleAction, isOffline && { opacity: 0.5 }]}
                    disabled={isOffline}
                    onPress={() => confirmDelete(srv)}
                  >
                    <MaterialIcons
                      name="delete"
                      size={20}
                      color={Colors.onSurfaceVariant}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      {/* Bottom Sheet Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.handleBar} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editId ? "Edit Layanan" : "Tambah Layanan"}
              </Text>
              <TouchableOpacity
                style={styles.closeModalBtn}
                onPress={() => setModalVisible(false)}
              >
                <MaterialIcons
                  name="close"
                  size={20}
                  color={Colors.onSurfaceVariant}
                />
              </TouchableOpacity>
            </View>

            <View style={{ gap: 14 }}>
              <View style={{ gap: 6 }}>
                <Text style={styles.inputLabel}>Nama Layanan</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Contoh: Cuci Express"
                  placeholderTextColor={Colors.outline}
                  value={name}
                  onChangeText={setName}
                />
              </View>

              <View style={{ gap: 6 }}>
                <Text style={styles.inputLabel}>Pilihan Satuan</Text>
                <View style={styles.toggleRow}>
                  <TouchableOpacity
                    style={[
                      styles.toggleBtn,
                      unit === "kg" && styles.toggleBtnActive,
                    ]}
                    onPress={() => setUnit("kg")}
                  >
                    <Text
                      style={[
                        styles.toggleText,
                        unit === "kg" && styles.toggleTextActive,
                      ]}
                    >
                      Kilogram (kg)
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.toggleBtn,
                      unit === "pcs" && styles.toggleBtnActive,
                    ]}
                    onPress={() => setUnit("pcs")}
                  >
                    <Text
                      style={[
                        styles.toggleText,
                        unit === "pcs" && styles.toggleTextActive,
                      ]}
                    >
                      Satuan (pcs)
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.twoCol}>
                <View style={{ flex: 1, gap: 6 }}>
                  <Text style={styles.inputLabel}>Harga per Satuan</Text>
                  <View style={styles.priceInputWrap}>
                    <Text style={styles.rpPrefix}>Rp</Text>
                    <TextInput
                      style={[styles.input, { paddingLeft: 38, flex: 1 }]}
                      placeholder="7000"
                      placeholderTextColor={Colors.outline}
                      keyboardType="numeric"
                      value={price}
                      onChangeText={setPrice}
                    />
                  </View>
                </View>

                <View style={{ flex: 1, gap: 6 }}>
                  <Text style={styles.inputLabel}>Estimasi Durasi (Jam)</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="24"
                    placeholderTextColor={Colors.outline}
                    keyboardType="numeric"
                    value={duration}
                    onChangeText={setDuration}
                  />
                </View>
              </View>

              <TouchableOpacity
                style={[
                  styles.submitModalBtn,
                  saveMutation.isPending && { opacity: 0.6 },
                ]}
                disabled={saveMutation.isPending}
                onPress={handleSave}
              >
                {saveMutation.isPending ? (
                  <ActivityIndicator size="small" color={Colors.onPrimary} />
                ) : (
                  <>
                    <MaterialIcons
                      name="check-circle"
                      size={20}
                      color={Colors.onPrimary}
                    />
                    <Text style={styles.submitModalText}>Simpan Layanan</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Bottom Tab Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.push("/admin_dashboard")}
        >
          <MaterialIcons
            name="receipt-long"
            size={22}
            color={Colors.onSurfaceVariant}
          />
          <Text style={styles.navText}>Pesanan</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem}>
          <MaterialIcons
            name="local-laundry-service"
            size={22}
            color={Colors.primary}
          />
          <Text style={[styles.navText, { color: Colors.primary }]}>
            Layanan & Tarif
          </Text>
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
    gap: 8,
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
  scrollContent: { paddingHorizontal: 20, paddingBottom: 96, gap: 12 },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  katalogLabel: { fontSize: 11, fontWeight: "700", color: Colors.primary },
  countText: { fontSize: 12, color: Colors.onSurfaceVariant, marginTop: 2 },
  addBtn: {
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: Colors.primary,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  addBtnText: { fontSize: 13, fontWeight: "600", color: Colors.onPrimary },
  serviceCard: {
    backgroundColor: Colors.surfaceContainer,
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  serviceLeft: { flexDirection: "row", alignItems: "center", gap: 12, flex: 1 },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  serviceName: {
    fontSize: 16,
    fontWeight: "600",
    color: Colors.onSurface,
    flexShrink: 1,
  },
  unitBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999 },
  unitBadgeText: { fontSize: 11, fontWeight: "700" },
  metaRow: { flexDirection: "row", alignItems: "center", gap: 14 },
  priceText: { fontSize: 13, fontWeight: "600", color: Colors.tertiary },
  durationWrap: { flexDirection: "row", alignItems: "center", gap: 4 },
  durationText: { fontSize: 12, color: Colors.onSurfaceVariant },
  actionBtns: { flexDirection: "row", gap: 6 },
  circleAction: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.surfaceContainerHigh,
    alignItems: "center",
    justifyContent: "center",
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(6, 14, 32, 0.82)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: Colors.surfaceContainerHigh,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: 34,
    gap: 16,
  },
  handleBar: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.outline,
    alignSelf: "center",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  modalTitle: { fontSize: 20, fontWeight: "600", color: Colors.onSurface },
  closeModalBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceContainer,
    alignItems: "center",
    justifyContent: "center",
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.onSurfaceVariant,
  },
  input: {
    height: 48,
    borderRadius: 16,
    backgroundColor: Colors.surfaceContainer,
    paddingHorizontal: 14,
    color: Colors.onSurface,
    fontSize: 14,
  },
  toggleRow: {
    flexDirection: "row",
    gap: 8,
    backgroundColor: Colors.surfaceContainer,
    padding: 4,
    borderRadius: 16,
  },
  toggleBtn: {
    flex: 1,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  toggleBtnActive: { backgroundColor: Colors.primary },
  toggleText: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.onSurfaceVariant,
  },
  toggleTextActive: { color: Colors.onPrimary },
  twoCol: { flexDirection: "row", gap: 10 },
  priceInputWrap: { flexDirection: "row", alignItems: "center" },
  rpPrefix: {
    position: "absolute",
    left: 14,
    zIndex: 1,
    fontSize: 13,
    fontWeight: "600",
    color: Colors.outline,
  },
  submitModalBtn: {
    height: 50,
    borderRadius: 999,
    backgroundColor: Colors.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginTop: 4,
  },
  submitModalText: { fontSize: 15, fontWeight: "600", color: Colors.onPrimary },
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