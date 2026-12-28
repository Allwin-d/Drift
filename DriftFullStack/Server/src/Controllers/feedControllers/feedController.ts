import type { NextFunction, Request, Response } from "express";
import Entry from "../../Models/EntrySchema/Entry.js";
import { Types } from "mongoose";
import type { userType } from "../entryControllers/entryController.types.js";

export const getFeed = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user as userType;
    const limit = Math.min(30, Math.max(1, Number(req.query.limit ?? 10)));
    const cursor = typeof req.query.cursor === "string" ? req.query.cursor : undefined;
    const entries = await Entry.find({ userId: user._id }).sort({ createdAt: -1, _id: -1 }).limit(1000).lean();
    const milestones: Array<{ type:string; createdAt:Date; _id:string; title:string }> = [];
    for (const threshold of [10,50,100]) {
      if (entries.length >= threshold) {
        const nth = entries[threshold - 1];
        if (nth) milestones.push({ type:"entry_milestone", createdAt:new Date(nth.createdAt), _id:`milestone-entry-${threshold}`, title:`${threshold} entries reached` });
      }
    }
    const tagCounts = await Entry.aggregate([
      { $match:{ userId:new Types.ObjectId(user._id) } },
      { $unwind:"$tags" },
      { $group:{ _id:"$tags", count:{$sum:1}, latest:{$max:"$createdAt"} } },
    ]);
    for (const tag of tagCounts) {
      if (tag.count >= 10) milestones.push({ type:"tag_milestone", createdAt:new Date(tag.latest), _id:`milestone-tag-${tag._id}`, title:`${tag._id} reached ${tag.count} entries` });
    }

    const events = [
      ...entries.map((entry) => ({ type:"entry", createdAt:new Date(entry.createdAt), _id:String(entry._id), entry })),
      ...milestones,
    ].sort((a,b) => b.createdAt.getTime() - a.createdAt.getTime() || b._id.localeCompare(a._id));

    const cursorIndex = cursor
      ? events.findIndex((event) => `${event.createdAt.toISOString()}|${event._id}` === cursor)
      : -1;
    const start = cursorIndex >= 0 ? cursorIndex + 1 : 0;
    const page = events.slice(start, start + limit);
    const hasMore = start + page.length < events.length;
    const last = page.at(-1);
    const nextCursor = hasMore && last ? `${last.createdAt.toISOString()}|${last._id}` : null;

    return res.status(200).json({
      success: true,
      data: page.map((event) => ("entry" in event
        ? { type:event.type, createdAt:event.createdAt, _id:event._id, entry:event.entry }
        : { type:event.type, createdAt:event.createdAt, _id:event._id, title:event.title })),
      nextCursor,
    });
  } catch (error) {
    next(error);
  }
};
