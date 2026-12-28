import { BrowserRouter, Routes, Route } from "react-router-dom";
import { lazy, Suspense } from "react";
import Register from "./pages/Register/Register";
import Login from "./pages/Login/Login";
import Dashboard from "./pages/Dashboard/Dashboard";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import Entries from "./pages/Entries/Entries";
import NewEntry from "./pages/NewEntry/NewEntry";
import EntryDetail from "./pages/EntryDetail/EntryDetail";
import MainLayout from "./layouts/MainLayout";
import { queryClient } from "./lib/queryClient";
import Profile from "./pages/Profile/Profile";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

const Map = lazy(() => import("./pages/Map/Map"));
const Correlations = lazy(() => import("./pages/Correlations/Correlations"));
const Insights = lazy(() => import("./pages/Insights/Insights"));

const RouteFallback = () => <div className="p-6 text-slate-300">Loading…</div>;

export const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Toaster position="top-center" />
        <BrowserRouter>
          <Routes>
            <Route path="/register" element={<Register />}></Route>
            <Route path="/" element={<Login />}></Route>
            <Route element={<ProtectedRoute />}>
              <Route path="/entryDetail/:id" element={<EntryDetail />}></Route>
              <Route element={<MainLayout />}>
                <Route path="/entries" element={<Entries />}></Route>
                <Route path="/entries/new" element={<NewEntry />}></Route>
                <Route path="/dashboard" element={<Dashboard />}></Route>
                <Route path="/map" element={<Suspense fallback={<RouteFallback />}><Map /></Suspense>}></Route>
                <Route path="/correlations" element={<Suspense fallback={<RouteFallback />}><Correlations /></Suspense>}></Route>
                <Route path="/profile" element={<Profile />}></Route>
                <Route path="/insights" element={<Suspense fallback={<RouteFallback />}><Insights /></Suspense>}></Route>
              </Route>
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
};
