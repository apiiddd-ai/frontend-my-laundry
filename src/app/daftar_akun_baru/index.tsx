import { useAuth } from "@/context/AuthContext";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { MaterialIcons } from "@expo/vector-icons";
import axios from "axios";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/theme";

export default function DaftarAkunBaruScreen() {
  const router = useRouter();
  const { register } = useAuth();
  const { isOffline } = useNetworkStatus();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [errorMsg, setErrorMsg] = useState("");

  const handleRegister = async () => {
    setErrorMsg("");
    setFieldErrors({});

    if (!fullName.trim()) {
      setFieldErrors({ name: ["Nama lengkap wajib diisi."] });
      return;
    }
    if (!phone.trim()) {
      setFieldErrors({ phone_number: ["Nomor WhatsApp wajib diisi."] });
      return;
    }
    if (password.length < 6) {
      setFieldErrors({ password: ["Kata sandi minimal 6 karakter."] });
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    setIsSubmitting(true);
    try {
      await register(fullName.trim(), phone.trim(), password);
      // Auto-login langsung ke beranda pelanggan
      router.replace("/beranda_pelanggan");
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const status = err.response?.status;
        if (status === 422) {
          const errors = err.response?.data?.errors ?? {};
          setFieldErrors(errors);
          if (Object.keys(errors).length === 0) {
            setErrorMsg(
              err.response?.data?.message ||
                "Data yang dimasukkan tidak valid.",
            );
          }
        } else if (status === 500 || status === 503) {
          setErrorMsg("Terjadi gangguan pada server. Silakan coba lagi.");
        } else {
          setErrorMsg("Gagal terhubung ke server. Periksa koneksi Anda.");
        }
      } else {
        setErrorMsg("Terjadi kesalahan yang tidak terduga.");
      }
    } finally {
      setIsSubmitting(false);
    }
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
          <Text style={styles.headerTitle}>Daftar Akun Baru</Text>
        </View>

        {/* Registration Form */}
        <View style={styles.form}>
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Nama Lengkap</Text>
            <View style={styles.inputBox}>
              <MaterialIcons
                name="person"
                size={20}
                color={Colors.outline}
                style={styles.leftIcon}
              />
              <TextInput
                style={styles.input}
                placeholder="Contoh: Budi Santoso"
                placeholderTextColor={Colors.outline}
                value={fullName}
                onChangeText={setFullName}
              />
            </View>
            {fieldErrors.name?.[0] ? (
              <Text style={styles.errorText}>{fieldErrors.name[0]}</Text>
            ) : null}
          </View>

          <View style={styles.fieldGroup}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>Nomor WhatsApp</Text>
              <Text style={styles.subLabel}>Untuk login & notifikasi</Text>
            </View>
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
            {fieldErrors.phone_number?.[0] ? (
              <Text style={styles.errorText}>
                {fieldErrors.phone_number[0]}
              </Text>
            ) : null}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Kata Sandi</Text>
            <View style={styles.inputBox}>
              <MaterialIcons
                name="lock"
                size={20}
                color={Colors.outline}
                style={styles.leftIcon}
              />
              <TextInput
                style={[styles.input, { paddingRight: 44 }]}
                placeholder="Minimal 6 karakter"
                placeholderTextColor={Colors.outline}
                secureTextEntry={!showPass}
                value={password}
                onChangeText={setPassword}
              />
              <TouchableOpacity
                style={styles.eyeBtn}
                onPress={() => setShowPass(!showPass)}
              >
                <MaterialIcons
                  name={showPass ? "visibility" : "visibility-off"}
                  size={20}
                  color={Colors.onSurfaceVariant}
                />
              </TouchableOpacity>
            </View>
            {fieldErrors.password?.[0] ? (
              <Text style={styles.errorText}>{fieldErrors.password[0]}</Text>
            ) : null}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Konfirmasi Kata Sandi</Text>
            <View style={styles.inputBox}>
              <MaterialIcons
                name="verified-user"
                size={20}
                color={Colors.outline}
                style={styles.leftIcon}
              />
              <TextInput
                style={[styles.input, { paddingRight: 44 }]}
                placeholder="Ulangi kata sandi"
                placeholderTextColor={Colors.outline}
                secureTextEntry={!showConfirm}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />
              <TouchableOpacity
                style={styles.eyeBtn}
                onPress={() => setShowConfirm(!showConfirm)}
              >
                <MaterialIcons
                  name={showConfirm ? "visibility" : "visibility-off"}
                  size={20}
                  color={Colors.onSurfaceVariant}
                />
              </TouchableOpacity>
            </View>
            {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}
          </View>

          <TouchableOpacity
            style={[
              styles.submitBtn,
              (isSubmitting || isOffline) && styles.submitBtnDisabled,
            ]}
            activeOpacity={0.85}
            disabled={isSubmitting || isOffline}
            onPress={handleRegister}
          >
            {isSubmitting ? (
              <ActivityIndicator size="small" color={Colors.onPrimary} />
            ) : (
              <>
                <Text style={styles.submitBtnText}>Daftar Akun</Text>
                <MaterialIcons
                  name="arrow-forward"
                  size={20}
                  color={Colors.onPrimary}
                />
              </>
            )}
          </TouchableOpacity>

          <View style={styles.loginRow}>
            <Text style={styles.loginHint}>Sudah punya akun?</Text>
            <TouchableOpacity onPress={() => router.push("/login_akun")}>
              <Text style={styles.loginLink}>Masuk</Text>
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
            Notifikasi pembaruan status cucian dan info akun akan dikirimkan
            melalui WhatsApp & aplikasi secara real-time.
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
    alignItems: "baseline",
    paddingHorizontal: 4,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: Colors.onSurfaceVariant,
    paddingHorizontal: 4,
  },
  subLabel: { fontSize: 12, color: Colors.outline },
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
  submitBtnDisabled: { opacity: 0.6 },
  submitBtnText: { fontSize: 15, fontWeight: "600", color: Colors.onPrimary },
  loginRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
  },
  loginHint: { fontSize: 14, color: Colors.onSurfaceVariant },
  loginLink: { fontSize: 15, fontWeight: "600", color: Colors.primary },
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
