const { validationResult } = require("express-validator");
const Transaction = require("../models/Transaction");
const Budget = require("../models/Budget");

// POST /api/transactions
const createTransaction = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { type, amount, categoryId, source, note, date } = req.body;

    const transaction = await Transaction.create({
      userId: req.user._id,
      type,
      amount,
      categoryId,
      source: source || "cash",
      note,
      date: date || new Date(),
    });

    await transaction.populate("categoryId", "nameEn nameBn icon groupName");

    // Budget overspend check করা (expense হলে)
    let budgetAlert = null;
    if (type === "expense") {
      const now = new Date(transaction.date);
      const budget = await Budget.findOne({
        userId: req.user._id,
        categoryId,
        month: now.getMonth() + 1,
        year: now.getFullYear(),
      });

      if (budget) {
        const spent = await Transaction.aggregate([
          {
            $match: {
              userId: req.user._id,
              categoryId: transaction.categoryId._id,
              type: "expense",
              date: {
                $gte: new Date(now.getFullYear(), now.getMonth(), 1),
                $lte: new Date(now.getFullYear(), now.getMonth() + 1, 0),
              },
            },
          },
          { $group: { _id: null, total: { $sum: "$amount" } } },
        ]);

        const totalSpent = spent[0]?.total || 0;
        const percentage = (totalSpent / budget.limitAmount) * 100;

        if (percentage >= 100) {
          budgetAlert = { type: "exceeded", percentage: Math.round(percentage), limit: budget.limitAmount, spent: totalSpent };
        } else if (percentage >= 80) {
          budgetAlert = { type: "warning", percentage: Math.round(percentage), limit: budget.limitAmount, spent: totalSpent };
        }
      }
    }

    res.status(201).json({ transaction, budgetAlert });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// GET /api/transactions
const getTransactions = async (req, res) => {
  try {
    const { startDate, endDate, type, categoryId, source, page = 1, limit = 20 } = req.query;

    const filter = { userId: req.user._id };
    if (type) filter.type = type;
    if (categoryId) filter.categoryId = categoryId;
    if (source) filter.source = source;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.date.$lte = end;
      }
    }

    const skip = (page - 1) * limit;
    const [transactions, total] = await Promise.all([
      Transaction.find(filter)
        .populate("categoryId", "nameEn nameBn icon groupName")
        .sort({ date: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Transaction.countDocuments(filter),
    ]);

    res.json({
      transactions,
      pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// PATCH /api/transactions/:id
const updateTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findOne({ _id: req.params.id, userId: req.user._id });
    if (!transaction) return res.status(404).json({ message: "Transaction not found" });

    const allowed = ["amount", "categoryId", "source", "note", "date"];
    allowed.forEach((f) => { if (req.body[f] !== undefined) transaction[f] = req.body[f]; });

    await transaction.save();
    await transaction.populate("categoryId", "nameEn nameBn icon groupName");
    res.json({ transaction });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// DELETE /api/transactions/:id
const deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!transaction) return res.status(404).json({ message: "Transaction not found" });
    res.json({ message: "Transaction deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// GET /api/transactions/summary — dashboard summary
const getSummary = async (req, res) => {
  try {
    const { period = "monthly", date } = req.query;
    const now = date ? new Date(date) : new Date();

    let startDate, endDate;

    if (period === "daily") {
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      endDate   = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    } else if (period === "weekly") {
      const day = now.getDay();
      const diff = now.getDate() - day + (day === 0 ? -6 : 1);
      startDate = new Date(now.setDate(diff));
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 6);
      endDate.setHours(23, 59, 59, 999);
    } else {
      // monthly
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      endDate   = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    }

    const result = await Transaction.aggregate([
      { $match: { userId: req.user._id, date: { $gte: startDate, $lte: endDate } } },
      {
        $group: {
          _id: "$type",
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
    ]);

    const income  = result.find((r) => r._id === "income")?.total  || 0;
    const expense = result.find((r) => r._id === "expense")?.total || 0;

    res.json({
      period,
      startDate,
      endDate,
      income,
      expense,
      balance: income - expense,
      savingsRate: income > 0 ? Math.round(((income - expense) / income) * 100) : 0,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

module.exports = { createTransaction, getTransactions, updateTransaction, deleteTransaction, getSummary };
