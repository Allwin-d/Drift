import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";

const MainLayout = () => {
  return (
    <div className="flex min-h-dvh flex-col bg-[#020617]">
      <Navbar />
      <main className="min-h-0 flex-1">
        <Outlet />
      </main>
    </div>
  );
};

export default MainLayout;