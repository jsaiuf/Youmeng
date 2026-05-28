import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { motion } from "motion/react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { register } from "@/api/user";
import { AuthShell } from "@/app/components/auth/AuthShell";
import { unwrapApiResult } from "@/utils/apiResult";

function getErrorMessage(err: unknown): string {
  if (err && typeof err === "object" && "response" in err) {
    const res = (err as { response?: { data?: unknown } }).response?.data;
    if (res && typeof res === "object") {
      const msg = (res as { message?: string }).message;
      if (typeof msg === "string" && msg) return msg;
    }
    if (typeof res === "string" && res) return res;
  }
  if (err instanceof Error && err.message) return err.message;
  return "注册失败，请稍后重试";
}

export function RegisterPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const u = username.trim();
    if (!u || !password) {
      setError("请输入账号和密码");
      return;
    }
    if (password !== confirm) {
      setError("两次输入的密码不一致");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      const raw = await register({ username: u, password });
      const unwrapped = unwrapApiResult(raw);
      if (!unwrapped.ok) {
        setError(unwrapped.message);
        return;
      }
      navigate("/login", { state: { registeredUsername: u } });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="w-full max-w-[420px] rounded-2xl border border-black/5 bg-white/90 backdrop-blur-xl shadow-xl shadow-blue-500/10 p-8 sm:p-10"
      >
        <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">注册</h1>
        <p className="mt-1 text-sm text-slate-500">创建游梦旅游账号</p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label htmlFor="reg-username" className="block text-sm font-medium text-slate-700 mb-1.5">
              账号
            </label>
            <input
              id="reg-username"
              name="username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={loading}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60"
              placeholder="用户名"
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-sm font-medium text-slate-700 mb-1.5">
              密码
            </label>
            <div className="relative">
              <input
                id="reg-password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-4 pr-12 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60"
                placeholder="至少 6 位"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                aria-label={showPassword ? "隐藏密码" : "显示密码"}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="reg-confirm" className="block text-sm font-medium text-slate-700 mb-1.5">
              确认密码
            </label>
            <input
              id="reg-confirm"
              name="confirm"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              disabled={loading}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 disabled:opacity-60"
              placeholder="再次输入密码"
            />
          </div>

          {error && (
            <p className="text-sm text-rose-600 bg-rose-50 border border-rose-100 rounded-xl px-3 py-2" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition hover:opacity-95 active:scale-[0.99] disabled:opacity-60 disabled:pointer-events-none flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden />
                提交中…
              </>
            ) : (
              "注册"
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          已有账号？{" "}
          <Link to="/login" className="font-medium text-blue-600 hover:text-blue-700 underline-offset-2 hover:underline">
            去登录
          </Link>
        </p>
      </motion.div>
    </AuthShell>
  );
}
