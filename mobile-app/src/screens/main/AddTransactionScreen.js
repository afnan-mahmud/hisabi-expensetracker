import React, { useState, useEffect } from "react";
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform, Alert,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import DateTimePickerModal from "react-native-modal-datetime-picker";
import { Ionicons } from "@expo/vector-icons";
import { addTransaction, clearBudgetAlert } from "../../store/slices/transactionSlice";
import { fetchCategories } from "../../store/slices/categorySlice";
import { Button, Input, Card } from "../../components/common";
import { COLORS, SPACING, RADIUS, FONTS } from "../../constants/colors";
import { SOURCES } from "../../constants";
import { formatDate, formatBDT } from "../../utils/helpers";

export default function AddTransactionScreen({ navigation, route }) {
  const dispatch = useDispatch();
  const { list: categories, grouped } = useSelector((s) => s.categories);
  const { loading, budgetAlert }      = useSelector((s) => s.transactions);

  const defaultType = route.params?.defaultType || "expense";

  const [type, setType]           = useState(defaultType);
  const [amount, setAmount]       = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [source, setSource]       = useState("cash");
  const [note, setNote]           = useState("");
  const [date, setDate]           = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [errors, setErrors]       = useState({});

  useEffect(() => { dispatch(fetchCategories()); }, [dispatch]);

  // Budget alert দেখানো
  useEffect(() => {
    if (budgetAlert) {
      const msg = budgetAlert.type === "exceeded"
        ? `⚠️ বাজেট অতিক্রম! এই category তে ${formatBDT(budgetAlert.spent)} খরচ হয়েছে (লিমিট: ${formatBDT(budgetAlert.limit)})`
        : `⚡ সতর্কতা: বাজেটের ${budgetAlert.percentage}% খরচ হয়ে গেছে।`;
      Alert.alert("বাজেট সতর্কতা", msg, [{ text: "ঠিক আছে" }]);
      dispatch(clearBudgetAlert());
    }
  }, [budgetAlert]);

  const filteredCategories = categories.filter((c) => c.type === type);

  const validate = () => {
    const e = {};
    if (!amount || isNaN(amount) || Number(amount) <= 0) e.amount = "সঠিক পরিমাণ দিন";
    if (!categoryId) e.category = "category বাছুন";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
    const result = await dispatch(addTransaction({
      type, amount: Number(amount), categoryId, source, note, date,
    }));
    if (!result.error) navigation.goBack();
  };

  const selectedCat = categories.find((c) => c._id === categoryId);

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

        {/* Type toggle */}
        <View style={styles.typeRow}>
          {["expense", "income"].map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.typeBtn, type === t && (t === "income" ? styles.typeBtnIncome : styles.typeBtnExpense)]}
              onPress={() => { setType(t); setCategoryId(""); }}
            >
              <Text style={[styles.typeBtnText, type === t && styles.typeBtnTextActive]}>
                {t === "income" ? "আয়" : "খরচ"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Amount */}
        <View style={styles.amountWrapper}>
          <Text style={styles.amountPrefix}>৳</Text>
          <Input
            value={amount}
            onChangeText={(v) => { setAmount(v); setErrors((p) => ({ ...p, amount: "" })); }}
            placeholder="০"
            keyboardType="numeric"
            style={styles.amountInput}
            error={errors.amount}
          />
        </View>

        {/* Source */}
        <Text style={styles.sectionLabel}>টাকা কোথা থেকে / কোথায়</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.sourceScroll}>
          {SOURCES.map((s) => (
            <TouchableOpacity
              key={s.value}
              style={[styles.sourceChip, source === s.value && { backgroundColor: s.color + "20", borderColor: s.color }]}
              onPress={() => setSource(s.value)}
            >
              <View style={[styles.sourceDot, { backgroundColor: s.color }]} />
              <Text style={[styles.sourceLabel, source === s.value && { color: s.color, ...FONTS.medium }]}>
                {s.labelBn}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Category */}
        <Text style={[styles.sectionLabel, { marginTop: SPACING.md }]}>
          Category বাছুন {errors.category && <Text style={styles.err}> — {errors.category}</Text>}
        </Text>

        {Object.entries(grouped).map(([group, cats]) => {
          const filtered = cats.filter((c) => c.type === type);
          if (!filtered.length) return null;
          return (
            <View key={group} style={styles.catGroup}>
              <Text style={styles.catGroupLabel}>{group}</Text>
              <View style={styles.catChipRow}>
                {filtered.map((cat) => (
                  <TouchableOpacity
                    key={cat._id}
                    style={[styles.catChip, categoryId === cat._id && styles.catChipActive]}
                    onPress={() => { setCategoryId(cat._id); setErrors((p) => ({ ...p, category: "" })); }}
                  >
                    <Text style={[styles.catChipText, categoryId === cat._id && styles.catChipTextActive]}>
                      {cat.nameBn || cat.nameEn}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          );
        })}

        {/* Date */}
        <TouchableOpacity style={styles.dateRow} onPress={() => setShowDatePicker(true)}>
          <Ionicons name="calendar-outline" size={18} color={COLORS.primary} />
          <Text style={styles.dateText}>{formatDate(date, "dd MMMM yyyy, hh:mm a")}</Text>
          <Ionicons name="chevron-forward" size={16} color={COLORS.gray400} />
        </TouchableOpacity>
        <DateTimePickerModal
          isVisible={showDatePicker}
          mode="datetime"
          date={date}
          onConfirm={(d) => { setDate(d); setShowDatePicker(false); }}
          onCancel={() => setShowDatePicker(false)}
        />

        {/* Note */}
        <Input
          label="নোট (ঐচ্ছিক)"
          value={note}
          onChangeText={setNote}
          placeholder="যেমন: মাসের বাজার, রিকশা ভাড়া..."
          multiline
          numberOfLines={3}
        />

        <Button
          title={`${type === "income" ? "আয়" : "খরচ"} যোগ করুন`}
          onPress={handleSubmit}
          loading={loading}
          style={{ marginTop: SPACING.sm }}
        />

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content:   { padding: SPACING.md, paddingBottom: SPACING.xxl },

  typeRow:         { flexDirection: "row", backgroundColor: COLORS.white, borderRadius: RADIUS.md, padding: 4, marginBottom: SPACING.md, borderWidth: 0.5, borderColor: COLORS.border },
  typeBtn:         { flex: 1, paddingVertical: SPACING.sm, alignItems: "center", borderRadius: RADIUS.sm - 2 },
  typeBtnIncome:   { backgroundColor: COLORS.income },
  typeBtnExpense:  { backgroundColor: COLORS.expense },
  typeBtnText:     { fontSize: 15, color: COLORS.textSecondary },
  typeBtnTextActive:{ color: COLORS.white, ...FONTS.medium },

  amountWrapper:  { flexDirection: "row", alignItems: "center", marginBottom: SPACING.md },
  amountPrefix:   { fontSize: 32, color: COLORS.textSecondary, marginRight: 8 },
  amountInput:    { flex: 1, fontSize: 32 },

  sectionLabel:   { fontSize: 13, color: COLORS.textSecondary, marginBottom: SPACING.sm, ...FONTS.medium },
  err:            { color: COLORS.expense },

  sourceScroll:   { marginBottom: SPACING.sm },
  sourceChip:     { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 8, borderRadius: RADIUS.full, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.white, marginRight: 8 },
  sourceDot:      { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  sourceLabel:    { fontSize: 13, color: COLORS.textSecondary },

  catGroup:       { marginBottom: SPACING.sm },
  catGroupLabel:  { fontSize: 11, color: COLORS.textMuted, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.5 },
  catChipRow:     { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  catChip:        { paddingHorizontal: 12, paddingVertical: 7, borderRadius: RADIUS.full, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.white },
  catChipActive:  { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  catChipText:    { fontSize: 13, color: COLORS.textSecondary },
  catChipTextActive:{ color: COLORS.white, ...FONTS.medium },

  dateRow:   { flexDirection: "row", alignItems: "center", backgroundColor: COLORS.white, padding: SPACING.md, borderRadius: RADIUS.sm, borderWidth: 0.5, borderColor: COLORS.border, marginBottom: SPACING.md, gap: 8 },
  dateText:  { flex: 1, fontSize: 14, color: COLORS.textPrimary },
});
