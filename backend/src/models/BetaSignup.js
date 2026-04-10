const mongoose = require("mongoose");

const betaSignupSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Valid email required"],
    },
    name: { type: String, trim: true },
    approved: { type: Boolean, default: false },
    notes:    { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model("BetaSignup", betaSignupSchema);
