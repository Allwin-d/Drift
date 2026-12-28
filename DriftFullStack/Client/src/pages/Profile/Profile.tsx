import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import api from "../../api/axios";

const Profile = () => {
  const queryClient = useQueryClient();
  const { data } = useQuery({ queryKey:["user","me"], queryFn: async () => (await api.get("/api/users/me")).data.data });
  const [name, setName] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  useEffect(() => {
    if (data?.name) setName(data.name);
  }, [data?.name]);
  const mutation = useMutation({
    mutationFn: (payload: object) => api.patch("/api/users/me", payload),
    onSuccess: () => { toast.success("Account updated"); queryClient.invalidateQueries({ queryKey:["user","me"] }); setCurrentPassword(""); setNewPassword(""); },
    onError: () => toast.error("Could not update account"),
  });
  return (
    <main className="min-h-full w-full bg-[#020617] text-white">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <div>
          <p className="text-lg text-yellow-500 sm:text-2xl">Account details</p>
          <h1 className="text-2xl font-bold text-yellow-50 sm:text-3xl">Profile</h1>
        </div>

        {data?.email && <p className="text-sm tracking-wide text-gray-400">{data.email}</p>}

        <form className="space-y-5 rounded-xl bg-yellow-50 p-5 text-slate-900 shadow-lg sm:p-6" onSubmit={(event) => { event.preventDefault(); mutation.mutate({ name: name || data?.name, ...(newPassword ? { currentPassword, newPassword } : {}) }); }}>
          <div>
            <label htmlFor="profile-name" className="mb-2 block text-sm font-bold">Name</label>
            <input id="profile-name" className="block w-full rounded-md border border-slate-300 bg-white px-3 py-3 text-slate-900 outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-300" value={name} onChange={(event)=>setName(event.target.value)} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="current-password" className="mb-2 block text-sm font-bold">Current password</label>
              <input id="current-password" type="password" autoComplete="current-password" className="block w-full rounded-md border border-slate-300 bg-white px-3 py-3 text-slate-900 outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-300" value={currentPassword} onChange={(event)=>setCurrentPassword(event.target.value)} />
            </div>
            <div>
              <label htmlFor="new-password" className="mb-2 block text-sm font-bold">New password</label>
              <input id="new-password" type="password" autoComplete="new-password" className="block w-full rounded-md border border-slate-300 bg-white px-3 py-3 text-slate-900 outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-300" value={newPassword} onChange={(event)=>setNewPassword(event.target.value)} />
            </div>
          </div>
          <button type="submit" disabled={mutation.isPending} className="rounded-md bg-yellow-500 px-5 py-3 text-sm font-bold tracking-wider text-black transition-colors hover:bg-yellow-400 disabled:cursor-not-allowed disabled:opacity-60">{mutation.isPending ? "Saving…" : "Save changes"}</button>
        </form>
      </div>
    </main>
  );
};

export default Profile;
