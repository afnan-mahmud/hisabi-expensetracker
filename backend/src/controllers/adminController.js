const BetaSignup = require("../models/BetaSignup");
const User = require("../models/User");
const Transaction = require("../models/Transaction");

// Admin password middleware
const adminAuth = (req, res, next) => {
  const password = req.headers["x-admin-password"] || req.query.adminPassword;
  if (!password || password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
};

// POST /api/website/beta-signup
const betaSignup = async (req, res) => {
  try {
    const { email, name } = req.body;
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({ message: "সঠিক ইমেইল দিন।" });
    }

    const existing = await BetaSignup.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: "এই ইমেইল আগেই রেজিস্ট্রেশন করা হয়েছে।" });
    }

    await BetaSignup.create({ email, name });
    res.status(201).json({ message: "আপনার ইমেইল সফলভাবে নথিভুক্ত হয়েছে! আমরা শীঘ্রই যোগাযোগ করব।" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// GET /api/admin/signups — সব beta signup লিস্ট
const getSignups = [adminAuth, async (req, res) => {
  try {
    const signups = await BetaSignup.find().sort({ createdAt: -1 });
    res.json({ signups, total: signups.length });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
}];

// PATCH /api/admin/signups/:id/approve — beta signup approve
const approveSignup = [adminAuth, async (req, res) => {
  try {
    const signup = await BetaSignup.findByIdAndUpdate(
      req.params.id,
      { approved: !req.body.approved ? true : req.body.approved },
      { new: true }
    );
    if (!signup) return res.status(404).json({ message: "Not found" });
    res.json({ signup });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
}];

// DELETE /api/admin/signups/:id
const deleteSignup = [adminAuth, async (req, res) => {
  try {
    await BetaSignup.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted" });
  } catch {
    res.status(500).json({ message: "Server error" });
  }
}];

// GET /api/admin/stats — overall app statistics
const getStats = [adminAuth, async (req, res) => {
  try {
    const [totalUsers, totalTransactions, betaTotal, betaApproved] = await Promise.all([
      User.countDocuments(),
      Transaction.countDocuments(),
      BetaSignup.countDocuments(),
      BetaSignup.countDocuments({ approved: true }),
    ]);

    const transactionAgg = await Transaction.aggregate([
      {
        $group: {
          _id: "$type",
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
    ]);

    const totalIncome  = transactionAgg.find((r) => r._id === "income")?.total  || 0;
    const totalExpense = transactionAgg.find((r) => r._id === "expense")?.total || 0;

    // New users this month
    const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const newUsersThisMonth = await User.countDocuments({ createdAt: { $gte: monthStart } });

    res.json({
      totalUsers,
      newUsersThisMonth,
      totalTransactions,
      totalIncome,
      totalExpense,
      betaTotal,
      betaApproved,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
}];

// GET /api/admin/users — per-user stats
const getUsers = [adminAuth, async (req, res) => {
  try {
    const { page = 1, limit = 20, search = "" } = req.query;

    const filter = search
      ? { $or: [{ name: { $regex: search, $options: "i" } }, { phone: { $regex: search } }] }
      : {};

    const [users, total] = await Promise.all([
      User.find(filter)
        .select("name phone profession createdAt monthlySalary")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit)),
      User.countDocuments(filter),
    ]);

    // প্রতিটি user এর transaction summary
    const usersWithStats = await Promise.all(
      users.map(async (user) => {
        const now = new Date();
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const monthEnd   = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

        const agg = await Transaction.aggregate([
          {
            $match: {
              userId: user._id,
              date: { $gte: monthStart, $lte: monthEnd },
            },
          },
          {
            $group: {
              _id: "$type",
              total: { $sum: "$amount" },
            },
          },
        ]);

        const income  = agg.find((r) => r._id === "income")?.total  || 0;
        const expense = agg.find((r) => r._id === "expense")?.total || 0;

        const txTotal = await Transaction.countDocuments({ userId: user._id });

        return {
          _id:        user._id,
          name:       user.name,
          phone:      user.phone,
          profession: user.profession,
          createdAt:  user.createdAt,
          monthlySalary: user.monthlySalary,
          thisMonth: { income, expense, balance: income - expense },
          totalTransactions: txTotal,
        };
      })
    );

    res.json({
      users: usersWithStats,
      pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
}];

module.exports = { betaSignup, getSignups, approveSignup, deleteSignup, getStats, getUsers, adminAuth };
