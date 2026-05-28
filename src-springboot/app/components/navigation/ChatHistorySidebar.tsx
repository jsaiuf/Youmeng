import { MessageSquare, Plus, Search } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useChatStore } from "@/store/chatStore";

export function ChatHistorySidebar() {
  const threads = useChatStore((s) => s.threads);
  const activeThreadId = useChatStore((s) => s.activeThreadId);
  const isDraftChat = useChatStore((s) => s.isDraftChat);
  const highlightedThreadIds = useChatStore((s) => s.highlightedThreadIds);
  const searchKeyword = useChatStore((s) => s.searchKeyword);
  const selectThread = useChatStore((s) => s.selectThread);
  const setSearchKeyword = useChatStore((s) => s.setSearchKeyword);
  const clearHighlight = useChatStore((s) => s.clearHighlight);

  const filtered = searchKeyword.trim()
    ? threads.filter((t) =>
        t.title.toLowerCase().includes(searchKeyword.trim().toLowerCase())
      )
    : threads;

  return (
    <motion.aside
      initial={{ x: -280, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ delay: 0.15 }}
      className="w-[280px] bg-white/60 backdrop-blur-md border-r border-black/5 flex flex-col shrink-0"
    >
      <motion.div layout className="p-4 border-b border-black/5 space-y-3">
        <button
          type="button"
          onClick={() => selectThread(null)}
          className={`w-full py-3 px-4 rounded-2xl font-medium transition-all shadow-lg hover:shadow-xl hover:scale-[1.02] flex items-center justify-center gap-2 ${
            isDraftChat && !activeThreadId
              ? "bg-gradient-to-r from-blue-600 to-cyan-700 text-white ring-2 ring-blue-300"
              : "bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white"
          }`}
        >
          <Plus className="w-5 h-5" />
          新建对话
        </button>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            placeholder="搜索对话…"
            className="w-full pl-10 pr-3 py-2 bg-white/60 hover:bg-white/80 focus:bg-white border border-black/5 rounded-xl outline-none text-sm transition-all focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </motion.div>

      <div className="flex-1 overflow-y-auto p-3 space-y-1">
        <AnimatePresence mode="popLayout">
          {filtered.map((chat) => {
            const isActive = activeThreadId === chat.threadId;
            const isNew = highlightedThreadIds.includes(chat.threadId);

            return (
              <motion.button
                key={chat.threadId}
                type="button"
                layout
                initial={isNew ? { opacity: 0, x: -24, scale: 0.96 } : false}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                transition={
                  isNew
                    ? { type: "spring", stiffness: 380, damping: 28 }
                    : { duration: 0.2 }
                }
                onAnimationComplete={() => {
                  if (isNew) clearHighlight(chat.threadId);
                }}
                onClick={() => selectThread(chat.threadId)}
                className={`group relative w-full text-left p-3 rounded-2xl cursor-pointer transition-colors ${
                  isActive
                    ? "bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-200 shadow-md"
                    : "hover:bg-white/80 border border-transparent"
                } ${isNew ? "ring-2 ring-cyan-400/50" : ""}`}
              >
                <div className="flex items-start gap-3">
                  <motion.div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      isActive
                        ? "bg-gradient-to-br from-blue-500 to-cyan-600 shadow-lg shadow-blue-500/30"
                        : "bg-slate-100 group-hover:bg-blue-100"
                    }`}
                    animate={isNew ? { scale: [1, 1.08, 1] } : {}}
                    transition={{ duration: 0.5 }}
                  >
                    <MessageSquare
                      className={`w-4 h-4 ${isActive ? "text-white" : "text-slate-600 group-hover:text-blue-600"}`}
                    />
                  </motion.div>

                  <div className="flex-1 min-w-0">
                    <h4
                      className={`font-medium text-sm truncate ${
                        isActive ? "text-blue-900" : "text-slate-800"
                      }`}
                    >
                      {chat.title || "新对话"}
                    </h4>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </AnimatePresence>

        {filtered.length === 0 && (
          <p className="text-xs text-slate-400 text-center py-8 px-2">
            {searchKeyword ? "没有匹配的对话" : "发送第一条消息即可开始新对话"}
          </p>
        )}
      </div>

      <div className="p-4 border-t border-black/5 bg-white/40">
        <div className="text-xs text-slate-500 text-center">
          共 {threads.length} 个对话（当前页面）
        </div>
      </div>
    </motion.aside>
  );
}
