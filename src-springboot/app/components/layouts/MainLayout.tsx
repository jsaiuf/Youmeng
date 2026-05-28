import { Outlet, useLocation } from "react-router";
import { TopNavigation } from "../navigation/TopNavigation";
import { SideNavigation } from "../navigation/SideNavigation";
import { ChatHistorySidebar } from "../navigation/ChatHistorySidebar";

export function MainLayout() {
  const location = useLocation();
  const showChatHistory = location.pathname === "/app";

  return (
    <div className="h-screen w-screen overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-50">
      <TopNavigation />
      <div className="flex h-[calc(100vh-64px)]">
        <SideNavigation />
        {showChatHistory && <ChatHistorySidebar />}
        <main className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
