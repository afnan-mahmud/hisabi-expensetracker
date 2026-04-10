import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek } from "date-fns";

// টাকার format — ৳১,২৩,৪৫৬
export const formatBDT = (amount) => {
  if (amount === null || amount === undefined) return "৳০";
  return `৳${Number(amount).toLocaleString("en-BD")}`;
};

// Date format
export const formatDate = (date, pattern = "dd MMM yyyy") =>
  format(new Date(date), pattern);

export const formatTime = (date) => format(new Date(date), "hh:mm a");

// Period এর date range বের করা
export const getDateRange = (period, refDate = new Date()) => {
  switch (period) {
    case "daily":
      return {
        startDate: format(refDate, "yyyy-MM-dd"),
        endDate:   format(refDate, "yyyy-MM-dd"),
      };
    case "weekly":
      return {
        startDate: format(startOfWeek(refDate, { weekStartsOn: 0 }), "yyyy-MM-dd"),
        endDate:   format(endOfWeek(refDate,   { weekStartsOn: 0 }), "yyyy-MM-dd"),
      };
    case "monthly":
    default:
      return {
        startDate: format(startOfMonth(refDate), "yyyy-MM-dd"),
        endDate:   format(endOfMonth(refDate),   "yyyy-MM-dd"),
      };
  }
};

// Error message বাংলায়
export const getErrorMessage = (error) => {
  return error?.response?.data?.message || error?.message || "কিছু একটা সমস্যা হয়েছে।";
};

// Percentage bar এর width
export const getPercentage = (value, total) => {
  if (!total || total === 0) return 0;
  return Math.min(Math.round((value / total) * 100), 100);
};
