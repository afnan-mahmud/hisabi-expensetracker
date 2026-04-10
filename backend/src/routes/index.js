const express = require("express");
const { body } = require("express-validator");
const router = express.Router();
const auth = require("../middleware/auth");

const { signup, login, refreshToken, logout, getMe, updateMe } = require("../controllers/authController");
const { createTransaction, getTransactions, updateTransaction, deleteTransaction, getSummary } = require("../controllers/transactionController");
const { getCategoryBreakdown, getTrend, getSalaryRatio } = require("../controllers/reportController");
const { getCategories, createCategory, deleteCategory } = require("../controllers/categoryController");
const { getLoans, createLoan, recordPayment, deleteLoan } = require("../controllers/loanController");
const { getBudgets, createOrUpdateBudget, deleteBudget } = require("../controllers/budgetController");
const { betaSignup, getSignups, approveSignup, deleteSignup, getStats, getUsers } = require("../controllers/adminController");

// ─── AUTH ────────────────────────────────────────────────────────────────────
const signupValidation = [
  body("name").notEmpty().withMessage("Name is required"),
  body("phone").matches(/^(\+88)?01[3-9]\d{8}$/).withMessage("Valid Bangladeshi phone required"),
  body("password").isLength({ min: 6 }).withMessage("Password min 6 characters"),
  body("profession").isIn(["job_holder", "student", "business", "freelancer", "other"]).withMessage("Invalid profession"),
];

const loginValidation = [
  body("identifier").notEmpty().withMessage("Phone or email required"),
  body("password").notEmpty().withMessage("Password required"),
];

router.post("/auth/signup",  signupValidation, signup);
router.post("/auth/login",   loginValidation,  login);
router.post("/auth/refresh", refreshToken);
router.post("/auth/logout",  auth, logout);
router.get ("/auth/me",      auth, getMe);
router.patch("/auth/me",     auth, updateMe);

// ─── TRANSACTIONS ─────────────────────────────────────────────────────────────
const txValidation = [
  body("type").isIn(["income", "expense"]).withMessage("Type must be income or expense"),
  body("amount").isNumeric().isFloat({ min: 1 }).withMessage("Amount must be greater than 0"),
  body("categoryId").notEmpty().withMessage("Category is required"),
];

router.get   ("/transactions",          auth, getTransactions);
router.post  ("/transactions",          auth, txValidation, createTransaction);
router.patch ("/transactions/:id",      auth, updateTransaction);
router.delete("/transactions/:id",      auth, deleteTransaction);
router.get   ("/transactions/summary",  auth, getSummary);

// ─── REPORTS ──────────────────────────────────────────────────────────────────
router.get("/reports/breakdown",     auth, getCategoryBreakdown);
router.get("/reports/trend",         auth, getTrend);
router.get("/reports/salary-ratio",  auth, getSalaryRatio);

// ─── CATEGORIES ───────────────────────────────────────────────────────────────
router.get   ("/categories",      auth, getCategories);
router.post  ("/categories",      auth, createCategory);
router.delete("/categories/:id",  auth, deleteCategory);

// ─── LOANS (ঋণ ট্র্যাকার) ──────────────────────────────────────────────────
router.get   ("/loans",           auth, getLoans);
router.post  ("/loans",           auth, createLoan);
router.patch ("/loans/:id/pay",   auth, recordPayment);
router.delete("/loans/:id",       auth, deleteLoan);

// ─── BUDGETS ──────────────────────────────────────────────────────────────────
router.get   ("/budgets",     auth, getBudgets);
router.post  ("/budgets",     auth, createOrUpdateBudget);
router.delete("/budgets/:id", auth, deleteBudget);

// ─── WEBSITE / ADMIN ──────────────────────────────────────────────────────────
router.post  ("/website/beta-signup",       betaSignup);
router.get   ("/admin/stats",               ...getStats);
router.get   ("/admin/signups",             ...getSignups);
router.patch ("/admin/signups/:id/approve", ...approveSignup);
router.delete("/admin/signups/:id",         ...deleteSignup);
router.get   ("/admin/users",               ...getUsers);

module.exports = router;
