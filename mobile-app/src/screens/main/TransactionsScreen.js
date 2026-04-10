import React, { useEffect, useState, useCallback } from "react";
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, ActivityIndicator, Alert,
} from "react-native";
import { useDispatch, useSelector } from "react-redux";
import { Ionicons } from "@expo/vector-icons";
import { fetchTransactions, removeTransaction } from "../../store/slices/transactionSlice";
import { COLORS, SPACING, RADIUS, FONTS } from "../../constants/colors";
import { formatBDT, formatDate, formatTime } from "../../utils/helpers";
import { SOURCES } from "../../constants";

const SOURCE_COLOR = Object.fromEntries(SOURCES.map((s) => [s.value, s.color]));

function TransactionRow({ item, onDelete }) {
  const srcColor = SOURCE_COLOR[item.source] || COLORS.gray400;
  const isIncome = item.type === "income";

  return (
    <View style={styles.row}>
      <View style={[styles.typeBar, { backgroundColor: isIncome ? COLORS.income : COLORS.expense }]} />
      <View style={styles.rowBody}>
        <View style={styles.rowTop}>
          <Text style={styles.rowCat} numberOfLines={1}>
            {item.categoryId?.nameBn || item.categoryId?.nameEn || "—"}
          </Text>
          <Text style={[styles.rowAmt, { color: isIncome ? COLORS.income : COLORS.expense }]}>
            {isIncome ? "+" : "-"}{formatBDT(item.amount)}
          </Text>
        </View>
        <View style={styles.rowBottom}>
          <Text style={styles.rowMeta}>
            {formatDate(item.date, "dd MMM yyyy")} · {formatTime(item.date)}
          </Text>
          <Text style={[styles.rowSource, { color: srcColor }]}>
            {SOURCES.find((s) => s.value === item.source)?.labelBn || item.source}
          </Text>
        </View>
        {item.note ? <Text style={styles.rowNote} numberOfLines={1}>{item.note}</Text> : null}
      </View>
      <TouchableOpacity onPress={() => onDelete(item._id)} style={styles.deleteBtn}>
        <Ionicons name="trash-outline" size={16} color={COLORS.gray400} />
      </TouchableOpacity>
    </View>
  );
}

export default function TransactionsScreen({ navigation }) {
  const dispatch = useDispatch();
  const { list, loading, pagination } = useSelector((s) => s.transactions);

  const [typeFilter, setTypeFilter] = useState("all");
  const [page, setPage] = useState(1);

  const load = useCallback((pg = 1) => {
    const params = { page: pg, limit: 20 };
    if (typeFilter !== "all") params.type = typeFilter;
    dispatch(fetchTransactions(params));
  }, [dispatch, typeFilter]);

  useEffect(() => { setPage(1); load(1); }, [typeFilter]);

  const handleDelete = (id) => {
    Alert.alert("মুছে ফেলবেন?", "এই লেনদেন মুছে যাবে।", [
      { text: "বাতিল" },
      { text: "মুছুন", style: "destructive", onPress: () => dispatch(removeTransaction(id)) },
    ]);
  };

  const loadMore = () => {
    if (pagination && page < pagination.pages) {
      const next = page + 1;
      setPage(next);
      load(next);
    }
  };

  return (
    <View style={styles.container}>
      {/* Filter row */}
      <View style={styles.filterRow}>
        {[
          { k: "all",     l: "সব" },
          { k: "expense", l: "খরচ" },
          { k: "income",  l: "আয়" },
        ].map((f) => (
          <TouchableOpacity
            key={f.k}
            style={[styles.filterBtn, typeFilter === f.k && styles.filterBtnActive]}
            onPress={() => setTypeFilter(f.k)}
          >
            <Text style={[styles.filterText, typeFilter === f.k && styles.filterTextActive]}>
              {f.l}
            </Text>
          </TouchableOpacity>
        ))}

        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate("AddTransaction")}
        >
          <Ionicons name="add" size={20} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={list}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <TransactionRow item={item} onDelete={handleDelete} />
        )}
        contentContainerStyle={styles.listContent}
        onEndReached={loadMore}
        onEndReachedThreshold={0.4}
        ListEmptyComponent={
          loading
            ? <ActivityIndicator color={COLORS.primary} style={{ marginTop: SPACING.xl }} />
            : <Text style={styles.empty}>কোনো লেনদেন নেই।</Text>
        }
        ListFooterComponent={
          loading && list.length > 0
            ? <ActivityIndicator color={COLORS.primary} style={{ margin: SPACING.md }} />
            : null
        }
        refreshing={loading && page === 1}
        onRefresh={() => load(1)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container:  { flex: 1, backgroundColor: COLORS.background },

  filterRow:  { flexDirection: "row", padding: SPACING.md, gap: 8, alignItems: "center" },
  filterBtn:  { flex: 1, paddingVertical: 8, alignItems: "center", borderRadius: RADIUS.sm, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.white },
  filterBtnActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterText: { fontSize: 13, color: COLORS.textSecondary },
  filterTextActive: { color: COLORS.white, ...FONTS.medium },
  addBtn:     { backgroundColor: COLORS.primary, borderRadius: RADIUS.full, width: 38, height: 38, alignItems: "center", justifyContent: "center" },

  listContent:{ paddingHorizontal: SPACING.md, paddingBottom: SPACING.xxl },

  row:        { flexDirection: "row", alignItems: "stretch", backgroundColor: COLORS.white, borderRadius: RADIUS.md, marginBottom: 8, overflow: "hidden", borderWidth: 0.5, borderColor: COLORS.border },
  typeBar:    { width: 4 },
  rowBody:    { flex: 1, padding: SPACING.md },
  rowTop:     { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  rowBottom:  { flexDirection: "row", justifyContent: "space-between", marginTop: 4 },
  rowCat:     { fontSize: 14, ...FONTS.medium, color: COLORS.textPrimary, flex: 1, marginRight: 8 },
  rowAmt:     { fontSize: 15, ...FONTS.bold },
  rowMeta:    { fontSize: 12, color: COLORS.textMuted },
  rowSource:  { fontSize: 12, ...FONTS.medium },
  rowNote:    { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
  deleteBtn:  { padding: SPACING.md, justifyContent: "center" },

  empty:      { textAlign: "center", color: COLORS.textMuted, marginTop: SPACING.xl, fontSize: 14 },
});
