const mongoose = require("mongoose");

const documentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    summary: { type: String, trim: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    tags: [{ type: String, lowercase: true, trim: true }],
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    roleAccess: [{ type: String, enum: ["admin", "funcionario"] }],
  },
  { timestamps: true }
);

documentSchema.index({ title: "text", content: "text", tags: "text" });

module.exports = mongoose.model("Document", documentSchema);
