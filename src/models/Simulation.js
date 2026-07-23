const mongoose = require("mongoose");

const stepSchema = new mongoose.Schema({
  order: { type: Number, required: true },
  title: { type: String, required: true },
  instruction: { type: String, required: true },
  fieldLabel: { type: String },
  fieldType: { type: String, enum: ["text", "select", "date", "number", "none"], default: "text" },
  options: [{ type: String }],
  correctAnswer: { type: String },
});

const simulationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    difficulty: { type: String, enum: ["basico", "intermedio", "avanzado"], default: "basico" },
    steps: [stepSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Simulation", simulationSchema);
