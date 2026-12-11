import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/theme";

export default function LoginAkunScreen() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleLogin = () => {
    setErrorMsg("");
    if (!phone.trim()) {
      setErrorMsg("Nomor WhatsApp wajib diisi.");
      return;
    }
    if (password.length < 6) {
      setErrorMsg("Kata sandi minimal 6 karakter.");
      return;
    }
    router.push("/beranda_pelanggan");
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => router.back()}
          >
            <MaterialIcons
              name="arrow-back"
              size={22}
              color={Colors.onSurface}
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Masuk ke MyLaundry</Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Nomor WhatsApp</Text>
            <View style={styles.inputBox}>
              <MaterialIcons
                name="chat"
                size={20}
                color={Colors.tertiary}
                style={styles.leftIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="0812xxxxxxxx"
                placeholderTextColor={Colors.outline}
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
              />
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>Kata Sandi</Text>
              <TouchableOpacity>
                <Text style={styles.forgotLink}>Lupa kata sandi?</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.inputBox}>
              <MaterialIcons
                name="lock"
                size={20}
                color={Colors.outline}
                style={styles.leftIcon}
              />
              <TextInput
                style={[styles.input, { paddingRight: 44 }]}
                placeholder="Masukkan kata sandi"
                placeholderTextColor={Colors.outline}
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
              />
              <TouchableOpacity
                style={styles.eyeBtn}
                onPress={() => setShowPassword(!showPassword)}
              >
                <MaterialIcons
                  name={showPassword ? "visibility" : "visibility-off"}
                  size={20}
                  color={Colors.onSurfaceVariant}
                />
              </TouchableOpacity>
            </View>
            {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}
          </View>

          <TouchableOpacity
            style={styles.submitBtn}
            activeOpacity={0.85}
            onPress={handleLogin}
          >
            <Text style={styles.submitBtnText}>Masuk Sekarang</Text>
            <MaterialIcons
              name="arrow-forward"
              size={20}
              color={Colors.onPrimary}
            />
          </TouchableOpacity>

          <View style={styles.registerRow}>
            <Text style={styles.registerHint}>Belum punya akun?</Text>
            <TouchableOpacity onPress={() => router.push("/daftar_akun_baru")}>
              <Text style={styles.registerLink}>Daftar Baru</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Bottom Note */}
        <View style={styles.noteBox}>
          <MaterialIcons
            name="notifications-active"
            size={20}
            color={Colors.primary}
          />
          <Text style={styles.noteText}>
            Izin notifikasi akan diminta setelah masuk untuk update status
            cucian secara real-time.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.surface },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 32 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 16,
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surfaceContainer,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: { fontSize: 20, fontWeight: "600", color: Colors.onSurface },
  form: { gap: 16 },
  fieldGroup: { gap: 6 },
  labelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 4,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.onSurfaceVariant,
    paddingHorizontal: 4,
  },
  forgotLink: { fontSize: 13, fontWeight: "600", color: Colors.primary },
  inputBox: {
    height: 52,
    borderRadius: 16,
    backgroundColor: Colors.surfaceContainer,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
  },
  leftIcon: { marginRight: 10 },
  input: { flex: 1, color: Colors.onSurface, fontSize: 14 },
  eyeBtn: {
    position: "absolute",
    right: 8,
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  errorText: { fontSize: 12, color: Colors.error, paddingHorizontal: 4 },
  submitBtn: {
    height: 52,
    borderRadius: 999,
    backgroundColor: Colors.primaryContainer,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 12,
  },
  submitBtnText: { fontSize: 15, fontWeight: "600", color: Colors.onPrimary },
  registerRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
  },
  registerHint: { fontSize: 14, color: Colors.onSurfaceVariant },
  registerLink: { fontSize: 15, fontWeight: "600", color: Colors.primary },
  noteBox: {
    marginTop: 20,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    backgroundColor: Colors.surfaceContainerLow,
    borderRadius: 16,
    padding: 16,
  },
  noteText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: Colors.onSurfaceVariant,
  },
});
