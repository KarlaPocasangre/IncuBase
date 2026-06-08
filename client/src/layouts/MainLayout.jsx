import { useState } from "react";
import { Outlet } from "react-router-dom";
import { Menu } from "lucide-react";

import Sidebar from "../components/common/Sidebar";
import Topbar from "../components/common/Topbar";
import Footer from "../components/common/Footer";
import AlertBellDropdown from "../components/common/AlertBellDropdown";

function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="h-dvh overflow-hidden bg-[#EEF3F0]">
      {/* Overlay móvil */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-[2px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex h-dvh overflow-hidden">
        <Sidebar
          isMobileOpen={sidebarOpen}
          onCloseMobile={() => setSidebarOpen(false)}
        />

        <div className="flex h-dvh min-w-0 flex-1 flex-col overflow-hidden">
          {/* Barra móvil */}
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#D8E5DF] bg-white px-4 shadow-sm lg:hidden">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#CFE0DA] bg-[#F7FBF9] text-[#063B34] transition-all hover:bg-[#E7F2EE]"
                aria-label="Abrir menú"
              >
                <Menu size={22} />
              </button>

              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#063B34]">
                  IncuBase
                </p>
                <p className="truncate text-xs text-slate-500">
                  Playa Los Cóbanos
                </p>
              </div>
            </div>

            {/* Campanita móvil con panel flotante */}
            <AlertBellDropdown />
          </div>

          {/* Topbar normal en computadora */}
          <div className="hidden lg:block">
            <Topbar />
          </div>

          <main className="incubase-scroll flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden">
            <div className="min-w-0 flex-1 p-4 sm:p-5 lg:p-6">
              <Outlet />
            </div>

            <Footer />
          </main>
        </div>
      </div>
    </div>
  );
}

export default MainLayout;
