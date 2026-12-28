import { findDay, findMonth, sessionRange } from "../../utils/utilityFunctions";
import NewEntryButton from "../../components/NewEntryButton/NewEntryButton";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { fetchUserEntries } from "../../services/fetchUserEntriesService";
import { RECENT_ENTRIES } from "../../constants/constantVariables";
import EntryRow from "../../components/EntryRow/EntryRow";
import MapView from "../../components/MapView/MapView";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { useEffect, useRef } from "react";

const Dashboard = () => {
  const navigate = useNavigate();
  const date = new Date();
  const currentDate = date.getDate();
  const month = date.getMonth();
  const day = date.getDay();
  const hour = date.getHours();

  const recentLimit = 5;
  const mapLimit = 100;

  const {
    data: recentData,
    isLoading: isRecentLoading,
    isError: isRecentError,
    refetch: refetchRecent,
  } = useQuery({
    queryKey: ["userEntries", "recent", recentLimit],
    queryFn: () => fetchUserEntries({ limit: recentLimit }),
  });
  const {
    data: mapData,
    isLoading: isMapLoading,
    isError: isMapError,
    refetch: refetchMap,
  } = useQuery({
    queryKey: ["userEntries", "map", mapLimit],
    queryFn: () => fetchUserEntries({ limit: mapLimit }),
  });
  const { data: streakData } = useQuery({
    queryKey: ["streak"],
    queryFn: async () => (await api.get("/api/entries/streak")).data.data as {
      current: number;
      longest: number;
      today: boolean;
    },
  });
  const { data: onThisDayData } = useQuery({
    queryKey: ["entries", "on-this-day"],
    queryFn: async () => (await api.get("/api/entries/on-this-day")).data.data as Array<{
      _id: string;
      content: string;
      placeName?: string;
      createdAt: string;
    }>,
  });
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const feed = useInfiniteQuery({
    queryKey: ["activity-feed"],
    queryFn: async ({ pageParam }: { pageParam?: string }) => {
      const response = await api.get("/api/feed", { params: { limit: 10, ...(pageParam ? { cursor: pageParam } : {}) } });
      return response.data as { data: Array<{ type:string; createdAt:string; _id:string; entry?:{ _id:string; content:string }; title?:string }>; nextCursor: string | null };
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });

  useEffect(() => {
    const node = loadMoreRef.current;
    if (!node) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting && feed.hasNextPage && !feed.isFetchingNextPage) feed.fetchNextPage();
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [feed.hasNextPage, feed.isFetchingNextPage, feed.fetchNextPage]);

  return (
    <div className="min-h-screen w-full bg-[#020617] text-white">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-3 py-5 sm:gap-6 sm:px-6 sm:py-7 lg:px-8">
        <div className="flex items-end justify-between gap-3">
          <div>
            <div className="text-sm text-yellow-50 sm:text-lg">
              <p>Good {sessionRange(hour)}</p>
            </div>

            <p className="mt-1 text-xs text-gray-400 sm:text-lg">
              {findDay(day)}, {currentDate} {findMonth(month)}
            </p>
          </div>

          <NewEntryButton />
        </div>

        {/* Streak and Map preview section */}
        <div className="grid gap-4 md:grid-cols-[minmax(220px,.8fr)_minmax(320px,1.8fr)]">
          <section className="flex min-h-52 flex-col rounded-xl bg-yellow-50 p-5 text-slate-900 shadow-lg sm:min-h-64">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-slate-500">Streak</p>
            <div className="flex flex-1 items-center gap-5">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-yellow-500 bg-yellow-100 text-3xl font-bold text-yellow-700">
                {streakData?.current ?? "—"}
              </div>
              <div>
                <p className="text-lg font-bold">Day streak</p>
                <p className="mt-1 text-sm text-slate-500">Best: {streakData?.longest ?? "—"} days</p>
                <p className="mt-2 text-xs font-medium text-orange-700">{streakData?.today ? "Logged today" : "Keep the streak going"}</p>
              </div>
            </div>
          </section>

          <section className="min-h-64 overflow-hidden rounded-xl border border-slate-700 bg-[#111722] shadow-lg">
            <div className="flex items-center justify-between border-b border-slate-700 px-4 py-3">
              <p className="text-sm font-bold text-yellow-50">Map Preview</p>
              <button
                type="button"
                onClick={() => navigate("/map")}
                className="text-xs font-semibold text-orange-400 transition-colors hover:text-orange-300"
              >
                Open map →
              </button>
            </div>
            <div className="h-56 sm:h-64">
              {isMapLoading ? (
                <div className="flex h-full items-center justify-center">
                  Loading map...
                </div>
              ) : isMapError ? (
                <div className="flex h-full flex-col items-center justify-center gap-2">
                  <p>Could not load map.</p>
                  <button type="button" onClick={() => refetchMap()}>
                    Retry
                  </button>
                </div>
              ) : (
                <MapView
                  entries={mapData?.data ?? []}
                  interactive={false}
                  className="h-full w-full"
                />
              )}
            </div>
          </section>
        </div>

        {!!onThisDayData?.length && (
          <section>
            <h2 className="mb-3 text-sm font-bold uppercase tracking-[0.18em] text-yellow-500">On This Day</h2>
            <div className="grid gap-3 md:grid-cols-2">
              {onThisDayData.slice(0,4).map((memory) => (
                <button key={memory._id} type="button" onClick={()=>navigate(`/entryDetail/${memory._id}`)} className="rounded-xl bg-yellow-50 p-4 text-left text-slate-900 shadow-lg hover:bg-yellow-100">
                  <p className="text-xs text-slate-500">{new Date(memory.createdAt).toLocaleDateString()}</p>
                  <p className="mt-2 font-bold line-clamp-2">{memory.content}</p>
                  {memory.placeName && <p className="mt-2 text-xs text-orange-700">{memory.placeName}</p>}
                </button>
              ))}
            </div>
          </section>
        )}

        <section>
          <h2 className="mb-3 text-sm font-bold uppercase tracking-[0.18em] text-yellow-500">Activity</h2>
          <div className="space-y-3">
            {feed.data?.pages.flatMap((page) => page.data).map((item) => item.entry ? (
              <button key={item._id} type="button" onClick={()=>navigate(`/entryDetail/${item.entry?._id}`)} className="flex w-full items-start gap-3 rounded-xl bg-yellow-50 p-4 text-left text-slate-900 shadow-lg">
                <span className="rounded-full bg-orange-100 px-2 py-1 text-xs font-bold text-orange-700">Entry</span>
                <span className="min-w-0 flex-1"><span className="line-clamp-2 font-semibold">{item.entry.content}</span><span className="mt-1 block text-xs text-slate-500">{new Date(item.createdAt).toLocaleString()}</span></span>
              </button>
            ) : (
              <div key={item._id} className="flex items-start gap-3 rounded-xl border border-yellow-500/40 bg-blue-950 p-4 text-yellow-50">
                <span className="rounded-full bg-yellow-500 px-2 py-1 text-xs font-bold text-black">Milestone</span>
                <span className="min-w-0 flex-1"><span className="font-semibold">{item.title}</span><span className="mt-1 block text-xs text-gray-400">{new Date(item.createdAt).toLocaleString()}</span></span>
              </div>
            ))}
            {feed.isLoading && <p className="text-gray-400">Loading activity…</p>}
            <div ref={loadMoreRef} className="h-2" />
            {feed.isFetchingNextPage && <p className="text-gray-400">Loading more…</p>}
          </div>
        </section>

        {/* Recent entries section */}
        <div className="flex w-full flex-col gap-4 py-2">
          <div className="flex flex-row items-center justify-between">
            <p>{RECENT_ENTRIES}</p>
            <button
              type="button"
              onClick={() => navigate("/entries")}
              className="shrink-0 text-xs font-semibold text-orange-600 transition-colors hover:text-orange-700"
            >
              View All →
            </button>
          </div>
          <div className="flex flex-col gap-4">
            {isRecentLoading ? (
              <p className="text-gray-400">Loading recent entries...</p>
            ) : isRecentError ? (
              <div className="flex items-center gap-4 text-gray-400">
                <p>Could not load recent entries.</p>
                <button
                  type="button"
                  onClick={() => refetchRecent()}
                  className="text-orange-500 hover:text-orange-400"
                >
                  Retry
                </button>
              </div>
            ) : recentData?.data.length ? (
              recentData.data.map((entry, id) => (
                <EntryRow key={entry._id} entry={entry} id={id} />
              ))
            ) : (
              <p className="text-gray-400">No entries yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
