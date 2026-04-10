const Transaction = require("../models/Transaction");
const User = require("../models/User");

// চলতি মাসের শুরু/শেষ তারিখ ফেরত দেওয়ার helper
const getCurrentMonthRange = () => {
  const now = new Date();
  return {
    start: new Date(now.getFullYear(), now.getMonth(), 1),
    end:   new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999),
  };
};

const parseDate = (str, fallback) => {
  if (!str) return fallback;
  const d = new Date(str);
  return isNaN(d.getTime()) ? fallback : d;
};

// GET /api/reports/breakdown
// Category অনুযায়ী breakdown — pie chart এর জন্য
const getCategoryBreakdown = async (req, res) => {
  try {
    const { startDate, endDate, type = "expense" } = req.query;

    const { start: defaultStart, end: defaultEnd } = getCurrentMonthRange();
    const from = parseDate(startDate, defaultStart);
    const to   = parseDate(endDate,   defaultEnd);
    to.setHours(23, 59, 59, 999);

    const matchFilter = {
      userId: req.user._id,
      type,
      date: { $gte: from, $lte: to },
    };

    const breakdown = await Transaction.aggregate([
      { $match: matchFilter },
      {
        $lookup: {
          from: "categories",
          localField: "categoryId",
          foreignField: "_id",
          as: "category",
        },
      },
      { $unwind: "$category" },
      {
        $group: {
          _id: "$categoryId",
          categoryNameEn: { $first: "$category.nameEn" },
          categoryNameBn: { $first: "$category.nameBn" },
          groupName:      { $first: "$category.groupName" },
          icon:           { $first: "$category.icon" },
          total:          { $sum: "$amount" },
          count:          { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
    ]);

    const grandTotal = breakdown.reduce((sum, item) => sum + item.total, 0);

    const result = breakdown.map((item) => ({
      ...item,
      percentage: grandTotal > 0 ? Math.round((item.total / grandTotal) * 100) : 0,
    }));

    res.json({ breakdown: result, total: grandTotal });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// GET /api/reports/trend
// Daily/weekly trend — line chart এর জন্য
const getTrend = async (req, res) => {
  try {
    const { startDate, endDate, groupBy = "day" } = req.query;

    const { start: defaultStart, end: defaultEnd } = getCurrentMonthRange();
    const from = parseDate(startDate, defaultStart);
    const to   = parseDate(endDate,   defaultEnd);
    to.setHours(23, 59, 59, 999);

    const dateFormat = groupBy === "month" ? "%Y-%m" : groupBy === "week" ? "%Y-%U" : "%Y-%m-%d";

    const trend = await Transaction.aggregate([
      {
        $match: {
          userId: req.user._id,
          date: { $gte: from, $lte: to },
        },
      },
      {
        $group: {
          _id: {
            period: { $dateToString: { format: dateFormat, date: "$date" } },
            type:   "$type",
          },
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { "_id.period": 1 } },
    ]);

    // income/expense আলাদা করে সাজানো
    const periods = {};
    trend.forEach((item) => {
      const p = item._id.period;
      if (!periods[p]) periods[p] = { period: p, income: 0, expense: 0 };
      periods[p][item._id.type] = item.total;
    });

    res.json({ trend: Object.values(periods) });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// GET /api/reports/salary-ratio
// Salary ratio analysis — needs/wants/savings
const getSalaryRatio = async (req, res) => {
  try {
    const { month, year } = req.query;
    const m = Number(month) || new Date().getMonth() + 1;
    const y = Number(year)  || new Date().getFullYear();

    const user = await User.findById(req.user._id);
    const salary = user.monthlySalary || 0;

    const startDate = new Date(y, m - 1, 1);
    const endDate   = new Date(y, m, 0, 23, 59, 59, 999);

    const expenses = await Transaction.aggregate([
      { $match: { userId: req.user._id, type: "expense", date: { $gte: startDate, $lte: endDate } } },
      {
        $lookup: {
          from: "categories",
          localField: "categoryId",
          foreignField: "_id",
          as: "category",
        },
      },
      { $unwind: "$category" },
      {
        $group: {
          _id: "$category.groupName",
          total: { $sum: "$amount" },
        },
      },
    ]);

    const totalExpense = expenses.reduce((s, e) => s + e.total, 0);
    const totalIncome  = (await Transaction.aggregate([
      { $match: { userId: req.user._id, type: "income", date: { $gte: startDate, $lte: endDate } } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]))[0]?.total || 0;

    const actualSavings = totalIncome - totalExpense;
    const base = salary || totalIncome;

    res.json({
      month: m,
      year: y,
      salary,
      totalIncome,
      totalExpense,
      actualSavings,
      target: {
        needs:   Math.round(base * (user.budgetRatio.needs   / 100)),
        wants:   Math.round(base * (user.budgetRatio.wants   / 100)),
        savings: Math.round(base * (user.budgetRatio.savings / 100)),
      },
      ratio: {
        needs:   base > 0 ? Math.round((totalExpense / base) * 100)   : 0,
        savings: base > 0 ? Math.round((actualSavings / base) * 100)  : 0,
      },
      categoryBreakdown: expenses,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = { getCategoryBreakdown, getTrend, getSalaryRatio };
