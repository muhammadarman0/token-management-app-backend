const mongoose = require("mongoose");

const tokenSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: "Doctor", required: true },
    tokenNumber: { type: Number, required: true },
    date: { type: Date, required: true },
    status: {
      type: String,
      enum: ["pending", "in-progress", "completed", "cancelled"],
      default: "pending",
    },
  },
  { timestamps: true }
);

tokenSchema.index({ doctor: 1, date: 1, tokenNumber: 1 }, { unique: true });

module.exports = mongoose.model("Token", tokenSchema);
