import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { validateEnv } from "./Config/env.js";
import connectToDb from "./Db/Db.js";
import authRoutes from "./Routes/authRoutes/authRoutes.js";
import entryRoutes from "./Routes/entryRoutes/entryRoutes.js";
import errorHandler from "./Middleware/errorHandler.middleware.js";
import cookieParser from "cookie-parser";
import correlationRoutes from "./Routes/correlationRoutes/correlationRoutes.js";
import userRoutes from "./Routes/userRoutes/userRoutes.js";
import aiRoutes from "./Routes/aiRoutes/aiRoutes.js";
import feedRoutes from "./Routes/feedRoutes/feedRoutes.js";
import { startWeeklyInsightScheduler } from "./Scheduler/weeklyInsightScheduler.js";

dotenv.config();
validateEnv();

const PORT = process.env.PORT || 6969;
const app = express();
app.set("trust proxy", 1);

app.use(express.json()); //parse the incoming requested JSON
app.use(cookieParser());

app.use(
  cors({
    origin: (origin, callback) => {
      const allowedOrigins = [
        "http://localhost:5173",
        "https://drift-one-self.vercel.app",
        process.env.CLIENT_URL,
      ].filter((value): value is string => Boolean(value));
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error("Origin not allowed by CORS"));
    },
    credentials: true,
  }),
);

app.get("/", (req, res) => {
  res.send("Server is running 🚀");
});

//auth Routes
app.use("/api/auth", authRoutes);

//Entry Routes
app.use("/api/entries", entryRoutes);
app.use("/api/correlations", correlationRoutes);
app.use("/api/users", userRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/feed", feedRoutes);

//error handler
app.use(errorHandler);

const startServer = async () => {
  await connectToDb();
  startWeeklyInsightScheduler();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer().catch((error: unknown) => {
  console.error("Server startup failed", error);
  process.exitCode = 1;
});

export default app;
