import { Link } from "react-router";

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 sm:p-8 bg-gradient-to-br from-slate-50 via-blue-50/40 to-cyan-50/25 relative">
      <Link
        to="/"
        className="absolute top-5 left-5 sm:top-8 sm:left-8 inline-flex items-center gap-2 text-sm font-semibold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent hover:opacity-80 transition-opacity"
      >
        <span aria-hidden>←</span> 游梦旅游
      </Link>
      {children}
    </div>
  );
}
