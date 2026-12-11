import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../constants/theme";

const PAGES = [
  {
    group: "Autentikasi",
    items: [
      { title: "Login Akun", route: "/login_akun", icon: "login" as const },
      {
        title: "Daftar Akun Baru",
        route: "/daftar_akun_baru",
        icon: "person-add" as const,
      },
    ],
  },
  {
    group: "Pelanggan (Customer)",
    items: [
      {
        title: "Beranda Pelanggan",
        route: "/beranda_pelanggan",
        icon: "home" as const,
      },
      {
        title: "Buat Pesanan & Pin Point GPS",
        route: "/buat_pesanan",
        icon: "add-location-alt" as const,
      },
      {
        title: "Nota Digital & Detail Pesanan",
        route: "/nota_digital_detail_pesanan",
        icon: "receipt-long" as const,
      },
    ],
  },
  {
    group: "Admin & Operasional",
    items: [
      {
        title: "Admin Dashboard",
        route: "/admin_dashboard",
        icon: "dashboard" as const,
      },
      {
        title: "Kelola Pesanan & Lokasi Admin",
        route: "/kelola_pesanan_lokasi_admin",
        icon: "local-shipping" as const,
      },
      {
        title: "Manajemen Layanan & Tarif",
        route: "/manajemen_layanan_tarif",
        icon: "local-laundry-service" as const,
      },
    ],
  },
];

export default function IndexScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.badge}>MYLAUNDRY UI</Text>
          <Text style={styles.title}>Daftar Halaman Aplikasi</Text>
          <Text style={styles.subtitle}>
            Pilih layar untuk pratinjau langsung di Expo Go
          </Text>
        </View>

        {PAGES.map((section) => (
          <View key={section.group} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.group}</Text>
            {section.items.map((item) => (
              <TouchableOpacity
                key={item.route}
                style={styles.card}
                activeOpacity={0.8}
                onPress={() => router.push(item.route as any)}
              >
                <View style={styles.iconCircle}>
                  <MaterialIcons
                    name={item.icon}
                    size={22}
                    color={Colors.primary}
                  />
                </View>
                <View style={styles.cardText}>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <Text style={styles.cardPath}>{item.route}/index.tsx</Text>
                </View>
                <MaterialIcons
                  name="chevron-right"
                  size={22}
                  color={Colors.outline}
                />
              </TouchableOpacity>
            ))}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.surface },
  content: { padding: 20, paddingBottom: 40 },
  header: { marginBottom: 24, marginTop: 12 },
  badge: {
    fontSize: 11,
    fontWeight: "700",
    color: Colors.primary,
    letterSpacing: 1,
    marginBottom: 4,
  },
  title: { fontSize: 24, fontWeight: "700", color: Colors.onSurface },
  subtitle: { fontSize: 14, color: Colors.onSurfaceVariant, marginTop: 4 },
  section: { marginBottom: 22 },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: Colors.onSurfaceVariant,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surfaceContainer,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "rgba(142, 213, 255, 0.15)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  cardText: { flex: 1 },
  cardTitle: { fontSize: 15, fontWeight: "600", color: Colors.onSurface },
  cardPath: { fontSize: 12, color: Colors.outline, marginTop: 2 },
});
