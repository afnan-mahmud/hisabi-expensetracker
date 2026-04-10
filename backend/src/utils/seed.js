require("dotenv").config();
const mongoose = require("mongoose");
const Category = require("../models/Category");

const PRESETS = [
  // খাবার ও বাজার
  { nameEn: "Bazar / grocery",  nameBn: "বাজার",      type: "expense", groupName: "খাবার ও বাজার",   isRecurring: true },
  { nameEn: "Rice & dal",       nameBn: "চাল-ডাল",    type: "expense", groupName: "খাবার ও বাজার",   isRecurring: true },
  { nameEn: "Fish & meat",      nameBn: "মাছ-মাংস",   type: "expense", groupName: "খাবার ও বাজার" },
  { nameEn: "Tiffin / lunch",   nameBn: "টিফিন",      type: "expense", groupName: "খাবার ও বাজার" },
  { nameEn: "Tea & snacks",     nameBn: "চা-নাস্তা",  type: "expense", groupName: "খাবার ও বাজার" },
  { nameEn: "Restaurant",       nameBn: "রেস্তোরাঁ",  type: "expense", groupName: "খাবার ও বাজার" },
  // যাতায়াত
  { nameEn: "CNG / auto",       nameBn: "সিএনজি",     type: "expense", groupName: "যাতায়াত" },
  { nameEn: "Rickshaw",         nameBn: "রিকশা",      type: "expense", groupName: "যাতায়াত" },
  { nameEn: "Bus / local",      nameBn: "বাস",        type: "expense", groupName: "যাতায়াত" },
  { nameEn: "Uber / Pathao",    nameBn: "উবার/পাঠাও", type: "expense", groupName: "যাতায়াত" },
  { nameEn: "Train / launch",   nameBn: "ট্রেন/লঞ্চ", type: "expense", groupName: "যাতায়াত" },
  { nameEn: "Fuel",             nameBn: "তেল",        type: "expense", groupName: "যাতায়াত",      isRecurring: true },
  // বাড়ি ও ইউটিলিটি
  { nameEn: "House rent",       nameBn: "বাসা ভাড়া",  type: "expense", groupName: "বাড়ি ও ইউটিলিটি", isRecurring: true },
  { nameEn: "Electricity",      nameBn: "বিদ্যুৎ বিল", type: "expense", groupName: "বাড়ি ও ইউটিলিটি", isRecurring: true },
  { nameEn: "Gas bill",         nameBn: "গ্যাস বিল",  type: "expense", groupName: "বাড়ি ও ইউটিলিটি", isRecurring: true },
  { nameEn: "Water bill",       nameBn: "পানির বিল",  type: "expense", groupName: "বাড়ি ও ইউটিলিটি", isRecurring: true },
  { nameEn: "Internet",         nameBn: "ইন্টারনেট",  type: "expense", groupName: "বাড়ি ও ইউটিলিটি", isRecurring: true },
  { nameEn: "Mobile recharge",  nameBn: "মোবাইল রিচার্জ", type: "expense", groupName: "বাড়ি ও ইউটিলিটি", isRecurring: true },
  // শিক্ষা
  { nameEn: "Tuition fee",      nameBn: "টিউশন ফি",   type: "expense", groupName: "শিক্ষা", isRecurring: true },
  { nameEn: "School / college", nameBn: "স্কুল/কলেজ", type: "expense", groupName: "শিক্ষা", isRecurring: true },
  { nameEn: "Books & stationery", nameBn: "বই-খাতা",  type: "expense", groupName: "শিক্ষা" },
  { nameEn: "Coaching",         nameBn: "কোচিং",      type: "expense", groupName: "শিক্ষা", isRecurring: true },
  // স্বাস্থ্য
  { nameEn: "Doctor visit",     nameBn: "ডাক্তার",    type: "expense", groupName: "স্বাস্থ্য" },
  { nameEn: "Medicine",         nameBn: "ওষুধ",       type: "expense", groupName: "স্বাস্থ্য" },
  { nameEn: "Hospital",         nameBn: "হাসপাতাল",  type: "expense", groupName: "স্বাস্থ্য" },
  { nameEn: "Test / lab",       nameBn: "টেস্ট/ল্যাব", type: "expense", groupName: "স্বাস্থ্য" },
  // উৎসব ও বিশেষ
  { nameEn: "Eid shopping",     nameBn: "ঈদ কেনাকাটা", type: "expense", groupName: "উৎসব ও বিশেষ", isSeasonal: true },
  { nameEn: "Iftar / Ramadan",  nameBn: "ইফতার",       type: "expense", groupName: "উৎসব ও বিশেষ", isSeasonal: true },
  { nameEn: "Puja / festival",  nameBn: "পূজা/উৎসব",  type: "expense", groupName: "উৎসব ও বিশেষ", isSeasonal: true },
  { nameEn: "Wedding gift",     nameBn: "বিয়ের উপহার", type: "expense", groupName: "উৎসব ও বিশেষ", isSeasonal: true },
  { nameEn: "Qurbani",          nameBn: "কোরবানি",     type: "expense", groupName: "উৎসব ও বিশেষ", isSeasonal: true },
  { nameEn: "Charity / zakat",  nameBn: "দান/যাকাত",  type: "expense", groupName: "উৎসব ও বিশেষ", isSeasonal: true },
  // পারিবারিক
  { nameEn: "Parents / family", nameBn: "পরিবারকে দেওয়া", type: "expense", groupName: "পারিবারিক" },
  { nameEn: "Servant salary",   nameBn: "কাজের বেতন",  type: "expense", groupName: "পারিবারিক", isRecurring: true },
  // অন্যান্য
  { nameEn: "Clothing",         nameBn: "পোশাক",      type: "expense", groupName: "অন্যান্য" },
  { nameEn: "Salon / grooming", nameBn: "সেলুন",      type: "expense", groupName: "অন্যান্য" },
  { nameEn: "Entertainment",    nameBn: "বিনোদন",     type: "expense", groupName: "অন্যান্য" },
  { nameEn: "Savings / deposit",nameBn: "সঞ্চয়",      type: "expense", groupName: "অন্যান্য" },
  { nameEn: "Miscellaneous",    nameBn: "বিবিধ",      type: "expense", groupName: "অন্যান্য" },
  // আয়
  { nameEn: "Salary",           nameBn: "বেতন",       type: "income",  groupName: "আয়", isRecurring: true },
  { nameEn: "Business profit",  nameBn: "ব্যবসার আয়", type: "income",  groupName: "আয়" },
  { nameEn: "Freelance",        nameBn: "ফ্রিল্যান্স", type: "income",  groupName: "আয়" },
  { nameEn: "Tuition income",   nameBn: "টিউশনি",     type: "income",  groupName: "আয়" },
  { nameEn: "Rental income",    nameBn: "ভাড়া থেকে আয়", type: "income", groupName: "আয়", isRecurring: true },
  { nameEn: "Gift / bonus",     nameBn: "উপহার/বোনাস", type: "income",  groupName: "আয়", isSeasonal: true },
  { nameEn: "Remittance",       nameBn: "রেমিট্যান্স", type: "income",  groupName: "আয়" },
  { nameEn: "Investment return",nameBn: "বিনিয়োগ আয়", type: "income",  groupName: "আয়" },
  { nameEn: "Other income",     nameBn: "অন্য আয়",   type: "income",  groupName: "আয়" },
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB");

  // আগেরগুলো delete করে নতুন করে insert
  await Category.deleteMany({ isSystem: true });

  const docs = PRESETS.map(p => ({ ...p, isSystem: true, userId: null }));
  await Category.insertMany(docs);

  console.log(`Seeded ${docs.length} preset categories`);
  await mongoose.disconnect();
}

seed().catch(console.error);
