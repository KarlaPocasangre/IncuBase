import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Menu } from "lucide-react";

import Sidebar from "../components/common/Sidebar";
import Topbar from "../components/common/Topbar";
import Footer from "../components/common/Footer";

function MainLayout() {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-[#EEF3F0]">
      <Sidebar
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <div className="relative flex h-screen min-w-0 flex-1 flex-col overflow-hidden">
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(true)}
          aria-label="Abrir menú"
          className="absolute left-4 top-5 z-30 flex h-10 w-10 items-center justify-center rounded-2xl border border-[#D8E7E1] bg-white text-[#063B34] shadow-sm transition hover:bg-[#F3F8F6] lg:hidden"
        >
          <Menu size={21} />
        </button>

        <div className="pl-16 lg:pl-0">
          <Topbar />
        </div>

        <main className="incubase-scroll flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden">
          <div className="flex-1 p-4 pt-5 sm:p-6">
            <Outlet />
          </div>

          <Footer />
        </main>
      </div>
    </div>
  );
}

export default MainLayout;
