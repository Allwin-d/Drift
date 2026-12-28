import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../../api/axios";

type Insight = {
  _id: string;
  summary: string;
  themes?: string[];
  createdAt?: string;
};

const Insights = () => {
  const queryClient = useQueryClient();
  const history = useQuery({ queryKey:["insights","history"], queryFn: async () => (await api.get("/api/ai/insights")).data.data });
  const generate = useMutation({
    mutationFn: () => api.post("/api/ai/weekly-insight"),
    onSuccess: () => { toast.success("Insight ready"); queryClient.invalidateQueries({ queryKey:["insights","history"] }); },
    onError: () => toast.error("Could not generate insight"),
  });
  return (
    <main className="min-h-full w-full bg-[#020617] text-white">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-lg text-yellow-500 sm:text-2xl">Your journal reflections</p>
            <h1 className="text-2xl font-bold text-yellow-50 sm:text-3xl">Weekly Insights</h1>
          </div>
          <button disabled={generate.isPending} onClick={()=>generate.mutate()} className="rounded-md bg-yellow-500 px-5 py-3 text-sm font-bold tracking-wider text-black transition-colors hover:bg-yellow-400 disabled:cursor-not-allowed disabled:opacity-60">
            {generate.isPending ? "Generating…" : "Generate Insight Now"}
          </button>
        </div>

        {generate.data?.data?.data && (
          <section className="rounded-xl bg-yellow-50 p-5 text-slate-900 shadow-lg">
            <h2 className="font-bold">Latest reflection</h2>
            <p className="mt-3 leading-7 text-slate-700">{generate.data.data.data.summary}</p>
          </section>
        )}

        {history.isLoading && <p className="text-gray-300">Loading insight history…</p>}
        {history.isError && <p className="rounded-xl border-2 border-dashed border-gray-600 p-5 text-center text-gray-300">Could not load insight history.</p>}
        {!history.isLoading && !history.isError && !(history.data ?? []).length && (
          <div className="rounded-xl border-2 border-dashed border-gray-600 p-10 text-center">
            <p className="text-xl text-yellow-50">No insights yet</p>
            <p className="mt-2 text-gray-400">Generate your first weekly reflection.</p>
          </div>
        )}
        <div className="space-y-4">
          {(history.data ?? []).map((item: Insight) => (
            <article key={item._id} className="rounded-xl bg-yellow-50 p-5 text-slate-900 shadow-lg">
              <p className="leading-7">{item.summary}</p>
              {item.themes?.length ? <p className="mt-3 text-sm font-medium text-orange-700">{item.themes.join(" · ")}</p> : null}
            </article>
          ))}
        </div>
      </div>
    </main>
  );
};

export default Insights;
