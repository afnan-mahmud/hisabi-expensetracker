import React, { useState } from "react";
import {
  View, Text, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, ScrollView, Platform,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { login, clearError } from "../../store/slices/authSlice";
import { Button, Input } from "../../components/common";
import { COLORS, SPACING, RADIUS, FONTS } from "../../constants/colors";

export default function LoginScreen({ navigation }) {
  const dispatch = useDispatch();
  const { loading, error } = useSelector((s) => s.auth);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword]     = useState("");
  const [errors, setErrors]         = useState({});

  const validate = () => {
    const e = {};
    if (!identifier.trim()) e.identifier = "ফোন নম্বর বা ইমেইল দিন";
    if (!password.trim())   e.password   = "পাসওয়ার্ড দিন";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = () => {
    if (!validate()) return;
    dispatch(login({ identifier, password }));
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

        <View style={styles.header}>
          <Text style={styles.logo}>৳</Text>
          <Text style={styles.title}>টাকার হিসাব</Text>
          <Text style={styles.subtitle}>আপনার অ্যাকাউন্টে লগইন করুন</Text>
        </View>

        {error && (
          <TouchableOpacity style={styles.errorBox} onPress={() => dispatch(clearError())}>
            <Text style={styles.errorText}>{error}</Text>
          </TouchableOpacity>
        )}

        <Input
          label="ফোন নম্বর বা ইমেইল"
          value={identifier}
          onChangeText={(v) => { setIdentifier(v); setErrors((p) => ({ ...p, identifier: "" })); }}
          placeholder="01XXXXXXXXX অথবা email"
          keyboardType="email-address"
          error={errors.identifier}
        />

        <Input
          label="পাসওয়ার্ড"
          value={password}
          onChangeText={(v) => { setPassword(v); setErrors((p) => ({ ...p, password: "" })); }}
          placeholder="আপনার পাসওয়ার্ড"
          secureTextEntry
          error={errors.password}
        />

        <Button title="লগইন করুন" onPress={handleLogin} loading={loading} style={styles.btn} />

        <TouchableOpacity onPress={() => navigation.navigate("Signup")} style={styles.linkRow}>
          <Text style={styles.linkText}>
            অ্যাকাউন্ট নেই? <Text style={styles.link}>নতুন অ্যাকাউন্ট তৈরি করুন</Text>
          </Text>
        </TouchableOpacity>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content:   { padding: SPACING.lg, paddingBottom: SPACING.xxl, flexGrow: 1, justifyContent: "center" },
  header:    { alignItems: "center", marginBottom: SPACING.xl },
  logo:      { fontSize: 56, color: COLORS.primary },
  title:     { fontSize: 28, ...FONTS.bold, color: COLORS.textPrimary, marginTop: 4 },
  subtitle:  { fontSize: 14, color: COLORS.textSecondary, marginTop: 4 },
  errorBox:  { backgroundColor: "#FAECE7", padding: SPACING.md, borderRadius: RADIUS.sm, marginBottom: SPACING.md },
  errorText: { color: COLORS.expense, fontSize: 14 },
  btn:       { marginTop: SPACING.sm },
  linkRow:   { alignItems: "center", marginTop: SPACING.lg },
  linkText:  { fontSize: 14, color: COLORS.textSecondary },
  link:      { color: COLORS.primary, ...FONTS.medium },
});
