const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      unique: true,
      trim: true,
      match: [/^(\+88)?01[3-9]\d{8}$/, "Please enter a valid Bangladeshi phone number"],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      sparse: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: [6, "Password must be at least 6 characters"],
      select: false,
    },
    profession: {
      type: String,
      enum: ["job_holder", "student", "business", "freelancer", "other"],
      required: [true, "Profession is required"],
    },
    // Job holder এর জন্য
    jobTitle: {
      type: String,
      trim: true,
    },
    // Student এর জন্য
    studentClass: {
      type: String,
      trim: true,
    },
    // মাসিক বেতন/আয় — ratio calculation এর জন্য
    monthlySalary: {
      type: Number,
      default: 0,
    },
    // Budget ratio (default: 50% needs, 30% wants, 20% savings)
    budgetRatio: {
      needs: { type: Number, default: 50 },
      wants: { type: Number, default: 30 },
      savings: { type: Number, default: 20 },
    },
    // Preferred language
    language: {
      type: String,
      enum: ["en", "bn"],
      default: "bn",
    },
    refreshToken: {
      type: String,
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

// Password hash করা save এর আগে
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Password compare করার method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Response এ sensitive field বাদ দেওয়া
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.refreshToken;
  return obj;
};

module.exports = mongoose.model("User", userSchema);
