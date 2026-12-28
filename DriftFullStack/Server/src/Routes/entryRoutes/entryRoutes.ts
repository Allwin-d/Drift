import express from "express";
import verifyToken from "../../Middleware/auth.middleware.js";
import {
  createEntry,
  deleteEntry,
  getEntries,
  getEntriesNearby,
  getSingleEntry,
  updateEntry,
  getStreak,
  getOnThisDay,
} from "../../Controllers/entryControllers/entryController.js";
import Entry from "../../Models/EntrySchema/Entry.js";
import type { userType } from "../../Controllers/entryControllers/entryController.types.js";

const router = express.Router();

router.get("/", verifyToken, getEntries);
router.get("/streak", verifyToken, getStreak);
router.get("/on-this-day", verifyToken, getOnThisDay);
router.get("/tags", verifyToken, async (req, res, next) => {
  try {
    const user = req.user as userType;
    const tags = await Entry.distinct("tags", { userId: user._id, tags: { $exists: true } });
    res.status(200).json({ success: true, data: (tags as string[]).sort() });
  } catch (error) { next(error); }
});
router.post("/", verifyToken, createEntry);
router.get("/nearby", verifyToken, getEntriesNearby);
router.delete("/:id", verifyToken, deleteEntry);
router.put("/:id", verifyToken, updateEntry);
router.get("/:id", verifyToken, getSingleEntry);

export default router;
