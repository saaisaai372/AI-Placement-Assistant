const mongoose = require("mongoose");

const analysisSchema = new mongoose.Schema(
  {
    score: Number,
    recommendedJob: String,
    foundSkills: [String],
    missingSkills: [String],
    suggestions: [String],
    resumeText: String,
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Analysis", analysisSchema);