const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
  {
    // user_id null হলে system preset
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    nameEn: {
      type: String,
      required: true,
      trim: true,
    },
    nameBn: {
      type: String,
      trim: true,
    },
    type: {
      type: String,
      enum: ["income", "expense"],
      required: true,
    },
    groupName: {
      type: String,
      trim: true,
    },
    icon: {
      type: String,
      default: "tag",
    },
    isSystem: {
      type: Boolean,
      default: false,
    },
    isRecurring: {
      type: Boolean,
      default: false,
    },
    isSeasonal: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// একই user এর জন্য duplicate category যেন না হয়
categorySchema.index({ userId: 1, nameEn: 1, type: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model("Category", categorySchema);
