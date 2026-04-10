const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["income", "expense"],
      required: [true, "Transaction type is required"],
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [1, "Amount must be greater than 0"],
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Category is required"],
    },
    // কোথা থেকে আসল / কোথায় গেল
    source: {
      type: String,
      enum: ["cash", "bkash", "nagad", "rocket", "bank", "card", "other"],
      default: "cash",
    },
    note: {
      type: String,
      trim: true,
      maxlength: [500, "Note cannot exceed 500 characters"],
    },
    // Actual transaction date (user নিজে backdated করতে পারবে)
    date: {
      type: Date,
      default: Date.now,
      index: true,
    },
    // Recurring transaction এর জন্য
    isRecurring: {
      type: Boolean,
      default: false,
    },
    recurringId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "RecurringTransaction",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Report query দ্রুত করার জন্য compound index
transactionSchema.index({ userId: 1, date: -1 });
transactionSchema.index({ userId: 1, type: 1, date: -1 });
transactionSchema.index({ userId: 1, categoryId: 1, date: -1 });

module.exports = mongoose.model("Transaction", transactionSchema);
