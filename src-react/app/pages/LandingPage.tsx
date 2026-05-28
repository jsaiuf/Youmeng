import { Link } from "react-router";
import { motion } from "motion/react";
import {
  Bot,
  MapPin,
  MessageSquare,
  Sparkles,
  Sun,
  Moon,
  Monitor,
  ArrowRight,
  Plane,
  Shield,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { useUserStore } from "@/store/userStore";
import { appPath } from "@/constants/paths";

function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex h-9 w-[5.5rem] rounded-full border border-slate-200/80 bg-white/80 dark:border-slate-600 dark:bg-slate-800/80" />
    );
  }

  const cycle = () => {
    if (theme === "light") setTheme("dark");
    else if (theme === "dark") setTheme("system");
    else setTheme("light");
  };

  const Icon = theme === "light" ? Sun : theme === "dark" ? Moon : Monitor;
  const label =
    theme === "light" ? "浅色" : theme === "dark" ? "深色" : `跟随系统 (${resolvedTheme === "dark" ? "深" : "浅"})`;

  return (
    <button
      type="button"
      onClick={cycle}
      title={`主题：${label}，点击切换`}
      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-slate-200/90 bg-white/90 px-3 text-xs font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800/90 dark:text-slate-200 dark:hover:bg-slate-700/90"
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden />
      <span className="max-sm:hidden">{label}</span>
    </button>
  );
}

export function LandingPage() {
  const userInfo = useUserStore((s) => s.userInfo);
  const isLoggedIn = Boolean(userInfo);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-cyan-50/30 text-slate-900 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 dark:text-slate-100">
      {/* 顶栏 */}
      <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/75 backdrop-blur-xl dark:border-slate-700/60 dark:bg-slate-950/75">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 via-cyan-500 to-blue-600 shadow-lg shadow-blue-500/25">
              <Plane className="h-4 w-4 text-white" aria-hidden />
            </div>
            <span className="bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-base font-semibold tracking-tight text-transparent dark:from-blue-400 dark:to-cyan-400">
              游梦旅游
            </span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex dark:text-slate-300">
            <a href="#features" className="transition hover:text-blue-600 dark:hover:text-cyan-400">
              产品能力
            </a>
            <a href="#agent" className="transition hover:text-blue-600 dark:hover:text-cyan-400">
              AI 助手
            </a>
            <a href="#cta" className="transition hover:text-blue-600 dark:hover:text-cyan-400">
              开始使用
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            {isLoggedIn ? (
              <Link
                to={appPath()}
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-cyan-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-blue-500/25 transition hover:opacity-95"
              >
                进入应用
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-cyan-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-blue-500/25 transition hover:opacity-95"
              >
                登录
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden px-4 pb-20 pt-16 sm:px-6 sm:pt-24">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(56,189,248,0.22),transparent)] dark:bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(34,211,238,0.12),transparent)]" />
        <div className="mx-auto max-w-4xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="inline-flex items-center gap-2 rounded-full border border-blue-200/80 bg-blue-50/90 px-4 py-1.5 text-xs font-medium text-blue-800 dark:border-cyan-500/30 dark:bg-cyan-950/50 dark:text-cyan-200"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
            集成智能 Agent 的旅游规划平台
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="mt-8 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl md:text-6xl dark:text-white"
          >
            用对话，
            <span className="bg-gradient-to-r from-blue-600 to-cyan-500 bg-clip-text text-transparent dark:from-blue-400 dark:to-cyan-400">
              规划下一段旅程
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12 }}
            className="mx-auto mt-6 max-w-2xl text-lg text-slate-600 sm:text-xl dark:text-slate-300"
          >
            游梦将大模型与行程、收藏与地图能力结合：自然语言描述需求，Agent
            流式生成方案，让自由行、亲子游与商务出行更高效。
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.18 }}
            className="mt-10 flex flex-wrap items-center justify-center gap-4"
          >
            <Link
              to="/login"
              className="inline-flex min-w-[140px] items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-cyan-600 px-8 py-3.5 text-base font-semibold text-white shadow-xl shadow-blue-500/25 transition hover:opacity-95"
            >
              登录 / 注册
              <ArrowRight className="h-5 w-5" aria-hidden />
            </Link>
            <Link
              to={appPath()}
              className="inline-flex min-w-[140px] items-center justify-center gap-2 rounded-2xl border border-slate-300 bg-white/90 px-8 py-3.5 text-base font-semibold text-slate-800 shadow-sm transition hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800/90 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              直接体验
            </Link>
          </motion.div>
        </div>
      </section>

      {/* 能力 */}
      <section id="features" className="border-y border-slate-200/80 bg-white/60 py-20 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            为旅行者设计的一站式能力
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-slate-600 dark:text-slate-400">
            从灵感到可执行行程，从对话到收藏与探索，游梦串联整条链路。
          </p>
          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: MessageSquare,
                title: "对话式规划",
                desc: "像与旅行顾问聊天一样描述预算、天数与偏好，Agent 实时给出结构化建议。",
              },
              {
                icon: MapPin,
                title: "行程与地图预留",
                desc: "行程、收藏与地图区域协同展示（地图能力持续扩展），方便对照与调整。",
              },
              {
                icon: Shield,
                title: "账号与同步",
                desc: "登录后同步会话与偏好；安全退出回到本官网，随时重新进入应用。",
              },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ delay: i * 0.08 }}
                className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900/80"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-600 text-white shadow-md">
                  <item.icon className="h-5 w-5" aria-hidden />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Agent */}
      <section id="agent" className="py-20">
        <div className="mx-auto flex max-w-6xl flex-col gap-12 px-4 lg:flex-row lg:items-center lg:gap-16 sm:px-6">
          <div className="flex-1">
            <div className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-medium text-violet-800 dark:border-violet-500/30 dark:bg-violet-950/50 dark:text-violet-200">
              <Bot className="h-3.5 w-3.5" aria-hidden />
              Agent 驱动
            </div>
            <h2 className="mt-4 text-3xl font-bold text-slate-900 dark:text-white">懂上下文，也跟得上你的节奏</h2>
            <p className="mt-4 text-slate-600 dark:text-slate-400">
              多轮对话、流式输出与 Markdown 呈现，让复杂行程一步步展开；会话列表记录每一次灵感，随时继续打磨。
            </p>
            <ul className="mt-6 space-y-3 text-sm text-slate-700 dark:text-slate-300">
              <li className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-500" />
                新对话从第一条消息开始，标题与会话 ID 由后端流式下发并展示在侧栏。
              </li>
              <li className="flex gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-500" />
                支持附件预留接口，后续可接入图片与文件理解。
              </li>
            </ul>
          </div>
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="flex-1 rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-50 to-cyan-50/50 p-6 shadow-xl dark:border-slate-700 dark:from-slate-900 dark:to-slate-800/80"
          >
            <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-4 shadow-inner dark:border-slate-600 dark:bg-slate-950/60">
              <div className="flex gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                <div className="h-2.5 w-2.5 rounded-full bg-red-400/90" />
                <div className="h-2.5 w-2.5 rounded-full bg-amber-400/90" />
                <div className="h-2.5 w-2.5 rounded-full bg-emerald-400/90" />
              </div>
              <div className="mt-4 space-y-3 font-mono text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                <p>
                  <span className="text-blue-600 dark:text-cyan-400">用户</span> 想带父母去关西 5
                  天，节奏慢一点，有温泉。
                </p>
                <p>
                  <span className="text-violet-600 dark:text-violet-400">Agent</span>{" "}
                  好的。先给一版「大阪进出 + 京都奈良」的慢节奏框架…
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section id="cta" className="border-t border-slate-200/80 bg-gradient-to-r from-blue-600 via-cyan-600 to-blue-700 py-16 text-white dark:border-slate-800">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <h2 className="text-2xl font-bold sm:text-3xl">准备好出发了吗？</h2>
          <p className="mt-3 text-blue-100/95">登录后进入应用，与游梦 Agent 一起规划下一趟旅程。</p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              to="/login"
              className="inline-flex min-w-[132px] items-center justify-center rounded-2xl bg-white px-6 py-3 text-sm font-semibold text-blue-700 shadow-lg transition hover:bg-blue-50"
            >
              登录
            </Link>
            <Link
              to="/register"
              className="inline-flex min-w-[132px] items-center justify-center rounded-2xl border-2 border-white/40 bg-transparent px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              注册账号
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200/80 bg-slate-50 py-10 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-center text-sm text-slate-500 sm:flex-row sm:text-left dark:text-slate-400 sm:px-6">
          <p>© {new Date().getFullYear()} 游梦旅游 · AI 驱动的旅行体验</p>
          <div className="flex gap-6">
            <Link to="/login" className="hover:text-blue-600 dark:hover:text-cyan-400">
              登录
            </Link>
            <Link to={appPath()} className="hover:text-blue-600 dark:hover:text-cyan-400">
              应用首页
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
