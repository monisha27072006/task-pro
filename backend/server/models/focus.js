const mongoose = require("mongoose");

const focusSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  duration: { type: Number, default: 25 },
  completedAt: { type: Date, default: Date.now },
  pointsEarned: { type: Number, default: 5 },
});

module.exports = mongoose.model("FocusSession", focusSchema);