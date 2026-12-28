import { PiFireBold } from "react-icons/pi";
import {
  CORELATIONS,
  DASHBOARD,
  ENTRIES,
  INSIGHTS,
  LOG_OUT,
  MAP,
} from "../constants/constantVariables";
import AppTitle from "./AppTitle/AppTitle";
import { NavLink, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { LOGOUT_API } from "../url/url";
import toast from "react-hot-toast";
import { queryClient } from "../lib/queryClient";
import { useQuery } from "@tanstack/react-query";

const Navbar = () => {
  const navigate = useNavigate();
  const { data: streakData } = useQuery({
    queryKey: ["streak"],
    queryFn: async () => (await api.get("/api/entries/streak")).data.data as { current: number; longest: number },
  });

  const handleLogout = async () => {
    try {
      const response = await api.post(LOGOUT_API);
      console.log("Logout Response : ", response);
    } catch (error: unknown) {
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error("Something went wrong");
      }
    } finally {
      localStorage.removeItem("token");
      queryClient.clear();
      navigate("/");
    }
  };

  return (
    <nav className="sticky top-0 z-[1000] w-full border-b border-blue-900/70 bg-blue-950/95 text-gray-400 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-3 py-3 sm:px-6 lg:px-8">
        <AppTitle />
        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1.5 rounded-full border border-yellow-500/30 px-3 py-1.5 text-xs text-yellow-400 md:flex">
            <PiFireBold />
            <span>{streakData ? `${streakData.current} day` : "Streak"}</span>
          </div>
          <NavLink to="/profile" className="rounded-full px-3 py-1.5 text-sm text-slate-300 hover:bg-blue-900 hover:text-yellow-400">Profile</NavLink>
          <button
            className="rounded-full border border-white/25 px-3 py-1.5 text-sm text-white transition hover:border-yellow-400 hover:text-yellow-400"
            onClick={handleLogout}
          >
            {LOG_OUT}
          </button>
        </div>
      </div>
      <div className="border-t border-blue-900/60">
        <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-2 py-2 text-sm sm:px-6 lg:px-8">
          {[
            ["/dashboard", DASHBOARD],
            ["/entries", ENTRIES],
            ["/map", MAP],
            ["/correlations", CORELATIONS],
            ["/insights", INSIGHTS],
          ].map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `shrink-0 rounded-md px-3 py-2 transition ${isActive ? "bg-yellow-500 text-black font-semibold" : "hover:bg-blue-900 hover:text-yellow-400"}`
              }
            >
              {label}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
