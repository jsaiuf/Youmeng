import { useEffect, useRef, useState } from "react";
import { Send, Sparkles, Paperclip, X, Loader2 } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { uploadChatAttachment } from "@/api/chat";
import { useChatStore } from "@/store/chatStore";
import { AgentMessageContent } from "./agent/AgentMessageContent";

interface PendingFile {
  id: string;
  file: File;
}

export function ChatInterface() {
  const messages = useChatStore((s) => s.messages);
  const streaming = useChatStore((s) => s.streaming);
  const streamError = useChatStore((s) => s.streamError);
  const activeThreadId = useChatStore((s) => s.activeThreadId);
  const isDraftChat = useChatStore((s) => s.isDraftChat);
  const sendMessage = useChatStore((s) => s.sendMessage);

  const [input, setInput] = useState("");
  const [pendingFiles, setPendingFiles] = useState<PendingFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const stickToBottomRef = useRef(true);

  const showWelcome = isDraftChat && messages.length === 0;

  useEffect(() => {
    if (stickToBottomRef.current && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streaming]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    stickToBottomRef.current =
      el.scrollHeight - el.scrollTop - el.clientHeight < 80;
  };

  const removePendingFile = (id: string) => {
    setPendingFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.length) return;
    const next: PendingFile[] = Array.from(files).map((file) => ({
      id: `${Date.now()}-${file.name}`,
      file,
    }));
    setPendingFiles((prev) => [...prev, ...next]);
    e.target.value = "";
  };

  const resolveFileIds = async (): Promise<number[]> => {
    if (!pendingFiles.length) return [];
    setUploading(true);
    const ids: number[] = [];
    try {
      for (const { file } of pendingFiles) {
        const id = await uploadChatAttachment(file);
        ids.push(id);
      }
      setPendingFiles([]);
      return ids;
    } catch {
      toast.info("文件上传接口尚未接入，将仅发送文字消息");
      setPendingFiles([]);
      return [];
    } finally {
      setUploading(false);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || streaming || uploading) return;
    const text = input;
    setInput("");
    const fileIds = await resolveFileIds();
    await sendMessage(text, fileIds.length ? fileIds : undefined);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex min-h-0 min-w-0 flex-1 flex-col bg-gradient-to-b from-transparent to-blue-50/20"
    >
      <motion.div
        ref={scrollRef}
        onScroll={handleScroll}
        className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4 py-6 md:px-8"
      >
        {showWelcome && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center min-h-[50vh] text-center px-4"
          >
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-blue-500/25 mb-6">
              <Sparkles className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl md:text-3xl font-semibold text-slate-800 mb-2">
              有什么可以帮您的？
            </h1>
            <p className="text-slate-500 text-sm max-w-md">
              我是小梦，游梦的智能旅行助手。描述您的旅行想法，我会为您规划行程。
            </p>
          </motion.div>
        )}

        <div className="space-y-0">
          {messages.map((message, index) => {
            const isUser = message.role === "USER";
            const isEmptyAssistant =
              message.role === "ASSISTANT" &&
              !message.content &&
              !message.agentOutput &&
              streaming &&
              index === messages.length - 1;
            return (
              <div
                key={`${message.timestamp}-${index}`}
                className={`flex mb-6 ${isUser ? "justify-end" : "justify-start"}`}
              >
                {isUser ? (
                  <div className="max-w-[85%] md:max-w-xl bg-gradient-to-br from-blue-500 to-cyan-600 text-white px-5 py-3 rounded-3xl rounded-tr-md shadow-lg shadow-blue-500/20 text-[15px] leading-[1.75] whitespace-pre-wrap">
                    {message.content}
                  </div>
                ) : (
                  <div className="max-w-[85%] md:max-w-2xl bg-white/70 backdrop-blur-sm px-5 py-3 rounded-3xl rounded-tl-md shadow-md border border-black/5">
                    {isEmptyAssistant ? (
                      <span className="inline-flex items-center gap-2 text-[15px] leading-[1.75] text-slate-500">
                        <span className="flex gap-1">
                          <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:0ms]" />
                          <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:150ms]" />
                          <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce [animation-delay:300ms]" />
                        </span>
                        正在思考…
                      </span>
                    ) : message.content || message.agentOutput ? (
                      <AgentMessageContent
                        content={message.content}
                        agentOutput={message.agentOutput}
                      />
                    ) : (
                      <span className="text-[15px] leading-[1.75] text-slate-500">（无内容）</span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {streamError && (
          <p className="text-center text-sm text-rose-600 mt-2">{streamError}</p>
        )}
      </motion.div>

      <div className="shrink-0 border-t border-black/5 bg-white/50 backdrop-blur-md p-4 md:p-6">
        <div className="max-w-3xl mx-auto">
          <div className="relative bg-white rounded-3xl shadow-lg border border-black/5 overflow-hidden transition-all focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:shadow-xl">
            {pendingFiles.length > 0 && (
              <div className="px-4 pt-3 pb-2 border-b border-black/5 flex flex-wrap gap-2">
                {pendingFiles.map(({ id, file }) => (
                  <span
                    key={id}
                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-xs max-w-[200px]"
                  >
                    <span className="truncate">{file.name}</span>
                    <button
                      type="button"
                      onClick={() => removePendingFile(id)}
                      className="p-0.5 hover:bg-slate-200 rounded-full"
                      aria-label="移除附件"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="flex items-end gap-2 p-3">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                className="hidden"
                onChange={handleFilePick}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={streaming || uploading}
                className="p-2.5 hover:bg-slate-100 rounded-xl transition-colors shrink-0 disabled:opacity-40"
                title="上传文件（接口预留）"
              >
                <Paperclip className="w-5 h-5 text-slate-500" />
              </button>

              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void handleSend();
                  }
                }}
                placeholder={
                  activeThreadId ? "继续对话…" : "描述您的旅行计划，开始新对话…"
                }
                rows={1}
                disabled={streaming}
                className="flex-1 resize-none outline-none bg-transparent max-h-32 py-2.5 text-slate-800 placeholder:text-slate-400 disabled:opacity-60"
              />

              <button
                type="button"
                onClick={() => void handleSend()}
                disabled={!input.trim() || streaming || uploading}
                className="p-3 bg-gradient-to-br from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 disabled:from-slate-300 disabled:to-slate-400 text-white rounded-2xl transition-all hover:scale-105 disabled:hover:scale-100 shadow-lg disabled:shadow-none shrink-0"
              >
                {streaming || uploading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Send className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>
          <p className="text-center text-xs text-slate-400 mt-2">
            按 Enter 发送，Shift + Enter 换行
          </p>
        </div>
      </div>
    </motion.div>
  );
}
