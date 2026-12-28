import { useQuery } from "@tanstack/react-query";
import MapView from "../../components/MapView/MapView";
import { fetchUserEntries } from "../../services/fetchUserEntriesService";
import { useState } from "react";
import api from "../../api/axios";

const MAP_ENTRIES_LIMIT = 100;

const MapPage = () => {
  const moods = [1, 2, 3, 4, 5];
  const [moodvalue, setMoodValue] = useState<null | number>(null);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [tag, setTag] = useState("");
  const tagsQuery = useQuery({
    queryKey:["entry-tags"],
    queryFn: async () => (await api.get("/api/entries/tags")).data.data as string[],
  });
  const { data, isLoading, isError, isFetching, refetch } = useQuery({
    queryKey: ["userEntries", "map", MAP_ENTRIES_LIMIT, moodvalue, from, to, tag],
    queryFn: () =>
      fetchUserEntries({ limit: MAP_ENTRIES_LIMIT, mood: moodvalue, from, to, tag }),
    placeholderData: (previousData) => previousData,
  });

  const resetFilters = () => {
    setMoodValue(null);
    setFrom("");
    setTo("");
    setTag("");
  };

  return (
    <div className="flex w-full flex-col bg-[#020617]">
      <div className="grid shrink-0 grid-cols-2 gap-3 border-b border-slate-800 p-3 text-white sm:grid-cols-[auto_auto_auto_auto] sm:items-end sm:px-6">
        <div className="col-span-2 sm:col-span-1">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">Mood</p>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {moods.map((mood) => (
              <button key={mood} type="button" aria-pressed={moodvalue === mood} className={`min-w-9 rounded-md px-2 py-2 ${moodvalue === mood ? "bg-yellow-500 text-black" : "bg-slate-800"}`} onClick={() => setMoodValue(moodvalue === mood ? null : mood)}>{mood}</button>
            ))}
            <button type="button" onClick={() => setMoodValue(null)} className="rounded-md bg-slate-800 px-3 py-2">All</button>
          </div>
        </div>
        <label className="text-xs text-slate-400">From<input type="date" value={from} onChange={(event) => setFrom(event.target.value)} className="mt-1 block w-full rounded-md border border-slate-700 bg-slate-900 p-2 text-white" /></label>
        <label className="text-xs text-slate-400">To<input type="date" value={to} onChange={(event) => setTo(event.target.value)} className="mt-1 block w-full rounded-md border border-slate-700 bg-slate-900 p-2 text-white" /></label>
        <label className="col-span-2 text-xs text-slate-400 sm:col-span-1">Tag<input list="map-tag-options" value={tag} onChange={(event) => setTag(event.target.value)} className="mt-1 block w-full rounded-md border border-slate-700 bg-slate-900 p-2 text-white" /><datalist id="map-tag-options">{(tagsQuery.data ?? []).map((item)=><option key={item} value={item} />)}</datalist></label>
        <div className="col-span-2 flex items-center justify-between gap-3 sm:col-span-4">
          <button type="button" onClick={resetFilters} className="rounded-md border border-slate-600 px-4 py-2 text-sm">Reset</button>
          <div className="flex items-center gap-3 text-xs text-slate-300">
            {isFetching && <span className="text-amber-300">Updating…</span>}
            <span>{data?.data?.length ?? 0} entries</span>
          </div>
        </div>
      </div>

      <div className="relative h-[68dvh] min-h-[520px] w-full overflow-hidden sm:h-[72dvh] sm:min-h-[600px]">
        {isLoading ? (
          <div className="flex h-full items-center justify-center text-yellow-50">
            Loading map entries...
          </div>
        ) : isError ? (
          <div className="flex h-full flex-col items-center justify-center gap-4 text-yellow-50">
            <p>Could not load map entries.</p>
            <button
              type="button"
              onClick={() => refetch()}
              className="rounded-md bg-yellow-500 px-4 py-2 font-semibold text-black"
            >
              Retry
            </button>
          </div>
        ) : (
          <MapView
            entries={data?.data ?? []}
            showLayerToggle
            onResetFilters={resetFilters}
            className="h-full w-full"
          />
        )}
      </div>
    </div>
  );
};

export default MapPage;
