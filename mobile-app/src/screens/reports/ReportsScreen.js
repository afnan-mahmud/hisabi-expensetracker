import React, { useState, useEffect, useCallback } from "react";
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, ActivityIndicator, Dimensions,
} from "react-native";
import { PieChart, LineChart } from "react-native-chart-kit";
import { reportAPI } from "../../services/api";
import { Card, SectionTitle } from "../../components/common";
import { COLORS, SPACING, RADIUS, FONTS } from "../../constants/colors";
import { formatBDT, getDateRange, formatDate } from "../../utils/helpers";
import { format, subMonths, addMonths } from "date-fns";
import { Ionicons } from "@expo/vector-icons";

const SCREEN_W = Dimensions.get("window").width;
const CHART_W  = SCREEN_W - SPACING.md * 2 - SPACING.md * 2; // card padding

const CHART_COLORS = [
  "#1D9E75","#D85A30","#534AB7","#BA7517","#185FA5",
  "#3B6D11","#993556","#0F6E56","#993C1D","#3C3489",
];

const PERIODS = [
  { key: "daily",   label: "আজকের" },
  { key: "weekly",  label: "সাপ্তাহিক" },
  { key: "monthly", label: "মাসিক" },
];

export default function ReportsScreen() {
  const [period, setPeriod]           = useState("monthly");
  const [refDate, setRefDate]         = useState(new Date());
  const [breakdown, setBreakdown]     = useState([]);
  const [trend, setTrend]             = useState([]);
  const [salaryRatio, setSalaryRatio] = useState(null);
  const [loading, setLoading]         = useState(false);
  const [error, setError]             = useState(null);

  const { startDate, endDate } = getDateRange(period, refDate);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [bdRes, trRes, srRes] = await Promise.all([
        reportAPI.breakdown({ startDate, endDate, type: "expense" }),
        reportAPI.trend({ startDate, endDate, groupBy: "day" }),
        reportAPI.salaryRatio({ month: refDate.getMonth() + 1, year: refDate.getFullYear() }),
      ]);
      setBreakdown(bdRes.data.breakdown || []);
      setTrend(trRes.data.trend || []);
      setSalaryRatio(srRes.data);
    } catch (e) {
      setError(e.response?.data?.message || "রিপোর্ট লোড করতে সমস্যা হয়েছে। পরে আবার চেষ্টা করুন।");
    }
    setLoading(false);
  }, [startDate, endDate, refDate]);

  useEffect(() => { loadAll(); }, [loadAll]);

  const pieData = breakdown.slice(0, 7).map((item, i) => ({
    name:  item.categoryNameBn || item.categoryNameEn,
    amount: item.total,
    color: CHART_COLORS[i % CHART_COLORS.length],
    legendFontColor: COLORS.textSecondary,
    legendFontSize: 12,
  }));

  const lineLabels = trend.slice(-7).map((t) => {
    const parts = t.period.split("-");
    return parts.length === 3 ? parts[2] : t.period;
  });
  const lineExpense = trend.slice(-7).map((t) => t.expense || 0);
  const lineIncome  = trend.slice(-7).map((t) => t.income  || 0);

  const navigate = (dir) => {
    setRefDate((d) => dir === "prev" ? subMonths(d, 1) : addMonths(d, 1));
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>

      {/* Period selector */}
      <View style={styles.periodRow}>
        {PERIODS.map((p) => (
          <TouchableOpacity
            key={p.key}
            style={[styles.periodBtn, period === p.key && styles.periodBtnActive]}
            onPress={() => setPeriod(p.key)}
          >
            <Text style={[styles.periodText, period === p.key && styles.periodTextActive]}>{p.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Month nav (monthly only) */}
      {period === "monthly" && (
        <View style={styles.monthNav}>
          <TouchableOpacity onPress={() => navigate("prev")}>
            <Ionicons name="chevron-back" size={20} color={COLORS.primary} />
          </TouchableOpacity>
          <Text style={styles.monthLabel}>{format(refDate, "MMMM yyyy")}</Text>
          <TouchableOpacity onPress={() => navigate("next")}>
            <Ionicons name="chevron-forward" size={20} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
      )}

      {loading
        ? <ActivityIndicator color={COLORS.primary} style={{ marginTop: SPACING.xl }} />
        : error
        ? <Text style={styles.errorTxt}>{error}</Text>
        : <>
          {/* Salary ratio */}
          {salaryRatio && (
            <Card style={styles.card}>
              <SectionTitle title="বেতন অনুপাত বিশ্লেষণ" />
              <View style={styles.ratioRow}>
                {[
                  { label: "মোট আয়",  val: salaryRatio.totalIncome,  color: COLORS.income },
                  { label: "মোট খরচ", val: salaryRatio.totalExpense, color: COLORS.expense },
                  { label: "সঞ্চয়",   val: salaryRatio.actualSavings, color: COLORS.primary },
                ].map((r) => (
                  <View key={r.label} style={styles.ratioItem}>
                    <Text style={styles.ratioLabel}>{r.label}</Text>
                    <Text style={[styles.ratioAmount, { color: r.color }]}>{formatBDT(r.val)}</Text>
                  </View>
                ))}
              </View>
              {/* Target vs actual bars */}
              {[
                { label: "প্রয়োজনীয় খরচ",  actual: salaryRatio.totalExpense, target: salaryRatio.target?.needs,   color: COLORS.expense },
                { label: "সঞ্চয়",           actual: salaryRatio.actualSavings, target: salaryRatio.target?.savings, color: COLORS.income },
              ].map((bar) => {
                const pct = salaryRatio.totalIncome > 0
                  ? Math.min(Math.round((bar.actual / salaryRatio.totalIncome) * 100), 100) : 0;
                const tgtPct = salaryRatio.totalIncome > 0
                  ? Math.min(Math.round((bar.target / salaryRatio.totalIncome) * 100), 100) : 0;
                return (
                  <View key={bar.label} style={styles.barBlock}>
                    <View style={styles.barHeader}>
                      <Text style={styles.barLabel}>{bar.label}</Text>
                      <Text style={styles.barPct}>{pct}% / লক্ষ্য {tgtPct}%</Text>
                    </View>
                    <View style={styles.barTrack}>
                      <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: bar.color }]} />
                      <View style={[styles.barTarget, { left: `${tgtPct}%` }]} />
                    </View>
                  </View>
                );
              })}
            </Card>
          )}

          {/* Trend line chart */}
          {trend.length > 1 && (
            <Card style={styles.card}>
              <SectionTitle title="আয় বনাম খরচ" />
              <LineChart
                data={{
                  labels: lineLabels,
                  datasets: [
                    { data: lineExpense, color: () => COLORS.expense, strokeWidth: 2 },
                    { data: lineIncome,  color: () => COLORS.income,  strokeWidth: 2 },
                  ],
                  legend: ["খরচ", "আয়"],
                }}
                width={CHART_W}
                height={200}
                chartConfig={{
                  backgroundColor: COLORS.white,
                  backgroundGradientFrom: COLORS.white,
                  backgroundGradientTo: COLORS.white,
                  decimalPlaces: 0,
                  color: (opacity = 1) => `rgba(0,0,0,${opacity * 0.3})`,
                  labelColor: () => COLORS.textSecondary,
                  propsForDots: { r: "3" },
                }}
                bezier
                style={{ borderRadius: RADIUS.sm }}
              />
            </Card>
          )}

          {/* Category breakdown */}
          {breakdown.length > 0 && (
            <Card style={styles.card}>
              <SectionTitle title="কোথায় কত খরচ" />
              <PieChart
                data={pieData}
                width={CHART_W}
                height={180}
                chartConfig={{ color: () => COLORS.primary }}
                accessor="amount"
                backgroundColor="transparent"
                paddingLeft="0"
                absolute
              />
              {breakdown.map((item, i) => (
                <View key={item._id} style={styles.breakRow}>
                  <View style={[styles.breakDot, { backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }]} />
                  <Text style={styles.breakCat} numberOfLines={1}>{item.categoryNameBn || item.categoryNameEn}</Text>
                  <Text style={styles.breakPct}>{item.percentage}%</Text>
                  <Text style={styles.breakAmt}>{formatBDT(item.total)}</Text>
                </View>
              ))}
            </Card>
          )}

          {breakdown.length === 0 && trend.length === 0 && (
            <Text style={styles.empty}>এই সময়ের জন্য কোনো তথ্য নেই।</Text>
          )}
        </>
      }
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content:   { padding: SPACING.md, paddingBottom: SPACING.xxl },

  periodRow: { flexDirection: "row", backgroundColor: COLORS.white, borderRadius: RADIUS.md, padding: 4, marginBottom: SPACING.sm, borderWidth: 0.5, borderColor: COLORS.border },
  periodBtn: { flex: 1, paddingVertical: 8, alignItems: "center", borderRadius: RADIUS.sm - 2 },
  periodBtnActive: { backgroundColor: COLORS.primary },
  periodText:      { fontSize: 13, color: COLORS.textSecondary },
  periodTextActive:{ color: COLORS.white, ...FONTS.medium },

  monthNav:   { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: SPACING.lg, marginBottom: SPACING.sm },
  monthLabel: { fontSize: 15, ...FONTS.medium, color: COLORS.textPrimary },

  card: { marginBottom: SPACING.md },

  ratioRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: SPACING.md },
  ratioItem:{ alignItems: "center" },
  ratioLabel:{ fontSize: 12, color: COLORS.textSecondary },
  ratioAmount:{ fontSize: 15, ...FONTS.bold, marginTop: 2 },

  barBlock:  { marginBottom: SPACING.sm },
  barHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  barLabel:  { fontSize: 13, color: COLORS.textSecondary },
  barPct:    { fontSize: 12, color: COLORS.textMuted },
  barTrack:  { height: 8, backgroundColor: COLORS.gray100, borderRadius: 4, overflow: "visible", position: "relative" },
  barFill:   { height: 8, borderRadius: 4 },
  barTarget: { position: "absolute", top: -3, width: 2, height: 14, backgroundColor: COLORS.black, borderRadius: 1 },

  breakRow: { flexDirection: "row", alignItems: "center", paddingVertical: 6, borderBottomWidth: 0.5, borderBottomColor: COLORS.border },
  breakDot: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
  breakCat: { flex: 1, fontSize: 13, color: COLORS.textPrimary },
  breakPct: { fontSize: 12, color: COLORS.textMuted, marginRight: 8 },
  breakAmt: { fontSize: 13, ...FONTS.medium, color: COLORS.textPrimary },

  empty:    { textAlign: "center", color: COLORS.textMuted, marginTop: SPACING.xl, fontSize: 14 },
  errorTxt: { textAlign: "center", color: COLORS.expense, marginTop: SPACING.xl, fontSize: 14, paddingHorizontal: SPACING.lg },
});
