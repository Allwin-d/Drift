import { useQuery } from "@tanstack/react-query";
import type { ReactElement } from "react";
import { Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import api from "../../api/axios";

const timeBuckets = ["Early Morning", "Morning", "Afternoon", "Evening", "Night", "Late Night"];
const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const Correlations = () => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["correlations", "summary"],
    queryFn: async () => (await api.get("/api/correlations/summary")).data.data,
  });
  if (isLoading) {
    return (
      <main className="min-h-full w-full bg-[#020617]">
        <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
          <p className="text-lg text-yellow-500">Loading correlations…</p>
        </div>
      </main>
    );
  }
  if (isError || !data) {
    return (
      <main className="min-h-full w-full bg-[#020617]">
        <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
          <p className="rounded-xl border-2 border-dashed border-gray-600 p-6 text-center text-gray-300">Could not load correlations.</p>
        </div>
      </main>
    );
  }

  const weather = (data.weather ?? []).map((item: { _id: string; averageMood: number; count: number }) => ({ name: item._id, mood: Number(item.averageMood.toFixed(2)), count: item.count }));
  const timeMap = new Map((data.timeOfDay ?? []).map((item: { _id: string; averageMood: number; count: number }) => [item._id, item]));
  const timeData = timeBuckets.map((name) => { const item = timeMap.get(name) as { averageMood: number; count: number } | undefined; return { name, mood: item ? Number(item.averageMood.toFixed(2)) : 0, count: item?.count ?? 0 }; });
  const dayMap = new Map((data.dayOfWeek ?? []).map((item: { _id: number; averageMood: number; count: number }) => [item._id, item]));
  const dayData = days.map((name, index) => { const item = dayMap.get(index === 0 ? 1 : index + 1) as { averageMood: number; count: number } | undefined; return { name, mood: item ? Number(item.averageMood.toFixed(2)) : 0, count: item?.count ?? 0 }; });
  const locationData = (data.locationType ?? []).map((item: { _id: string; averageMood: number; count: number }) => ({ name: item._id, mood: Number(item.averageMood.toFixed(2)), count: item.count }));
  const trend = (data.trend ?? []).map((item: { date: string; mood: number }) => ({ date: item.date, mood: item.mood }));

  return (
    <main className="min-h-full w-full bg-[#020617] text-white">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <div>
          <p className="text-lg text-yellow-500 sm:text-2xl">Patterns from your entries</p>
          <h1 className="text-2xl font-bold text-yellow-50 sm:text-3xl">Correlations</h1>
        </div>
        {weather.length === 0 && timeData.every((item) => item.count === 0) && (
          <p className="rounded-xl border-2 border-dashed border-gray-600 p-5 text-center text-gray-300">Not enough entries yet to show correlations.</p>
        )}
        <section className="grid gap-4 lg:grid-cols-2">
          <ChartCard title="Mood vs Weather"><BarChart data={weather}><CartesianGrid strokeDasharray="3 3" stroke="#d7d3c7" /><XAxis dataKey="name" tick={{ fill:"#475569", fontSize:12 }} /><YAxis domain={[0,5]} tick={{ fill:"#475569" }} /><Tooltip /><Legend /><Bar dataKey="mood" fill="#d97706" radius={[4,4,0,0]} /></BarChart></ChartCard>
          <ChartCard title="Mood vs Time of Day"><BarChart data={timeData}><CartesianGrid strokeDasharray="3 3" stroke="#d7d3c7" /><XAxis dataKey="name" tick={{ fill:"#475569", fontSize:11 }} /><YAxis domain={[0,5]} tick={{ fill:"#475569" }} /><Tooltip /><Legend /><Bar dataKey="mood" fill="#65a30d" radius={[4,4,0,0]} /></BarChart></ChartCard>
          <ChartCard title="Mood by Day"><BarChart data={dayData}><CartesianGrid strokeDasharray="3 3" stroke="#d7d3c7" /><XAxis dataKey="name" tick={{ fill:"#475569", fontSize:11 }} /><YAxis domain={[0,5]} tick={{ fill:"#475569" }} /><Tooltip /><Legend /><Bar dataKey="mood" fill="#0369a1" radius={[4,4,0,0]} /></BarChart></ChartCard>
          <ChartCard title="Mood vs Location Type"><BarChart data={locationData}><CartesianGrid strokeDasharray="3 3" stroke="#d7d3c7" /><XAxis dataKey="name" tick={{ fill:"#475569", fontSize:11 }} /><YAxis domain={[0,5]} tick={{ fill:"#475569" }} /><Tooltip /><Legend /><Bar dataKey="mood" fill="#7c3aed" radius={[4,4,0,0]} /></BarChart></ChartCard>
        </section>
        <ChartCard title="Rolling Mood Trend" wide>
          <LineChart data={trend}><CartesianGrid strokeDasharray="3 3" stroke="#d7d3c7" /><XAxis dataKey="date" tick={{ fill:"#475569", fontSize:11 }} /><YAxis domain={[0,5]} tick={{ fill:"#475569" }} /><Tooltip /><Line type="monotone" dataKey="mood" stroke="#ea580c" strokeWidth={3} dot={{ fill:"#ea580c" }} /></LineChart>
        </ChartCard>
      </div>
    </main>
  );
};

const ChartCard = ({ title, children, wide=false }: { title: string; children: ReactElement; wide?: boolean }) => (
  <section className={`rounded-xl bg-yellow-50 p-4 shadow-lg text-slate-900 ${wide ? "lg:col-span-2" : ""}`}>
    <h2 className="mb-3 text-base font-bold tracking-wide text-slate-900">{title}</h2>
    <div className="h-72"><ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer></div>
  </section>
);

export default Correlations;
