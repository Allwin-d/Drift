import mongoose, { Types } from "mongoose";
import { sessionOfDayEnum } from "./entrySchema.types.js";

export const entrySchema = new mongoose.Schema({
  userId: {
    type: Types.ObjectId,
    required: [true, "User Id Required"],
    ref: "User",
  },
  content: {
    type: String,
    required: true,
  },
  mood: {
    type: Number,
    enum: [1, 2, 3, 4, 5],
    required: true,
  },
  location: {
    type: {
      type: String,
      enum: ["Point"],
      default: "Point",
      required: true,
    },
    coordinates: {
      type: [Number],
      required: true,
    },
  },
  placeName: {
    type: String,
  },
  weather: {
    tempC: Number,
    condition: String,
    icon: String,
  },
  timeOfDay: {
    type: String,
    enum: Object.values(sessionOfDayEnum),
  },
  locationType: {
    type: String,
    enum: ["Home", "Travel", "Outdoors"],
  },
  tags: {
    type: [String],
    default: [],
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

entrySchema.index({ location: "2dsphere" });

entrySchema.index({
  userId: 1,
  createdAt: -1,
});

entrySchema.index({ userId: 1, tags: 1 });

const Entry = mongoose.model("Entry", entrySchema);
export default Entry;
