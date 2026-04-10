import React, { useState, useEffect, useCallback } from "react";
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, TextInput, Alert, Modal,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { loanAPI } from "../../services/api";
import { Card, Button, Input } from "../../components/common";
import { COLORS, SPACING, RADIUS, FONTS } from "../../constants/colors";
import { formatBDT, formatDate } from "../../utils/helpers";

function LoanCard({ loan, onPay, onDelete }) {
  const remaining = loan.amount - loan.paidAmount;
  const pct = Math.round((loan.paidAmount / loan.amount) * 100);
  const isLent = loan.loanType === "lent";

  return (
    <View style={styles.loanCard}>
      <View style={styles.loanHeader}>
        <View style={[styles.loanTypeBadge, isLent ? styles.lentBadge : styles.borrowedBadge]}>
          <Text style={[styles.loanTypeTxt, isLent ? styles.lentTxt : styles.borrowedTxt]}>
            {isLent ? "পাওনা" : "দেনা"}
          </Text>
        </View>
        <Text style={styles.loanPerson}>{loan.personName}</Text>
        <TouchableOpacity onPress={() => onDelete(loan._id)} style={styles.deleteBtn}>
          <Ionicons name="trash-outline" size={16} color={COLORS.gray400} />
        </TouchableOpacity>
      </View>

      <View style={styles.loanAmounts}>
        <View>
          <Text style={styles.loanAmtLabel}>মোট</Text>
          <Text style={styles.loanAmtValue}>{formatBDT(loan.amount)}</Text>
        </View>
        <View>
          <Text style={styles.loanAmtLabel}>পরিশোধ</Text>
          <Text style={[styles.loanAmtValue, { color: COLORS.income }]}>{formatBDT(loan.paidAmount)}</Text>
        </View>
        <View>
          <Text style={styles.loanAmtLabel}>বাকি</Text>
          <Text style={[styles.loanAmtValue, { color: COLORS.expense }]}>{formatBDT(remaining)}</Text>
        </View>
      </View>

      {/* Progress bar */}
      <View style={styles.progTrack}>
        <View style={[styles.progFill, { width: `${pct}%` }]} />
      </View>
      <Text style={styles.progLabel}>{pct}% পরিশোধ হয়েছে</Text>

      {loan.note     && <Text style={styles.loanNote}>{loan.note}</Text>}
      {loan.dueDate  && <Text style={styles.loanDue}>শেষ তারিখ: {formatDate(loan.dueDate)}</Text>}

      {!loan.isSettled && (
        <Button title="পরিশোধ রেকর্ড করুন" variant="outline" size="sm"
          onPress={() => onPay(loan)} style={styles.payBtn} />
      )}
    </View>
  );
}

export default function LoansScreen() {
  const [loans, setLoans]       = useState([]);
  const [summary, setSummary]   = useState({ totalLent: 0, totalBorrowed: 0 });
  const [tab, setTab]           = useState("active");
  const [showAdd, setShowAdd]   = useState(false);
  const [showPay, setShowPay]   = useState(null);
  const [payAmt, setPayAmt]     = useState("");
  const [form, setForm]         = useState({ loanType: "lent", personName: "", amount: "", note: "", dueDate: "" });
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const res = await loanAPI.getAll({ isSettled: tab === "settled" });
      setLoans(res.data.loans);
      setSummary(res.data.summary);
    } catch (e) {
      setError(e.response?.data?.message || "ঋণের তথ্য লোড করতে সমস্যা হয়েছে।");
    }
  }, [tab]);

  useEffect(() => { load(); }, [load]);

  const handleAdd = async () => {
    if (!form.personName.trim()) { Alert.alert("ত্রুটি", "ব্যক্তির নাম দিন।"); return; }
    if (!form.amount || isNaN(form.amount) || Number(form.amount) <= 0) { Alert.alert("ত্রুটি", "সঠিক পরিমাণ দিন।"); return; }
    setLoading(true);
    try {
      await loanAPI.create({ ...form, amount: Number(form.amount) });
      setShowAdd(false);
      setForm({ loanType: "lent", personName: "", amount: "", note: "", dueDate: "" });
      load();
    } catch (e) {
      Alert.alert("ত্রুটি", e.response?.data?.message || "ঋণ যোগ করতে সমস্যা হয়েছে।");
    }
    setLoading(false);
  };

  const handlePay = async () => {
    if (!payAmt || isNaN(payAmt) || Number(payAmt) <= 0) {
      Alert.alert("ত্রুটি", "সঠিক পরিমাণ দিন।"); return;
    }
    try {
      await loanAPI.recordPayment(showPay._id, { payAmount: Number(payAmt) });
      setShowPay(null); setPayAmt(""); load();
    } catch (e) {
      Alert.alert("ত্রুটি", e.response?.data?.message || "পরিশোধ রেকর্ড করতে সমস্যা হয়েছে।");
    }
  };

  const handleDelete = (id) => {
    Alert.alert("মুছে ফেলবেন?", "এই ঋণের রেকর্ড মুছে যাবে।", [
      { text: "বাতিল" },
      {
        text: "মুছুন",
        style: "destructive",
        onPress: async () => {
          try {
            await loanAPI.remove(id);
            load();
          } catch (e) {
            Alert.alert("ত্রুটি", e.response?.data?.message || "মুছতে সমস্যা হয়েছে।");
          }
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      {/* Summary */}
      <View style={styles.summaryRow}>
        <View style={[styles.summaryCard, { borderTopColor: COLORS.income }]}>
          <Text style={styles.sumLabel}>পাওনা (আমি দিয়েছি)</Text>
          <Text style={[styles.sumAmt, { color: COLORS.income }]}>{formatBDT(summary.totalLent)}</Text>
        </View>
        <View style={[styles.summaryCard, { borderTopColor: COLORS.expense }]}>
          <Text style={styles.sumLabel}>দেনা (আমি নিয়েছি)</Text>
          <Text style={[styles.sumAmt, { color: COLORS.expense }]}>{formatBDT(summary.totalBorrowed)}</Text>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabRow}>
        {[{ k: "active", l: "চলমান" }, { k: "settled", l: "পরিশোধিত" }].map((t) => (
          <TouchableOpacity key={t.k} style={[styles.tab, tab === t.k && styles.tabActive]} onPress={() => setTab(t.k)}>
            <Text style={[styles.tabText, tab === t.k && styles.tabTextActive]}>{t.l}</Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity style={styles.addBtn} onPress={() => setShowAdd(true)}>
          <Ionicons name="add" size={20} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.list}>
        {error ? (
          <Text style={styles.errorTxt}>{error}</Text>
        ) : loans.length === 0 ? (
          <Text style={styles.empty}>কোনো রেকর্ড নেই।</Text>
        ) : (
          loans.map((l) => (
            <LoanCard key={l._id} loan={l} onPay={setShowPay} onDelete={handleDelete} />
          ))
        )}
      </ScrollView>

      {/* Add Modal */}
      <Modal visible={showAdd} animationType="slide" presentationStyle="formSheet">
        <ScrollView style={styles.modal} contentContainerStyle={styles.modalContent}>
          <Text style={styles.modalTitle}>নতুন ঋণ যোগ করুন</Text>
          <View style={styles.typeRow}>
            {[{ v: "lent", l: "পাওনা (আমি দিয়েছি)" }, { v: "borrowed", l: "দেনা (আমি নিয়েছি)" }].map((t) => (
              <TouchableOpacity
                key={t.v}
                style={[styles.typeBtn, form.loanType === t.v && styles.typeBtnActive]}
                onPress={() => setForm((p) => ({ ...p, loanType: t.v }))}
              >
                <Text style={[styles.typeBtnTxt, form.loanType === t.v && styles.typeBtnTxtActive]}>{t.l}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Input label="ব্যক্তির নাম" value={form.personName} onChangeText={(v) => setForm((p) => ({ ...p, personName: v }))} placeholder="যার সাথে লেনদেন" />
          <Input label="পরিমাণ (৳)" value={form.amount} onChangeText={(v) => setForm((p) => ({ ...p, amount: v }))} keyboardType="numeric" placeholder="০" />
          <Input label="নোট" value={form.note} onChangeText={(v) => setForm((p) => ({ ...p, note: v }))} placeholder="ঐচ্ছিক" />
          <Input label="শেষ তারিখ (YYYY-MM-DD)" value={form.dueDate} onChangeText={(v) => setForm((p) => ({ ...p, dueDate: v }))} placeholder="ঐচ্ছিক" />
          <Button title="যোগ করুন" onPress={handleAdd} loading={loading} />
          <Button title="বাতিল" variant="outline" onPress={() => setShowAdd(false)} style={{ marginTop: 8 }} />
        </ScrollView>
      </Modal>

      {/* Pay Modal */}
      <Modal visible={!!showPay} animationType="slide" presentationStyle="formSheet" transparent>
        <View style={styles.payModal}>
          <Text style={styles.modalTitle}>পরিশোধের পরিমাণ</Text>
          <Text style={styles.payRemaining}>বাকি: {formatBDT(showPay ? showPay.amount - showPay.paidAmount : 0)}</Text>
          <Input label="পরিমাণ (৳)" value={payAmt} onChangeText={setPayAmt} keyboardType="numeric" placeholder="০" />
          <Button title="রেকর্ড করুন" onPress={handlePay} />
          <Button title="বাতিল" variant="outline" onPress={() => { setShowPay(null); setPayAmt(""); }} style={{ marginTop: 8 }} />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  summaryRow:{ flexDirection: "row", padding: SPACING.md, gap: SPACING.sm },
  summaryCard:{ flex: 1, backgroundColor: COLORS.white, borderRadius: RADIUS.md, padding: SPACING.md, borderTopWidth: 3, borderWidth: 0.5, borderColor: COLORS.border },
  sumLabel:  { fontSize: 12, color: COLORS.textSecondary },
  sumAmt:    { fontSize: 18, ...FONTS.bold, marginTop: 4 },

  tabRow:    { flexDirection: "row", paddingHorizontal: SPACING.md, gap: 8, marginBottom: SPACING.sm, alignItems: "center" },
  tab:       { flex: 1, paddingVertical: 8, alignItems: "center", borderRadius: RADIUS.sm, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.white },
  tabActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  tabText:   { fontSize: 13, color: COLORS.textSecondary },
  tabTextActive: { color: COLORS.white, ...FONTS.medium },
  addBtn:    { backgroundColor: COLORS.primary, borderRadius: RADIUS.full, width: 38, height: 38, alignItems: "center", justifyContent: "center" },

  list:      { padding: SPACING.md, paddingBottom: SPACING.xxl },
  loanCard:  { backgroundColor: COLORS.white, borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.sm, borderWidth: 0.5, borderColor: COLORS.border },
  loanHeader:{ flexDirection: "row", alignItems: "center", marginBottom: SPACING.sm },
  loanTypeBadge:{ paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.full, marginRight: 8 },
  lentBadge: { backgroundColor: "#E1F5EE" },
  borrowedBadge:{ backgroundColor: "#FAECE7" },
  loanTypeTxt:{ fontSize: 11, ...FONTS.medium },
  lentTxt:   { color: COLORS.income },
  borrowedTxt:{ color: COLORS.expense },
  loanPerson:{ flex: 1, fontSize: 15, ...FONTS.medium, color: COLORS.textPrimary },
  deleteBtn: { padding: 4 },

  loanAmounts:{ flexDirection: "row", justifyContent: "space-between", marginBottom: SPACING.sm },
  loanAmtLabel:{ fontSize: 11, color: COLORS.textMuted },
  loanAmtValue:{ fontSize: 15, ...FONTS.bold, color: COLORS.textPrimary, marginTop: 2 },

  progTrack: { height: 6, backgroundColor: COLORS.gray100, borderRadius: 3, marginBottom: 4 },
  progFill:  { height: 6, backgroundColor: COLORS.income, borderRadius: 3 },
  progLabel: { fontSize: 11, color: COLORS.textMuted, marginBottom: SPACING.sm },
  loanNote:  { fontSize: 13, color: COLORS.textSecondary, marginBottom: 4 },
  loanDue:   { fontSize: 12, color: COLORS.warning, marginBottom: SPACING.sm },
  payBtn:    { marginTop: 4 },
  empty:     { textAlign: "center", color: COLORS.textMuted, marginTop: SPACING.xl, fontSize: 14 },
  errorTxt:  { textAlign: "center", color: COLORS.expense, marginTop: SPACING.xl, fontSize: 14 },

  modal:     { flex: 1, backgroundColor: COLORS.background },
  modalContent:{ padding: SPACING.lg },
  modalTitle:{ fontSize: 18, ...FONTS.bold, color: COLORS.textPrimary, marginBottom: SPACING.lg },
  typeRow:   { flexDirection: "row", gap: 8, marginBottom: SPACING.md },
  typeBtn:   { flex: 1, padding: SPACING.sm, alignItems: "center", borderRadius: RADIUS.sm, borderWidth: 1, borderColor: COLORS.border },
  typeBtnActive:{ backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  typeBtnTxt:{ fontSize: 13, color: COLORS.textSecondary, textAlign: "center" },
  typeBtnTxtActive: { color: COLORS.white, ...FONTS.medium },

  payModal:  { margin: SPACING.lg, marginTop: "auto", backgroundColor: COLORS.white, borderRadius: RADIUS.lg, padding: SPACING.lg },
  payRemaining:{ fontSize: 14, color: COLORS.textSecondary, marginBottom: SPACING.md },
});
