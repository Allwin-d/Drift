import cron from "node-cron";
import axios from "axios";
import { z } from "zod";
import User from "../Models/UserModel/User.js";
import Entry from "../Models/EntrySchema/Entry.js";
import WeeklyInsight from "../Models/WeeklyInsightSchema/WeeklyInsight.js";

const outputSchema = z.object({ summary:z.string(), themes:z.array(z.string()), observation:z.string() });

const weekKey = () => {
  const now = new Date();
  const parts = new Intl.DateTimeFormat("en-US",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now);
  const value=(type:string)=>Number(parts.find((part)=>part.type===type)?.value);
  const date = new Date(Date.UTC(value("year"),value("month")-1,value("day")));
  date.setUTCDate(date.getUTCDate()-((date.getUTCDay()+6)%7));
  return date.toISOString().slice(0,10);
};

export const startWeeklyInsightScheduler = () => {
  cron.schedule("0 18 * * 0", async () => {
    if (!process.env.ANTHROPIC_API_KEY) return;
    const users = await User.find().select("_id").lean();
    for (const user of users) {
      try {
        const entries = await Entry.find({userId:user._id}).sort({createdAt:-1}).limit(7).select("content mood weather placeName").lean();
        if (entries.length < 3) continue;
        const response = await axios.post("https://api.anthropic.com/v1/messages", {
          model: process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-20250514",
          max_tokens:700,
          messages:[{role:"user",content:`Return only valid JSON: summary, themes, observation. ${JSON.stringify(entries)}`}],
        }, {headers:{"x-api-key":process.env.ANTHROPIC_API_KEY,"anthropic-version":"2023-06-01","content-type":"application/json"},timeout:30000});
        const text=(response.data.content as Array<{text?:string}>).map((item)=>item.text??"").join("");
        const parsed=outputSchema.parse(JSON.parse(text));
        await WeeklyInsight.findOneAndUpdate({userId:user._id,weekOf:weekKey()},{$set:{...parsed,statsSnapshot:{entries:entries.length}}},{upsert:true,setDefaultsOnInsert:true});
      } catch (error) {
        console.error("Weekly insight generation failed for user", user._id);
      }
    }
  }, { timezone:"Asia/Kolkata" });
};
