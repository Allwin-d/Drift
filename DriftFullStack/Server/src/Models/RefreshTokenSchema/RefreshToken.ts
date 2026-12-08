import mongoose from "mongoose";

export const RefreshTokenSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    required: [true, "User ID required"],
    ref: "User",
  },
  tokenHash: {
    type: String,
    required: [true, "Token hash is required"],
  },
  expiresAt: {
    type: Date,
    required: [true, "Expiry Date is required"],
  },
  revoked: {
    type: Boolean,
    default: false,
  },
});

RefreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const Refresh = mongoose.model("Refresh", RefreshTokenSchema);
export default Refresh;
