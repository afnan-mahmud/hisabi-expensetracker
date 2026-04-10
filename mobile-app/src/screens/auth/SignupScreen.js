import React, { useState } from "react";
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { signup, clearError } from "../../store/slices/authSlice";
import { Button, Input } from "../../components/common";
import { COLORS, SPACING, RADIUS, FONTS } from "../../constants/colors";
import { PROFESSIONS } from "../../constants";

export default function SignupScreen({ navigation }) {
  const dispatch = useDispatch();
  const { loading, error } = useSelector((s) => s.auth);

  const [form, setForm] = useState({
    name: "", phone: "", email: "", password: "",
    profession: "", jobTitle: "", studentClass: "", monthlySalary: "",
  });
  const [errors, setErrors] = useState({});

  const set = (key, val) => { setForm((p) => ({ ...p, [key]: val })); setErrors((p) => ({ ...p, [key]: "" })); };

  const validate = () => {
    const e = {};
    if (!form.name.trim())     e.name     = "নাম দিন";
    if (!form.phone.trim())    e.phone    = "ফোন নম্বর দিন";
    if (!form.password.trim()) e.password = "পাসওয়ার্ড দিন";
    if (form.password.length < 6) e.password = "পাসওয়ার্ড কমপক্ষে ৬ অক্ষর";
    if (!form.profession)      e.profession = "পেশা বাছুন";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSignup = () => {
    if (!validate()) return;
    const payload = {
      name: form.name, phone: form.phone,
      email: form.email || undefined,
      password: form.password,
      profession: form.profession,
      jobTitle: form.jobTitle || undefined,
      studentClass: form.studentClass || undefined,
      monthlySalary: form.monthlySalary ? Number(form.monthlySalary) : 0,
    };
    dispatch(signup(payload));
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

        <View style={styles.header}>
          <Text style={styles.logo}>৳</Text>
          <Text style={styles.title}>টাকার হিসাব</Text>
          <Text style={styles.subtitle}>নতুন অ্যাকাউন্ট তৈরি করুন</Text>
        </View>

        {error && (
          <TouchableOpacity style={styles.errorBox} onPress={() => dispatch(clearError())}>
            <Text style={styles.errorText}>{error}</Text>
          </TouchableOpacity>
        )}

        <Input label="পূর্ণ নাম *" value={form.name} onChangeText={(v) => set("name", v)}
          placeholder="আপনার নাম" error={errors.name} />

        <Input label="ফোন নম্বর *" value={form.phone} onChangeText={(v) => set("phone", v)}
          placeholder="01XXXXXXXXX" keyboardType="phone-pad" error={errors.phone} />

        <Input label="ইমেইল (ঐচ্ছিক)" value={form.email} onChangeText={(v) => set("email", v)}
          placeholder="example@email.com" keyboardType="email-address" />

        <Input label="পাসওয়ার্ড *" value={form.password} onChangeText={(v) => set("password", v)}
          placeholder="কমপক্ষে ৬ অক্ষর" secureTextEntry error={errors.password} />

        {/* Profession picker */}
        <View style={styles.fieldWrapper}>
          <Text style={styles.fieldLabel}>পেশা *</Text>
          <View style={styles.chipRow}>
            {PROFESSIONS.map((p) => (
              <TouchableOpacity
                key={p.value}
                style={[styles.chip, form.profession === p.value && styles.chipActive]}
                onPress={() => set("profession", p.value)}
              >
                <Text style={[styles.chipText, form.profession === p.value && styles.chipTextActive]}>
                  {p.labelBn}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          {errors.profession && <Text style={styles.err}>{errors.profession}</Text>}
        </View>

        {form.profession === "job_holder" && (
          <Input label="পদবি / ধরন" value={form.jobTitle} onChangeText={(v) => set("jobTitle", v)}
            placeholder="যেমন: Software Engineer, Teacher" />
        )}
        {form.profession === "student" && (
          <Input label="শ্রেণি / বর্ষ" value={form.studentClass} onChangeText={(v) => set("studentClass", v)}
            placeholder="যেমন: Class 10, 3rd Year" />
        )}

        <Input label="মাসিক আয় (ঐচ্ছিক)" value={form.monthlySalary}
          onChangeText={(v) => set("monthlySalary", v)}
          placeholder="৳ পরিমাণ লিখুন" keyboardType="numeric" />

        <Button title="অ্যাকাউন্ট তৈরি করুন" onPress={handleSignup} loading={loading} style={styles.btn} />

        <TouchableOpacity onPress={() => navigation.navigate("Login")} style={styles.linkRow}>
          <Text style={styles.linkText}>আগেই অ্যাকাউন্ট আছে? <Text style={styles.link}>লগইন করুন</Text></Text>
        </TouchableOpacity>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content:   { padding: SPACING.lg, paddingBottom: SPACING.xxl },
  header:    { alignItems: "center", marginBottom: SPACING.xl, marginTop: SPACING.lg },
  logo:      { fontSize: 48, color: COLORS.primary },
  title:     { fontSize: 26, ...FONTS.bold, color: COLORS.textPrimary, marginTop: 4 },
  subtitle:  { fontSize: 14, color: COLORS.textSecondary, marginTop: 4 },
  errorBox:  { backgroundColor: "#FAECE7", padding: SPACING.md, borderRadius: RADIUS.sm, marginBottom: SPACING.md },
  errorText: { color: COLORS.expense, fontSize: 14 },
  btn:       { marginTop: SPACING.sm },
  fieldWrapper: { marginBottom: SPACING.md },
  fieldLabel:   { fontSize: 14, color: COLORS.textSecondary, marginBottom: 8, ...FONTS.medium },
  chipRow:   { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip:      { paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADIUS.full, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.white },
  chipActive:{ backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText:  { fontSize: 13, color: COLORS.textSecondary },
  chipTextActive: { color: COLORS.white, ...FONTS.medium },
  err:       { color: COLORS.expense, fontSize: 12, marginTop: 4 },
  linkRow:   { alignItems: "center", marginTop: SPACING.lg },
  linkText:  { fontSize: 14, color: COLORS.textSecondary },
  link:      { color: COLORS.primary, ...FONTS.medium },
});
