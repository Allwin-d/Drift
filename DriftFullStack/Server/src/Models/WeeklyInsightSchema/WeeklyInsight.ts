import mongoose from "mongoose";

const schema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  weekOf: { type: String, required: true },
  summary: { type: String, required: true },
  themes: [{ type: String }],
  observation: { type: String },
  statsSnapshot: { type: mongoose.Schema.Types.Mixed },
  createdAt: { type: Date, default: Date.now },
});
schema.index({ userId: 1, weekOf: 1 }, { unique: true });

export default mongoose.model("WeeklyInsight", schema);
