import React, { useEffect, useCallback } from "react";
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, RefreshControl, ActivityIndicator,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import { fetchTransactions, fetchSummary } from "../../store/slices/transactionSlice";
import { Card, SectionTitle } from "../../components/common";
import { COLORS, SPACING, RADIUS, FONTS } from "../../constants/colors";
import { formatBDT, formatDate, formatTime } from "../../utils/helpers";
import { SOURCES } from "../../constants";

const SOURCE_COLOR = Object.fromEntries(SOURCES.map((s) => [s.value, s.color]));

function SummaryCard({ label, amount, type }) {
  const color = type === "income" ? COLORS.income : type === "expense" ? COLORS.expense : COLORS.primary;
  return (
    <View style={[styles.summaryCard, { borderTopColor: color, borderTopWidth: 3 }]}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={[styles.summaryAmount, { color }]}>{formatBDT(amount)}</Text>
    </View>
  );
}

function TransactionItem({ item, onPress }) {
  const srcColor = SOURCE_COLOR[item.source] || COLORS.gray400;
  return (
    <TouchableOpacity style={styles.txItem} onPress={() => onPress(item)} activeOpacity={0.7}>
      <View style={[styles.txDot, { backgroundColor: item.type === "income" ? COLORS.income : COLORS.expense }]} />
      <View style={styles.txBody}>
        <Text style={styles.txCat}>{item.categoryId?.nameBn || item.categoryId?.nameEn}</Text>
        <Text style={styles.txMeta}>
          {formatDate(item.date, "dd MMM")} · {formatTime(item.date)}
          {"  "}
          <Text style={[styles.txSource, { color: srcColor }]}>
            {SOURCES.find((s) => s.value === item.source)?.labelBn || item.source}
          </Text>
        </Text>
        {item.note ? <Text style={styles.txNote} numberOfLines={1}>{item.note}</Text> : null}
      </View>
      <Text style={[styles.txAmount, { color: item.type === "income" ? COLORS.income : COLORS.expense }]}>
        {item.type === "income" ? "+" : "-"}{formatBDT(item.amount)}
      </Text>
    </TouchableOpacity>
  );
}

export default function HomeScreen({ navigation }) {
  const dispatch = useDispatch();
  const { user }    = useSelector((s) => s.auth);
  const { list: transactions, summary, loading } = useSelector((s) => s.transactions);

  const load = useCallback(() => {
    dispatch(fetchSummary({ period: "monthly" }));
    dispatch(fetchTransactions({ limit: 10 }));
  }, [dispatch]);

  useEffect(() => { load(); }, [load]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={load} colors={[COLORS.primary]} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>আস-সালামু আলাইকুম,</Text>
          <Text style={styles.userName}>{user?.name} 👋</Text>
        </View>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate("AddTransaction")}
        >
          <Ionicons name="add" size={26} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      {/* Balance card */}
      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>এই মাসের ব্যালেন্স</Text>
        <Text style={styles.balanceAmount}>{formatBDT(summary?.balance ?? 0)}</Text>
        <Text style={styles.savingsRate}>
          সঞ্চয় হার: {summary?.savingsRate ?? 0}%
        </Text>
        {/* Summary row */}
        <View style={styles.summaryRow}>
          <SummaryCard label="মোট আয়"   amount={summary?.income ?? 0}  type="income" />
          <SummaryCard label="মোট খরচ"  amount={summary?.expense ?? 0} type="expense" />
        </View>
      </View>

      {/* Quick actions */}
      <View style={styles.quickRow}>
        {[
          { icon: "arrow-down-circle", label: "আয় যোগ",  type: "income",  color: COLORS.income },
          { icon: "arrow-up-circle",   label: "খরচ যোগ", type: "expense", color: COLORS.expense },
          { icon: "bar-chart",         label: "রিপোর্ট",  screen: "Reports" },
          { icon: "people",            label: "ঋণ",       screen: "Loans"   },
        ].map((a) => (
          <TouchableOpacity
            key={a.label}
            style={styles.quickBtn}
            onPress={() => a.screen
              ? navigation.navigate(a.screen)
              : navigation.navigate("AddTransaction", { defaultType: a.type })
            }
          >
            <View style={[styles.quickIcon, { backgroundColor: a.color ? a.color + "18" : COLORS.primaryLight }]}>
              <Ionicons name={a.icon} size={22} color={a.color || COLORS.primary} />
            </View>
            <Text style={styles.quickLabel}>{a.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Recent transactions */}
      <Card style={styles.txCard}>
        <SectionTitle
          title="সাম্প্রতিক লেনদেন"
          action="সব দেখুন"
          onAction={() => navigation.navigate("Transactions")}
        />
        {loading && transactions.length === 0
          ? <ActivityIndicator color={COLORS.primary} style={{ marginVertical: SPACING.lg }} />
          : transactions.length === 0
          ? <Text style={styles.empty}>কোনো লেনদেন নেই। + বোতাম চাপুন।</Text>
          : transactions.slice(0, 8).map((t) => (
              <TransactionItem
                key={t._id}
                item={t}
                onPress={(item) => navigation.navigate("TransactionDetail", { transaction: item })}
              />
            ))
        }
      </Card>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content:   { padding: SPACING.md, paddingBottom: SPACING.xxl },

  header:    { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: SPACING.md },
  greeting:  { fontSize: 13, color: COLORS.textSecondary },
  userName:  { fontSize: 20, ...FONTS.bold, color: COLORS.textPrimary },
  addBtn:    { backgroundColor: COLORS.primary, borderRadius: RADIUS.full, width: 44, height: 44, alignItems: "center", justifyContent: "center" },

  balanceCard:   { backgroundColor: COLORS.primary, borderRadius: RADIUS.lg, padding: SPACING.lg, marginBottom: SPACING.md },
  balanceLabel:  { color: "rgba(255,255,255,0.8)", fontSize: 13 },
  balanceAmount: { color: COLORS.white, fontSize: 36, ...FONTS.bold, marginTop: 4 },
  savingsRate:   { color: "rgba(255,255,255,0.75)", fontSize: 13, marginTop: 4, marginBottom: SPACING.md },

  summaryRow:   { flexDirection: "row", gap: SPACING.sm },
  summaryCard:  { flex: 1, backgroundColor: "rgba(255,255,255,0.15)", borderRadius: RADIUS.sm, padding: SPACING.sm },
  summaryLabel: { color: "rgba(255,255,255,0.8)", fontSize: 12 },
  summaryAmount:{ fontSize: 16, ...FONTS.bold, marginTop: 2 },

  quickRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: SPACING.md },
  quickBtn: { alignItems: "center", flex: 1 },
  quickIcon:{ width: 48, height: 48, borderRadius: RADIUS.md, alignItems: "center", justifyContent: "center", marginBottom: 6 },
  quickLabel:{ fontSize: 12, color: COLORS.textSecondary, textAlign: "center" },

  txCard:  { marginBottom: SPACING.md },
  txItem:  { flexDirection: "row", alignItems: "flex-start", paddingVertical: SPACING.sm, borderBottomWidth: 0.5, borderBottomColor: COLORS.border },
  txDot:   { width: 8, height: 8, borderRadius: 4, marginTop: 6, marginRight: SPACING.sm },
  txBody:  { flex: 1 },
  txCat:   { fontSize: 14, ...FONTS.medium, color: COLORS.textPrimary },
  txMeta:  { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  txSource:{ fontSize: 12, ...FONTS.medium },
  txNote:  { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  txAmount:{ fontSize: 15, ...FONTS.bold, marginLeft: SPACING.sm },
  empty:   { textAlign: "center", color: COLORS.textMuted, paddingVertical: SPACING.lg, fontSize: 14 },
});
