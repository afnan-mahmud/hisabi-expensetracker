const Loan = require("../models/Loan");

// GET /api/loans
const getLoans = async (req, res) => {
  try {
    const { loanType, isSettled = "false" } = req.query;
    const filter = { userId: req.user._id, isSettled: isSettled === "true" };
    if (loanType) filter.loanType = loanType;

    // filtered list (active বা settled যা ব্যবহারকারী চাইছেন)
    const loans = await Loan.find(filter).sort({ createdAt: -1 });

    // summary সবসময় সব active (unsettled) loan-এর উপর ভিত্তি করে দেখাবে
    const activeLoans = await Loan.find({ userId: req.user._id, isSettled: false });
    const summary = {
      totalLent:     activeLoans.filter(l => l.loanType === "lent").reduce((s, l) => s + (l.amount - l.paidAmount), 0),
      totalBorrowed: activeLoans.filter(l => l.loanType === "borrowed").reduce((s, l) => s + (l.amount - l.paidAmount), 0),
    };

    res.json({ loans, summary });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// POST /api/loans
const createLoan = async (req, res) => {
  try {
    const { loanType, personName, amount, note, dueDate } = req.body;
    const loan = await Loan.create({ userId: req.user._id, loanType, personName, amount, note, dueDate });
    res.status(201).json({ loan });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// PATCH /api/loans/:id/pay — আংশিক বা পুরো পরিশোধ
const recordPayment = async (req, res) => {
  try {
    const loan = await Loan.findOne({ _id: req.params.id, userId: req.user._id });
    if (!loan) return res.status(404).json({ message: "Loan not found" });

    const pay = Number(req.body.payAmount);
    if (!req.body.payAmount || isNaN(pay) || pay <= 0) {
      return res.status(400).json({ message: "সঠিক পরিশোধের পরিমাণ দিন (০-এর বেশি হতে হবে)" });
    }

    const remaining = loan.amount - loan.paidAmount;
    if (pay > remaining) {
      return res.status(400).json({ message: `বাকি পরিমাণের (${remaining}) বেশি পরিশোধ করা যাবে না` });
    }

    loan.paidAmount = Math.min(loan.paidAmount + pay, loan.amount);

    if (loan.paidAmount >= loan.amount) {
      loan.isSettled = true;
      loan.settledAt = new Date();
    }

    await loan.save();
    res.json({ loan });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// DELETE /api/loans/:id
const deleteLoan = async (req, res) => {
  try {
    const loan = await Loan.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!loan) return res.status(404).json({ message: "Loan not found" });
    res.json({ message: "Loan deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { getLoans, createLoan, recordPayment, deleteLoan };
