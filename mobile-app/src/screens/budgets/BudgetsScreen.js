import React, { useState, useEffect, useCallback } from "react";
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Alert, Modal,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { budgetAPI, categoryAPI } from "../../services/api";
import { Button, Input } from "../../components/common";
import { COLORS, SPACING, RADIUS, FONTS } from "../../constants/colors";
import { formatBDT } from "../../utils/helpers";

function BudgetCard({ budget, onDelete }) {
  const pct = Math.min(budget.percentage || 0, 100);
  const isOver = (budget.percentage || 0) >= 100;
  const isWarn = (budget.percentage || 0) >= 80 && !isOver;
  const barColor = isOver ? COLORS.expense : isWarn ? COLORS.warning : COLORS.income;

  return (
    <View style={styles.budgetCard}>
      <View style={styles.budgetHeader}>
        <Text style={styles.budgetCat}>
          {budget.categoryId?.nameBn || budget.categoryId?.nameEn}
        </Text>
        <TouchableOpacity onPress={() => onDelete(budget._id)} style={styles.delBtn}>
          <Ionicons name="trash-outline" size={15} color={COLORS.gray400} />
        </TouchableOpacity>
      </View>

      <View style={styles.amtRow}>
        <View>
          <Text style={styles.amtLabel}>খরচ হয়েছে</Text>
          <Text style={[styles.amtValue, { color: barColor }]}>{formatBDT(budget.spent)}</Text>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Text style={styles.amtLabel}>সীমা</Text>
          <Text style={styles.amtValue}>{formatBDT(budget.limitAmount)}</Text>
        </View>
      </View>

      <View style={styles.progTrack}>
        <View style={[styles.progFill, { width: `${pct}%`, backgroundColor: barColor }]} />
      </View>

      <Text style={[styles.progLabel, { color: barColor }]}>
        {isOver ? `⚠️ সীমা অতিক্রম! ${budget.percentage}%`
          : isWarn ? `⚡ ${pct}% ব্যবহার হয়েছে`
          : `${pct}% ব্যবহার হয়েছে`}
      </Text>
    </View>
  );
}

export default function BudgetsScreen() {
  const [budgets, setBudgets]       = useState([]);
  const [categories, setCategories] = useState([]);
  const [showAdd, setShowAdd]       = useState(false);
  const [selCategory, setSelCategory] = useState(null);
  const [limit, setLimit]           = useState("");
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState(null);

  const now = new Date();
  const month = now.getMonth() + 1;
  const year  = now.getFullYear();

  const load = useCallback(async () => {
    setError(null);
    try {
      const [bRes, cRes] = await Promise.all([
        budgetAPI.getAll({ month, year }),
        categoryAPI.getAll({ type: "expense" }),
      ]);
      setBudgets(bRes.data.budgets);
      setCategories(cRes.data.categories);
    } catch (e) {
      setError("বাজেট লোড করতে সমস্যা হয়েছে।");
    }
  }, [month, year]);

  useEffect(() => { load(); }, [load]);

  const handleAdd = async () => {
    if (!selCategory || !limit || isNaN(limit) || Number(limit) < 1) {
      Alert.alert("ত্রুটি", "ক্যাটাগরি বাছুন এবং সঠিক সীমা দিন।"); return;
    }
    setLoading(true);
    try {
      await budgetAPI.createOrUpdate({ categoryId: selCategory._id, limitAmount: Number(limit), month, year });
      setShowAdd(false);
      setSelCategory(null);
      setLimit("");
      load();
    } catch (e) {
      Alert.alert("ত্রুটি", e.response?.data?.message || "বাজেট যোগ করতে সমস্যা হয়েছে।");
    }
    setLoading(false);
  };

  const handleDelete = (id) => {
    Alert.alert("মুছে ফেলবেন?", "এই বাজেট সীমা মুছে যাবে।", [
      { text: "বাতিল" },
      {
        text: "মুছুন",
        style: "destructive",
        onPress: async () => {
          try {
            await budgetAPI.remove(id);
            load();
          } catch {
            Alert.alert("ত্রুটি", "মুছতে সমস্যা হয়েছে।");
          }
        },
      },
    ]);
  };

  // Categories not yet budgeted this month
  const budgetedIds = new Set(budgets.map((b) => String(b.categoryId?._id)));
  const unbudgeted  = categories.filter((c) => !budgetedIds.has(String(c._id)));

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.monthLabel}>
          {now.toLocaleString("bn-BD", { month: "long" })} {year}-এর বাজেট
        </Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => setShowAdd(true)}>
          <Ionicons name="add" size={20} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        {error ? (
          <Text style={styles.errorTxt}>{error}</Text>
        ) : budgets.length === 0 ? (
          <Text style={styles.empty}>এই মাসে কোনো বাজেট নির্ধারণ করা নেই।{"\n"}+ বোতাম চেপে যোগ করুন।</Text>
        ) : (
          budgets.map((b) => <BudgetCard key={b._id} budget={b} onDelete={handleDelete} />)
        )}
      </ScrollView>

      {/* Add Budget Modal */}
      <Modal visible={showAdd} animationType="slide" presentationStyle="formSheet">
        <ScrollView style={styles.modal} contentContainerStyle={styles.modalContent}>
          <Text style={styles.modalTitle}>বাজেট যোগ করুন</Text>

          <Text style={styles.fieldLabel}>ক্যাটাগরি বাছুন (খরচ)</Text>
          {unbudgeted.length === 0 ? (
            <Text style={styles.empty}>সব ক্যাটাগরিতে এই মাসে বাজেট আছে।</Text>
          ) : (
            <View style={styles.chipWrap}>
              {unbudgeted.map((cat) => (
                <TouchableOpacity
                  key={cat._id}
                  style={[styles.chip, selCategory?._id === cat._id && styles.chipActive]}
                  onPress={() => setSelCategory(cat)}
                >
                  <Text style={[styles.chipTxt, selCategory?._id === cat._id && styles.chipTxtActive]}>
                    {cat.nameBn || cat.nameEn}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <Input
            label="মাসিক সীমা (৳)"
            value={limit}
            onChangeText={setLimit}
            keyboardType="numeric"
            placeholder="যেমন: ৫০০০"
          />

          <Button title="যোগ করুন" onPress={handleAdd} loading={loading} />
          <Button title="বাতিল" variant="outline" onPress={() => { setShowAdd(false); setSelCategory(null); setLimit(""); }} style={{ marginTop: 8 }} />
        </ScrollView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container:  { flex: 1, backgroundColor: COLORS.background },
  headerRow:  { flexDirection: "row", alignItems: "center", justifyContent: "space-between", padding: SPACING.md },
  monthLabel: { fontSize: 15, ...FONTS.medium, color: COLORS.textPrimary },
  addBtn:     { backgroundColor: COLORS.primary, borderRadius: RADIUS.full, width: 38, height: 38, alignItems: "center", justifyContent: "center" },

  list:       { padding: SPACING.md, paddingBottom: SPACING.xxl },
  budgetCard: { backgroundColor: COLORS.white, borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.sm, borderWidth: 0.5, borderColor: COLORS.border },
  budgetHeader: { flexDirection: "row", alignItems: "center", marginBottom: SPACING.sm },
  budgetCat:  { flex: 1, fontSize: 15, ...FONTS.medium, color: COLORS.textPrimary },
  delBtn:     { padding: 4 },

  amtRow:     { flexDirection: "row", justifyContent: "space-between", marginBottom: SPACING.sm },
  amtLabel:   { fontSize: 11, color: COLORS.textMuted },
  amtValue:   { fontSize: 15, ...FONTS.bold, marginTop: 2 },

  progTrack:  { height: 8, backgroundColor: COLORS.gray100, borderRadius: 4, marginBottom: 6 },
  progFill:   { height: 8, borderRadius: 4 },
  progLabel:  { fontSize: 12 },

  errorTxt:   { textAlign: "center", color: COLORS.expense, marginTop: SPACING.xl },
  empty:      { textAlign: "center", color: COLORS.textMuted, marginTop: SPACING.xl, fontSize: 14, lineHeight: 22 },

  modal:      { flex: 1, backgroundColor: COLORS.background },
  modalContent: { padding: SPACING.lg },
  modalTitle: { fontSize: 18, ...FONTS.bold, color: COLORS.textPrimary, marginBottom: SPACING.lg },
  fieldLabel: { fontSize: 14, color: COLORS.textSecondary, marginBottom: 8, ...FONTS.medium },
  chipWrap:   { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: SPACING.md },
  chip:       { paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADIUS.full, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.white },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipTxt:    { fontSize: 13, color: COLORS.textSecondary },
  chipTxtActive: { color: COLORS.white, ...FONTS.medium },
});
