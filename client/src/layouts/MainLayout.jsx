import { useState } from "react";
import { Outlet } from "react-router-dom";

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

      <div className="flex h-screen min-w-0 flex-1 flex-col overflow-hidden">
        <Topbar onOpenMobileSidebar={() => setMobileSidebarOpen(true)} />

        <main className="incubase-scroll flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden">
          <div className="flex-1 p-4 sm:p-6">
            <Outlet />
          </div>

          <Footer />
        </main>
      </div>
    </div>
  );
}

export default MainLayout;
