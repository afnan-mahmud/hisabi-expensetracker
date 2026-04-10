export * from "./colors";

export const API_BASE_URL = "https://hisabi-expensetracker.xyz/api";

export const SOURCES = [
  { value: "cash",   labelEn: "Cash",   labelBn: "নগদ",    color: "#3B6D11" },
  { value: "bkash",  labelEn: "bKash",  labelBn: "বিকাশ",  color: "#E2136E" },
  { value: "nagad",  labelEn: "Nagad",  labelBn: "নগদ",    color: "#F26522" },
  { value: "rocket", labelEn: "Rocket", labelBn: "রকেট",   color: "#8B1C8C" },
  { value: "bank",   labelEn: "Bank",   labelBn: "ব্যাংক",  color: "#185FA5" },
  { value: "card",   labelEn: "Card",   labelBn: "কার্ড",   color: "#534AB7" },
  { value: "other",  labelEn: "Other",  labelBn: "অন্যান্য", color: "#888780" },
];

export const PROFESSIONS = [
  { value: "job_holder", labelEn: "Job Holder",  labelBn: "চাকরিজীবী" },
  { value: "student",    labelEn: "Student",      labelBn: "শিক্ষার্থী" },
  { value: "business",   labelEn: "Business",     labelBn: "ব্যবসায়ী" },
  { value: "freelancer", labelEn: "Freelancer",   labelBn: "ফ্রিল্যান্সার" },
  { value: "other",      labelEn: "Other",        labelBn: "অন্যান্য" },
];
