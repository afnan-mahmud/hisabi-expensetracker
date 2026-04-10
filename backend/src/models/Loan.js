const mongoose = require("mongoose");

const loanSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // "lent" = আমি দিয়েছি (পাওনা), "borrowed" = আমি নিয়েছি (দেনা)
    loanType: {
      type: String,
      enum: ["lent", "borrowed"],
      required: true,
    },
    personName: {
      type: String,
      required: [true, "Person name is required"],
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 1,
    },
    paidAmount: {
      type: Number,
      default: 0,
    },
    note: { type: String, trim: true },
    dueDate: { type: Date },
    isSettled: { type: Boolean, default: false },
    settledAt: { type: Date },
  },
  { timestamps: true }
);

loanSchema.index({ userId: 1, isSettled: 1 });

module.exports = mongoose.model("Loan", loanSchema);
