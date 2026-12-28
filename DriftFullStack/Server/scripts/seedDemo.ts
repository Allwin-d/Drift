import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import User from "../src/Models/UserModel/User.js";
import Entry from "../src/Models/EntrySchema/Entry.js";

const mongoUrl = process.env.MONGO_DB_CREDENTIALS ?? process.env.MONGODB_URI;

const run = async () => {
  if (!mongoUrl) throw new Error("MONGO_DB_CREDENTIALS or MONGODB_URI is required");
  await mongoose.connect(mongoUrl);
  const email = process.env.DEMO_USER_EMAIL ?? "demo@drift.local";
  const password = process.env.DEMO_USER_PASSWORD ?? "DriftDemo123!";
  let user = await User.findOne({ email });
  if (!user) user = await User.create({ name:"Drift Demo", email, passwordHash: await bcrypt.hash(password,10) });
  await Entry.deleteMany({ userId:user._id, tags:"demo-seed" });

  const conditions = ["Clear","Clouds","Rain","Mist"];
  const places = ["Bengaluru, Karnataka","Chennai, Tamil Nadu","Mysuru, Karnataka","Pondicherry, Tamil Nadu"];
  const timeOfDay = ["Early Morning","Morning","Afternoon","Evening","Night","Late Night"];
  const entries = [];
  for (let index=0; index<100; index += 1) {
    const createdAt = new Date(Date.now() - (index * 19 + (index % 7)) * 86400000 / 20);
    entries.push({
      userId:user._id,
      content:`Seed journal entry ${index + 1}`,
      mood:(index % 5) + 1,
      location:{ type:"Point", coordinates:[78.0 + (index % 20) / 100, 12.8 + (index % 15) / 100] },
      placeName:places[index % places.length],
      weather:{ tempC:18 + (index % 18), condition:conditions[index % conditions.length], icon:"01d" },
      timeOfDay:timeOfDay[index % timeOfDay.length],
      locationType:["Home","Travel","Outdoors"][index % 3],
      tags:["demo-seed", ["reflection","outdoors","work","friends"][index % 4]],
      createdAt,
    });
  }
  await Entry.insertMany(entries);
  console.log(`Seeded 100 entries for ${email}`);
  await mongoose.disconnect();
};

run().catch((error) => { console.error(error); process.exitCode=1; });
