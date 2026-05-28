import { ChatInterface } from "../components/chat/ChatInterface";
import { MapPanel } from "../components/map/MapPanel";

/**
 * 首页：左侧聊天与右侧地图预留区固定横向比例（约 7:3），长对话仅在左侧内部滚动，
 * 不挤压主布局。小屏隐藏侧栏，聊天占满宽。
 */
export function HomePage() {
  return (
    <div className="flex min-h-0 w-full min-w-0 flex-1">
      <section className="flex min-h-0 min-w-0 flex-[7] flex-col overflow-hidden">
        <ChatInterface />
      </section>
      <aside className="hidden min-h-0 min-w-0 shrink-0 flex-[3] flex-col overflow-hidden border-l border-black/5 bg-white/20 lg:flex">
        <MapPanel />
      </aside>
    </div>
  );
}
