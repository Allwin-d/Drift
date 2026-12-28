import type { NextFunction, Request, Response } from "express";
import Entry from "../../Models/EntrySchema/Entry.js";
import type { filterObjType, userType } from "./entryController.types.js";
import geoCoding from "../../Services/geoCoding/geoCoding.service.js";
import getWeather from "../../Services/weather/weather.service.js";
import { istHour, sessionRange } from "../../Utils/sessionRange.utils.js";
import type { sessionOfDayEnum } from "../../Models/EntrySchema/entrySchema.types.js";
import { createEntryValidation, updateEntryValidation } from "../../Validations/entryValidation.js";
import { Types } from "mongoose";
import { createEntryRecord } from "../../Services/entry/entryService.js";

const istDateKey = (date: Date) => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const value = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${value("year")}-${value("month")}-${value("day")}`;
};

const dayNumber = (key: string) => {
  const [year, month, day] = key.split("-").map(Number);
  return Date.UTC(year ?? 0, (month ?? 1) - 1, day ?? 1) / 86400000;
};

export const getStreak = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const user = req.user as userType;
    const entries = await Entry.find({ userId: user._id })
      .select("createdAt")
      .sort({ createdAt: -1 })
      .lean();
    const keys = [...new Set(entries.map((entry) => istDateKey(entry.createdAt)))];
    const today = istDateKey(new Date());
    const yesterday = istDateKey(new Date(Date.now() - 86400000));

    let current = 0;
    if (keys[0] === today || keys[0] === yesterday) {
      current = 1;
      for (let index = 1; index < keys.length; index += 1) {
        if (dayNumber(keys[index - 1]!) - dayNumber(keys[index]!) === 1) current += 1;
        else break;
      }
    }

    const ascending = [...keys].sort((a, b) => dayNumber(a) - dayNumber(b));
    let longest = 0;
    let run = 0;
    for (let index = 0; index < ascending.length; index += 1) {
      if (index === 0 || dayNumber(ascending[index]!) - dayNumber(ascending[index - 1]!) === 1) run += 1;
      else run = 1;
      longest = Math.max(longest, run);
    }

    return res.status(200).json({
      success: true,
      data: { current, longest, today: keys.includes(today) },
    });
  } catch (error) {
    next(error);
  }
};

export const getOnThisDay = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const user = req.user as userType;
    const now = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kolkata",
      month: "numeric",
      day: "numeric",
    }).formatToParts(new Date());
    const month = Number(now.find((part) => part.type === "month")?.value);
    const day = Number(now.find((part) => part.type === "day")?.value);
    const entries = await Entry.find({ userId: user._id }).sort({ createdAt: -1 }).lean();
    const matches = entries.filter((entry) => {
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Kolkata",
        month: "numeric",
        day: "numeric",
        year: "numeric",
      }).formatToParts(entry.createdAt);
      const entryMonth = Number(parts.find((part) => part.type === "month")?.value);
      const entryDay = Number(parts.find((part) => part.type === "day")?.value);
      const entryYear = Number(parts.find((part) => part.type === "year")?.value);
      const thisYear = Number(new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kolkata", year: "numeric" }).format(new Date()));
      return entryMonth === month && entryDay === day && entryYear !== thisYear;
    });
    return res.status(200).json({ success: true, data: matches });
  } catch (error) {
    next(error);
  }
};

export const createEntry = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { _id } = req.user as userType;
    const result = createEntryValidation.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        message: "Invalid request payload",
        errors: result.error.issues,
      });
    }

    const { content, mood, lat, lng, locationType, tags } = result.data;

    const userEntry = await createEntryRecord(
      _id,
      { content, mood, lat, lng, ...(locationType ? { locationType } : {}), ...(tags ? { tags } : {}) },
      getWeather,
      geoCoding,
    );

    return res.status(201).json({
      success: true,
      message: "Entry Created Successfully",
      data: {
        userId: userEntry.userId,
        content: userEntry.content,
        mood: userEntry.mood,
        location: {
          coordinates: userEntry.location?.coordinates,
        },
        placeName: userEntry.placeName,
        weather: {
          tempC: userEntry.weather?.tempC,
          condition: userEntry.weather?.condition,
          icon: userEntry.weather?.icon,
        },
        timeOfDay: userEntry.timeOfDay,
        createdAt: userEntry.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getEntries = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { page, limit, mood, from, to, tag } = req.query;
    const user = req.user as userType;

    const filterObj: filterObjType = {
      userId: user._id,
    };

    if (mood !== undefined) {
      const moodNumber = Number(mood);
      if (!Number.isInteger(moodNumber) || moodNumber < 1 || moodNumber > 5) {
        return res.status(400).json({ success: false, message: "Mood must be between 1 and 5" });
      }
      filterObj.mood = moodNumber;
    }
    if (from || to) {
      const createdAt: { $gte?: Date; $lte?: Date } = {};
      if (from) {
        const fromDate = new Date(String(from));
        if (Number.isNaN(fromDate.getTime())) return res.status(400).json({ success: false, message: "Invalid from date" });
        createdAt.$gte = fromDate;
      }
      if (to) {
        const toDate = new Date(`${String(to)}T23:59:59.999+05:30`);
        if (Number.isNaN(toDate.getTime())) return res.status(400).json({ success: false, message: "Invalid to date" });
        createdAt.$lte = toDate;
      }
      if (createdAt.$gte && createdAt.$lte && createdAt.$gte > createdAt.$lte) {
        return res.status(400).json({ success: false, message: "from cannot be after to" });
      }
      filterObj.createdAt = createdAt;
    }
    if (typeof tag === "string" && tag.trim()) {
      filterObj.tags = tag.trim().toLowerCase();
    }

    const pageNum = page ? Number(page) : 1;
    const limitNum = limit ? Number(limit) : 10;
    const skip = (pageNum - 1) * limitNum;

    const userEntries = await Entry.find(filterObj)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum);

    return res.status(200).json({
      success: true,
      message: "User Entries fetched successfully",
      totalEntries: userEntries.length,
      data: userEntries,
    });
  } catch (error) {
    next(error);
  }
};

export const updateEntry = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const currentUser = req.user as userType;
    const result = updateEntryValidation.safeParse(req.body);
    if (!result.success) return res.status(400).json({ success: false, message: "Invalid request payload", errors: result.error.issues });

    const entry = await Entry.findById(req.params.id);
    if (!entry) return res.status(404).json({ success: false, message: "Entry not found" });
    if (entry.userId?.toString() !== currentUser._id.toString()) return res.status(403).json({ success: false, message: "Forbidden" });

    if (result.data.content !== undefined) entry.content = result.data.content;
    if (result.data.mood !== undefined) entry.mood = result.data.mood;
    if (result.data.locationType !== undefined) entry.locationType = result.data.locationType;
    if (result.data.tags !== undefined) entry.tags = [...new Set(result.data.tags.map((tag) => tag.trim().toLowerCase()).filter(Boolean))];
    await entry.save();
    return res.status(200).json({ success: true, message: "Entry updated successfully", data: entry });
  } catch (error) {
    next(error);
  }
};

export const getSingleEntry = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const currentUser = req.user as userType;
    const { id } = req.params;

    const singleEntry = await Entry.findById(id); //this will give a single document that matches an ID

    if (!singleEntry) {
      return res.status(404).json({
        success: false,
        message: `Entry not found`,
      });
    } else {
      if (singleEntry.userId?.toString() !== currentUser._id.toString()) {
        return res.status(403).json({
          status: false,
          message: "Forbidden not your entry",
        });
      } else {
        return res.status(200).json({
          success: true,
          message: `ID : ${id} is fetched successfully`,
          data: singleEntry,
        });
      }
    }
  } catch (error) {
    next(error);
  }
};

export const deleteEntry = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const currentUser = req.user as userType;
    const { id } = req.params;

    const isEntryExist = await Entry.findById(id); //this will give a single document that matches an ID

    if (!isEntryExist) {
      return res.status(404).json({
        success: false,
        message: `Entry not found`,
      });
    } else {
      if (isEntryExist.userId?.toString() !== currentUser._id.toString()) {
        return res.status(403).json({
          status: false,
          message: "Forbidden not your entry",
        });
      } else {
        const deletedEntry = await Entry.findByIdAndDelete(id);
        return res.status(200).json({
          success: true,
          message: `ID : ${id} is deleted successfully`,
          data: deletedEntry,
        });
      }
    }
  } catch (error) {
    next(error);
  }
};

export const getEntriesNearby = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { _id } = req.user as userType;
    const { lat, lng, radius, mood, from, to, tag } = req.query;
    if (!lat || !lng) {
      return res.status(400).json({
        success: false,
        message: "Either Lat or Lng is missing",
      });
    }

    if (
      !(
        Number(lat) >= -90 &&
        Number(lat) <= 90 &&
        Number(lng) >= -180 &&
        Number(lng) <= 180
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid lat and lng Values",
      });
    }

    const query: Record<string, unknown> = { userId: new Types.ObjectId(_id) };
    if (mood !== undefined) {
      const moodNumber = Number(mood);
      if (!Number.isInteger(moodNumber) || moodNumber < 1 || moodNumber > 5) return res.status(400).json({ success: false, message: "Mood must be between 1 and 5" });
      query.mood = moodNumber;
    }
    if (from || to) {
      const createdAt: { $gte?: Date; $lte?: Date } = {};
      if (from) createdAt.$gte = new Date(String(from));
      if (to) createdAt.$lte = new Date(`${String(to)}T23:59:59.999+05:30`);
      query.createdAt = createdAt;
    }
    if (typeof tag === "string" && tag.trim()) query.tags = tag.trim().toLowerCase();

    const places = await Entry.aggregate([
      {
        $geoNear: {
          near: {
            type: "Point",
            coordinates: [Number(lng), Number(lat)],
          },
          key: "location",
          distanceField: "distance",
          maxDistance: Number(radius) || 5000,
          spherical: true,
          query,
        },
      },
      { $limit: 10 },
    ]);

    return res.status(200).json({
      success: true,
      message: `Nearby Locations fetched successfully`,
      data: places,
    });
  } catch (error) {
    next(error);
  }
};

export default {
  createEntry,
  getEntries,
  getSingleEntry,
  deleteEntry,
  updateEntry,
  getStreak,
  getOnThisDay,
  getEntriesNearby,
};
