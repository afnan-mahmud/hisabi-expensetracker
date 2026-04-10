import React from "react";
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { useDispatch } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import { removeTransaction } from "../../store/slices/transactionSlice";
import { COLORS, SPACING, RADIUS, FONTS } from "../../constants/colors";
import { formatBDT, formatDate, formatTime } from "../../utils/helpers";
import { SOURCES } from "../../constants";

function DetailRow({ label, value, valueColor }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={[styles.detailValue, valueColor ? { color: valueColor } : null]}>{value}</Text>
    </View>
  );
}

export default function TransactionDetailScreen({ navigation, route }) {
  const dispatch  = useDispatch();
  const { transaction } = route.params;
  const isIncome  = transaction.type === "income";
  const typeColor = isIncome ? COLORS.income : COLORS.expense;
  const source    = SOURCES.find((s) => s.value === transaction.source);

  const handleDelete = () => {
    Alert.alert("মুছে ফেলবেন?", "এই লেনদেন স্থায়ীভাবে মুছে যাবে।", [
      { text: "বাতিল" },
      {
        text: "মুছুন",
        style: "destructive",
        onPress: async () => {
          await dispatch(removeTransaction(transaction._id));
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Amount hero */}
      <View style={[styles.hero, { backgroundColor: typeColor }]}>
        <Text style={styles.heroType}>{isIncome ? "আয়" : "খরচ"}</Text>
        <Text style={styles.heroAmount}>
          {isIncome ? "+" : "-"}{formatBDT(transaction.amount)}
        </Text>
        <Text style={styles.heroDate}>
          {formatDate(transaction.date, "dd MMMM yyyy")} · {formatTime(transaction.date)}
        </Text>
      </View>

      {/* Details card */}
      <View style={styles.card}>
        <DetailRow
          label="ক্যাটাগরি"
          value={transaction.categoryId?.nameBn || transaction.categoryId?.nameEn || "—"}
        />
        <View style={styles.divider} />
        <DetailRow
          label="উৎস / মাধ্যম"
          value={source?.labelBn || transaction.source || "—"}
          valueColor={source?.color}
        />
        {transaction.note ? (
          <>
            <View style={styles.divider} />
            <DetailRow label="নোট" value={transaction.note} />
          </>
        ) : null}
      </View>

      {/* Delete button */}
      <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete} activeOpacity={0.8}>
        <Ionicons name="trash-outline" size={18} color={COLORS.expense} />
        <Text style={styles.deleteTxt}>লেনদেন মুছুন</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content:   { paddingBottom: SPACING.xxl },

  hero:        { padding: SPACING.xl, alignItems: "center" },
  heroType:    { fontSize: 14, color: "rgba(255,255,255,0.8)", marginBottom: 4 },
  heroAmount:  { fontSize: 42, ...FONTS.bold, color: COLORS.white, marginBottom: 8 },
  heroDate:    { fontSize: 13, color: "rgba(255,255,255,0.75)" },

  card:       { margin: SPACING.md, backgroundColor: COLORS.white, borderRadius: RADIUS.md, borderWidth: 0.5, borderColor: COLORS.border, overflow: "hidden" },
  detailRow:  { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: SPACING.md },
  detailLabel:{ fontSize: 13, color: COLORS.textSecondary },
  detailValue:{ fontSize: 14, ...FONTS.medium, color: COLORS.textPrimary, flexShrink: 1, textAlign: "right", marginLeft: 16 },
  divider:    { height: 0.5, backgroundColor: COLORS.border, marginHorizontal: SPACING.md },

  deleteBtn:  { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, margin: SPACING.md, padding: SPACING.md, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.expense + "40", backgroundColor: COLORS.expense + "08" },
  deleteTxt:  { fontSize: 14, color: COLORS.expense, ...FONTS.medium },
});
