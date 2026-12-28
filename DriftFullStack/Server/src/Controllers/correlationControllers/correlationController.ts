import type { NextFunction, Request, Response } from "express";
import { Types } from "mongoose";
import Entry from "../../Models/EntrySchema/Entry.js";
import type { userType } from "../entryControllers/entryController.types.js";

const userObjectId = (req:Request) => new Types.ObjectId((req.user as userType)._id);

export const weatherCorrelation = async (req:Request,res:Response,next:NextFunction) => {
  try {
    const data=await Entry.aggregate([
      {$match:{userId:userObjectId(req),"weather.condition":{$exists:true,$ne:""}}},
      {$group:{_id:"$weather.condition",averageMood:{$avg:"$mood"},count:{$sum:1}}},
      {$sort:{_id:1}},
    ]);
    res.status(200).json({success:true,data});
  } catch(error){next(error);}
};

export const timeOfDayCorrelation = async (req:Request,res:Response,next:NextFunction) => {
  try {
    const data=await Entry.aggregate([
      {$match:{userId:userObjectId(req)}},
      {$group:{_id:"$timeOfDay",averageMood:{$avg:"$mood"},count:{$sum:1}}},
    ]);
    res.status(200).json({success:true,data});
  } catch(error){next(error);}
};

export const dayOfWeekCorrelation = async (req:Request,res:Response,next:NextFunction) => {
  try {
    const data=await Entry.aggregate([
      {$match:{userId:userObjectId(req)}},
      {$project:{mood:1,day:{$dayOfWeek:{date:"$createdAt",timezone:"Asia/Kolkata"}}}},
      {$group:{_id:"$day",averageMood:{$avg:"$mood"},count:{$sum:1}}},
    ]);
    res.status(200).json({success:true,data});
  } catch(error){next(error);}
};

export const locationTypeCorrelation = async (req:Request,res:Response,next:NextFunction) => {
  try {
    const data=await Entry.aggregate([
      {$match:{userId:userObjectId(req)}},
      {$group:{_id:{$ifNull:["$locationType","untagged"]},averageMood:{$avg:"$mood"},count:{$sum:1}}},
    ]);
    res.status(200).json({success:true,data});
  } catch(error){next(error);}
};

export const correlationSummary = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user as userType;
    const userId = new Types.ObjectId(user._id);
    const [summary] = await Entry.aggregate([
      { $match: { userId } },
      {
        $facet: {
          weather: [
            { $match: { "weather.condition": { $exists: true, $ne: "" } } },
            { $group: { _id: "$weather.condition", averageMood: { $avg: "$mood" }, count: { $sum: 1 } } },
            { $sort: { _id: 1 } },
          ],
          timeOfDay: [
            { $group: { _id: "$timeOfDay", averageMood: { $avg: "$mood" }, count: { $sum: 1 } } },
          ],
          dayOfWeek: [
            { $project: { mood: 1, day: { $dayOfWeek: { date: "$createdAt", timezone: "Asia/Kolkata" } } } },
            { $group: { _id: "$day", averageMood: { $avg: "$mood" }, count: { $sum: 1 } } },
          ],
          locationType: [
            { $group: { _id: { $ifNull: ["$locationType", "untagged"] }, averageMood: { $avg: "$mood" }, count: { $sum: 1 } } },
          ],
          trend: [
            { $sort: { createdAt: 1 } },
            { $project: { date: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "Asia/Kolkata" } }, mood: 1 } },
          ],
        },
      },
    ]);
    return res.status(200).json({ success: true, data: summary });
  } catch (error) {
    next(error);
  }
};
