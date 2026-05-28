import { Home, Compass, Map, Heart } from "lucide-react";
import { NavLink } from "react-router";
import { motion } from "motion/react";
import { appPath } from "@/constants/paths";

const navItems = [
  { icon: Home, label: "首页", path: appPath(), end: true },
  { icon: Map, label: "我的行程", path: appPath("/trips") },
  { icon: Compass, label: "探索", path: appPath("/explore") },
  { icon: Heart, label: "收藏", path: appPath("/favorites") },
];

export function SideNavigation() {
  return (
    <motion.aside
      initial={{ x: -80, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ delay: 0.1 }}
      className="w-20 bg-white/40 backdrop-blur-sm border-r border-black/5 flex flex-col items-center py-6 gap-2"
    >
      {navItems.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          end={"end" in item ? item.end : false}
          className={({ isActive }) =>
            `group relative w-14 h-14 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all duration-300 ${
              isActive
                ? "bg-gradient-to-br from-blue-500 to-cyan-600 shadow-lg shadow-blue-500/25"
                : "hover:bg-white/60 hover:shadow-md"
            }`
          }
        >
          {({ isActive }) => (
            <>
              <item.icon
                className={`w-5 h-5 transition-colors ${
                  isActive ? "text-white" : "text-slate-600 group-hover:text-blue-600"
                }`}
              />
              <span
                className={`text-[10px] transition-colors ${
                  isActive ? "text-white" : "text-slate-500 group-hover:text-blue-600"
                }`}
              >
                {item.label}
              </span>
              {isActive && (
                <motion.div
                  layoutId="activeNav"
                  className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-600 -z-10"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
            </>
          )}
        </NavLink>
      ))}
    </motion.aside>
  );
}
