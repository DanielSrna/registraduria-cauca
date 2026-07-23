const mongoose = require("mongoose");

const userProgressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    documentsViewed: [{ type: mongoose.Schema.Types.ObjectId, ref: "Document" }],
    videosWatched: [{ type: mongoose.Schema.Types.ObjectId, ref: "Video" }],
    simulationsCompleted: [{ type: mongoose.Schema.Types.ObjectId, ref: "Simulation" }],
    searchHistory: [
      {
        query: String,
        timestamp: { type: Date, default: Date.now },
      },
    ],
    lastAccess: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model("UserProgress", userProgressSchema);
