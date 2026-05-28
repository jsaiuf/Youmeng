import { Link } from "react-router";
import { motion } from "motion/react";
import { AuthShell } from "@/app/components/auth/AuthShell";

/** 找回密码：占位页，后续可接短信/邮件重置流程 */
export function ForgotPasswordPage() {
  return (
    <AuthShell>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="w-full max-w-[420px] rounded-2xl border border-black/5 bg-white/90 backdrop-blur-xl shadow-xl shadow-blue-500/10 p-8 sm:p-10"
      >
        <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">找回密码</h1>
        <p className="mt-3 text-sm text-slate-600 leading-relaxed">
          密码重置功能正在接入中。若急需找回账号，请联系客服或通过注册邮箱与管理员沟通。
        </p>
        <div className="mt-8 flex flex-col gap-3 text-sm">
          <Link
            to="/login"
            className="inline-flex justify-center rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 py-3 font-semibold text-white shadow-lg shadow-blue-500/25 hover:opacity-95 transition"
          >
            返回登录
          </Link>
          <Link
            to="/register"
            className="inline-flex justify-center rounded-xl border border-slate-200 py-3 font-medium text-slate-700 hover:bg-slate-50 transition"
          >
            注册新账号
          </Link>
        </div>
      </motion.div>
    </AuthShell>
  );
}
