import type { NextFunction, Request, Response } from "express";
import axios from "axios";
import { z } from "zod";
import Entry from "../../Models/EntrySchema/Entry.js";
import WeeklyInsight from "../../Models/WeeklyInsightSchema/WeeklyInsight.js";
import type { userType } from "../entryControllers/entryController.types.js";

const outputSchema = z.object({ summary: z.string(), themes: z.array(z.string()), observation: z.string() });
const requestWindows = new Map<string, { minute:number; minuteCount:number; day:string; dayCount:number }>();

const enforceAiLimit = (userId: string) => {
  const minute = Math.floor(Date.now() / 60000);
  const day = weekKey();
  const current = requestWindows.get(userId) ?? { minute, minuteCount:0, day, dayCount:0 };
  if (current.minute !== minute) { current.minute = minute; current.minuteCount = 0; }
  if (current.day !== day) { current.day = day; current.dayCount = 0; }
  if (current.minuteCount >= 2 || current.dayCount >= 5) return false;
  current.minuteCount += 1;
  current.dayCount += 1;
  requestWindows.set(userId, current);
  return true;
};
const weekKey = (date = new Date()) => {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone:"Asia/Kolkata", year:"numeric", month:"2-digit", day:"2-digit" }).formatToParts(date);
  const value = (type:string) => Number(parts.find((part)=>part.type===type)?.value);
  const ist = new Date(Date.UTC(value("year"), value("month") - 1, value("day")));
  ist.setUTCDate(ist.getUTCDate() - ((ist.getUTCDay() + 6) % 7));
  return ist.toISOString().slice(0,10);
};

const callClaude = async (prompt: string) => {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY is not configured");
  const response = await axios.post("https://api.anthropic.com/v1/messages", {
    model: process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-20250514",
    max_tokens: 700,
    messages: [{ role: "user", content: prompt }],
  }, { headers: { "x-api-key": apiKey, "anthropic-version": "2023-06-01", "content-type":"application/json" }, timeout: 30000 });
  return (response.data.content as Array<{text?: string}>).map((item) => item.text ?? "").join("");
};

export const weeklyInsight = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user as userType;
    if (!enforceAiLimit(user._id.toString())) {
      return res.status(429).json({ success:false, message:"AI insight limit reached. Please try again later." });
    }
    const weekOf = weekKey();
    const existing = await WeeklyInsight.findOne({ userId: user._id, weekOf });
    if (existing && !req.query.force) return res.status(200).json({ success: true, data: existing });

    const entries = await Entry.find({ userId: user._id }).sort({ createdAt:-1 }).limit(7).select("content mood weather placeName createdAt").lean();
    if (entries.length < 3) return res.status(200).json({ success:true, data:null, message:"Add at least 3 entries for a weekly insight" });

    const prompt = `Return only valid JSON with keys summary, themes, observation. Reflect on these entries without health diagnosis: ${JSON.stringify(entries.map((entry) => ({ content:String(entry.content).slice(0,500), mood:entry.mood, weather:entry.weather, place:entry.placeName })))}`;
    let parsed;
    let raw = await callClaude(prompt);
    try { parsed = outputSchema.parse(JSON.parse(raw)); } catch {
      raw = await callClaude(`${prompt}\nReturn valid JSON only.`);
      parsed = outputSchema.parse(JSON.parse(raw));
    }
    const saved = await WeeklyInsight.findOneAndUpdate(
      { userId:user._id, weekOf },
      { $set: { ...parsed, statsSnapshot:{ entries:entries.length, averageMood:entries.reduce((sum,e)=>sum+e.mood,0)/entries.length } } },
      { upsert:true, new:true, setDefaultsOnInsert:true },
    );
    return res.status(200).json({ success:true, data:saved });
  } catch (error) { next(error); }
};

export const insightHistory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = req.user as userType;
    const page = Math.max(1, Number(req.query.page ?? 1));
    const limit = Math.min(20, Math.max(1, Number(req.query.limit ?? 10)));
    const data = await WeeklyInsight.find({ userId:user._id }).sort({ createdAt:-1 }).skip((page-1)*limit).limit(limit).lean();
    return res.status(200).json({ success:true, data });
  } catch (error) { next(error); }
};
