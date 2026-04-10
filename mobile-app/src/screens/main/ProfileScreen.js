import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { logout, updateProfile } from "../../store/slices/authSlice";
import { Button, Input, Card } from "../../components/common";
import { COLORS, SPACING, RADIUS, FONTS } from "../../constants/colors";
import { formatBDT } from "../../utils/helpers";
import { Ionicons } from "@expo/vector-icons";

export default function ProfileScreen() {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const [editing, setEditing] = useState(false);
  const [salary, setSalary]   = useState(String(user?.monthlySalary || ""));
  const [needs, setNeeds]     = useState(String(user?.budgetRatio?.needs   || 50));
  const [wants, setWants]     = useState(String(user?.budgetRatio?.wants   || 30));
  const [savings, setSavings] = useState(String(user?.budgetRatio?.savings || 20));

  const handleSave = () => {
    const n = Number(needs), w = Number(wants), s = Number(savings);
    if (n + w + s !== 100) {
      Alert.alert("ত্রুটি", "needs + wants + savings = ১০০ হতে হবে।"); return;
    }
    dispatch(updateProfile({
      monthlySalary: Number(salary),
      budgetRatio: { needs: n, wants: w, savings: s },
    }));
    setEditing(false);
  };

  const handleLogout = () => {
    Alert.alert("লগআউট", "আপনি কি নিশ্চিত?", [
      { text: "বাতিল" },
      { text: "লগআউট", style: "destructive", onPress: () => dispatch(logout()) },
    ]);
  };

  const professionLabel = {
    job_holder: "চাকরিজীবী", student: "শিক্ষার্থী",
    business: "ব্যবসায়ী", freelancer: "ফ্রিল্যান্সার", other: "অন্যান্য",
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>

      {/* Avatar */}
      <View style={styles.avatarSection}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user?.name?.[0]?.toUpperCase()}</Text>
        </View>
        <Text style={styles.userName}>{user?.name}</Text>
        <Text style={styles.userSub}>{professionLabel[user?.profession] || user?.profession}</Text>
        {user?.jobTitle    && <Text style={styles.userSub}>{user.jobTitle}</Text>}
        {user?.studentClass && <Text style={styles.userSub}>{user.studentClass}</Text>}
      </View>

      {/* Contact info */}
      <Card style={styles.card}>
        <Text style={styles.cardTitle}>যোগাযোগ তথ্য</Text>
        {[
          { icon: "call-outline",  val: user?.phone },
          { icon: "mail-outline",  val: user?.email || "—" },
        ].map((row) => (
          <View key={row.icon} style={styles.infoRow}>
            <Ionicons name={row.icon} size={16} color={COLORS.gray400} />
            <Text style={styles.infoVal}>{row.val}</Text>
          </View>
        ))}
      </Card>

      {/* Salary & budget ratio */}
      <Card style={styles.card}>
        <View style={styles.cardHeaderRow}>
          <Text style={styles.cardTitle}>বাজেট সেটিং</Text>
          <TouchableOpacity onPress={() => setEditing((e) => !e)}>
            <Text style={styles.editLink}>{editing ? "বাতিল" : "সম্পাদনা"}</Text>
          </TouchableOpacity>
        </View>

        {editing ? (
          <>
            <Input label="মাসিক আয় (৳)" value={salary} onChangeText={setSalary} keyboardType="numeric" />
            <Text style={styles.ratioNote}>Ratio মোট ১০০ হতে হবে</Text>
            <View style={styles.ratioInputRow}>
              <View style={{ flex: 1 }}>
                <Input label="প্রয়োজন %" value={needs} onChangeText={setNeeds} keyboardType="numeric" />
              </View>
              <View style={{ flex: 1, marginHorizontal: 8 }}>
                <Input label="চাহিদা %" value={wants} onChangeText={setWants} keyboardType="numeric" />
              </View>
              <View style={{ flex: 1 }}>
                <Input label="সঞ্চয় %" value={savings} onChangeText={setSavings} keyboardType="numeric" />
              </View>
            </View>
            <Button title="সংরক্ষণ করুন" onPress={handleSave} />
          </>
        ) : (
          <>
            <View style={styles.infoRow}>
              <Text style={styles.infoKey}>মাসিক আয়</Text>
              <Text style={styles.infoVal}>{formatBDT(user?.monthlySalary || 0)}</Text>
            </View>
            <View style={styles.ratioDisplay}>
              {[
                { label: "প্রয়োজন",  val: user?.budgetRatio?.needs,   color: COLORS.expense },
                { label: "চাহিদা",   val: user?.budgetRatio?.wants,   color: COLORS.warning },
                { label: "সঞ্চয়",   val: user?.budgetRatio?.savings, color: COLORS.income },
              ].map((r) => (
                <View key={r.label} style={styles.ratioPill}>
                  <View style={[styles.ratioDot, { backgroundColor: r.color }]} />
                  <Text style={styles.ratioLabel}>{r.label}</Text>
                  <Text style={[styles.ratioVal, { color: r.color }]}>{r.val}%</Text>
                </View>
              ))}
            </View>
          </>
        )}
      </Card>

      <Button title="লগআউট করুন" variant="danger" onPress={handleLogout} style={styles.logoutBtn} />

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content:   { padding: SPACING.md, paddingBottom: SPACING.xxl },

  avatarSection: { alignItems: "center", paddingVertical: SPACING.xl },
  avatar:   { width: 72, height: 72, borderRadius: 36, backgroundColor: COLORS.primary, alignItems: "center", justifyContent: "center", marginBottom: SPACING.sm },
  avatarText:{ fontSize: 32, color: COLORS.white, ...FONTS.bold },
  userName: { fontSize: 20, ...FONTS.bold, color: COLORS.textPrimary },
  userSub:  { fontSize: 14, color: COLORS.textSecondary, marginTop: 2 },

  card:     { marginBottom: SPACING.md },
  cardTitle:{ fontSize: 15, ...FONTS.medium, color: COLORS.textPrimary, marginBottom: SPACING.sm },
  cardHeaderRow:{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: SPACING.sm },
  editLink: { fontSize: 13, color: COLORS.primary },

  infoRow:  { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 4 },
  infoKey:  { flex: 1, fontSize: 13, color: COLORS.textSecondary },
  infoVal:  { fontSize: 14, color: COLORS.textPrimary },

  ratioNote:{ fontSize: 12, color: COLORS.textMuted, marginBottom: SPACING.sm },
  ratioInputRow:{ flexDirection: "row" },

  ratioDisplay:{ flexDirection: "row", gap: 8, marginTop: SPACING.sm },
  ratioPill:{ flex: 1, flexDirection: "row", alignItems: "center", backgroundColor: COLORS.gray50, borderRadius: RADIUS.sm, padding: 8, gap: 6 },
  ratioDot: { width: 8, height: 8, borderRadius: 4 },
  ratioLabel:{ flex: 1, fontSize: 11, color: COLORS.textSecondary },
  ratioVal: { fontSize: 13, ...FONTS.bold },

  logoutBtn:{ marginTop: SPACING.sm },
});
