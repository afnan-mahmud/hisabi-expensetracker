const Budget = require("../models/Budget");
const Transaction = require("../models/Transaction");

// GET /api/budgets — এই মাসের সব বাজেট (spent সহ)
const getBudgets = async (req, res) => {
  try {
    const { month, year } = req.query;
    const now = new Date();
    const m = Number(month) || now.getMonth() + 1;
    const y = Number(year)  || now.getFullYear();

    const budgets = await Budget.find({ userId: req.user._id, month: m, year: y })
      .populate("categoryId", "nameEn nameBn icon groupName");

    const startDate = new Date(y, m - 1, 1);
    const endDate   = new Date(y, m, 0, 23, 59, 59, 999);

    // প্রতিটি বাজেটের জন্য এই মাসে কত খরচ হয়েছে
    const budgetsWithSpent = await Promise.all(
      budgets.map(async (budget) => {
        const spentResult = await Transaction.aggregate([
          {
            $match: {
              userId: req.user._id,
              categoryId: budget.categoryId._id,
              type: "expense",
              date: { $gte: startDate, $lte: endDate },
            },
          },
          { $group: { _id: null, total: { $sum: "$amount" } } },
        ]);
        const spent = spentResult[0]?.total || 0;
        const percentage = Math.round((spent / budget.limitAmount) * 100);
        return { ...budget.toObject(), spent, percentage };
      })
    );

    res.json({ budgets: budgetsWithSpent });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// POST /api/budgets — নতুন বাজেট তৈরি / আপডেট (upsert)
const createOrUpdateBudget = async (req, res) => {
  try {
    const { categoryId, limitAmount, month, year } = req.body;
    const now = new Date();
    const m = Number(month) || now.getMonth() + 1;
    const y = Number(year)  || now.getFullYear();

    if (!categoryId || !limitAmount || Number(limitAmount) < 1) {
      return res.status(400).json({ message: "categoryId এবং limitAmount (কমপক্ষে ১) আবশ্যক" });
    }

    const budget = await Budget.findOneAndUpdate(
      { userId: req.user._id, categoryId, month: m, year: y },
      { userId: req.user._id, categoryId, limitAmount: Number(limitAmount), month: m, year: y, period: "monthly" },
      { new: true, upsert: true, runValidators: true }
    ).populate("categoryId", "nameEn nameBn icon groupName");

    res.status(201).json({ budget });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// DELETE /api/budgets/:id — বাজেট মুছুন
const deleteBudget = async (req, res) => {
  try {
    const budget = await Budget.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!budget) return res.status(404).json({ message: "Budget not found" });
    res.json({ message: "বাজেট মুছে গেছে" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { getBudgets, createOrUpdateBudget, deleteBudget };
