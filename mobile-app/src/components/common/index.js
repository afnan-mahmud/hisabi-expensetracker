import React from "react";
import {
  TouchableOpacity, Text, ActivityIndicator,
  TextInput, View, StyleSheet,
} from "react-native";
import { COLORS, SPACING, RADIUS, FONTS } from "../../constants/colors";

// ─── Button ───────────────────────────────────────────────────────────────────
export const Button = ({
  title, onPress, loading, disabled,
  variant = "primary", size = "md", style,
}) => {
  const isOutline  = variant === "outline";
  const isDanger   = variant === "danger";
  const isSmall    = size === "sm";

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.btn,
        isOutline  && styles.btnOutline,
        isDanger   && styles.btnDanger,
        isSmall    && styles.btnSmall,
        (disabled || loading) && styles.btnDisabled,
        style,
      ]}
      activeOpacity={0.8}
    >
      {loading
        ? <ActivityIndicator color={isOutline ? COLORS.primary : COLORS.white} />
        : <Text style={[styles.btnText, isOutline && styles.btnTextOutline, isSmall && styles.btnTextSm]}>
            {title}
          </Text>
      }
    </TouchableOpacity>
  );
};

// ─── Input ────────────────────────────────────────────────────────────────────
export const Input = ({
  label, value, onChangeText, placeholder,
  secureTextEntry, keyboardType, error,
  multiline, numberOfLines, rightIcon, style,
}) => (
  <View style={styles.inputWrapper}>
    {label && <Text style={styles.inputLabel}>{label}</Text>}
    <View style={[styles.inputContainer, error && styles.inputError, style]}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={COLORS.gray400}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType || "default"}
        multiline={multiline}
        numberOfLines={numberOfLines}
        style={[styles.input, multiline && styles.inputMultiline]}
        autoCapitalize="none"
      />
      {rightIcon && <View style={styles.inputRight}>{rightIcon}</View>}
    </View>
    {error && <Text style={styles.inputErrorText}>{error}</Text>}
  </View>
);

// ─── Card ─────────────────────────────────────────────────────────────────────
export const Card = ({ children, style }) => (
  <View style={[styles.card, style]}>{children}</View>
);

// ─── SectionTitle ─────────────────────────────────────────────────────────────
export const SectionTitle = ({ title, action, onAction }) => (
  <View style={styles.sectionRow}>
    <Text style={styles.sectionTitle}>{title}</Text>
    {action && (
      <TouchableOpacity onPress={onAction}>
        <Text style={styles.sectionAction}>{action}</Text>
      </TouchableOpacity>
    )}
  </View>
);

// ─── AmountBadge ─────────────────────────────────────────────────────────────
export const AmountBadge = ({ type }) => (
  <View style={[styles.typeBadge, type === "income" ? styles.incomeBadge : styles.expenseBadge]}>
    <Text style={[styles.typeBadgeText, type === "income" ? styles.incomeText : styles.expenseText]}>
      {type === "income" ? "আয়" : "খরচ"}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  btn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: SPACING.md,
    alignItems: "center",
    justifyContent: "center",
  },
  btnOutline: {
    backgroundColor: "transparent",
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  btnDanger: { backgroundColor: COLORS.expense },
  btnSmall:  { paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md },
  btnDisabled: { opacity: 0.5 },
  btnText:     { color: COLORS.white, fontSize: 16, ...FONTS.medium },
  btnTextOutline: { color: COLORS.primary },
  btnTextSm:   { fontSize: 14 },

  inputWrapper:   { marginBottom: SPACING.md },
  inputLabel:     { fontSize: 14, color: COLORS.textSecondary, marginBottom: 6, ...FONTS.medium },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.white,
    paddingHorizontal: SPACING.md,
  },
  input:          { flex: 1, fontSize: 16, color: COLORS.textPrimary, paddingVertical: 12 },
  inputMultiline: { height: 100, textAlignVertical: "top", paddingTop: 12 },
  inputError:     { borderColor: COLORS.expense },
  inputErrorText: { color: COLORS.expense, fontSize: 12, marginTop: 4 },
  inputRight:     { marginLeft: SPACING.sm },

  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 0.5,
    borderColor: COLORS.border,
  },

  sectionRow:    { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: SPACING.sm },
  sectionTitle:  { fontSize: 16, ...FONTS.medium, color: COLORS.textPrimary },
  sectionAction: { fontSize: 13, color: COLORS.primary },

  typeBadge:    { paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.full },
  incomeBadge:  { backgroundColor: "#E1F5EE" },
  expenseBadge: { backgroundColor: "#FAECE7" },
  typeBadgeText:{ fontSize: 11, ...FONTS.medium },
  incomeText:   { color: COLORS.income },
  expenseText:  { color: COLORS.expense },
});
