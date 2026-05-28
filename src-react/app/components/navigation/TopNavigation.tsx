import {
  Search,
  User,
  Clock,
  Heart,
  Menu,
  Settings,
  LogOut,
  CreditCard,
  HelpCircle,
  ChevronDown,
  LogIn,
} from "lucide-react";
import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useNavigate } from "react-router";
import { useUserStore } from '@/store/userStore'
import { logout } from '@/api/user'
import { appPath } from "@/constants/paths"


export function TopNavigation() {
  const navigate = useNavigate();
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const placeholders = [
    "帮我规划东京5日游",
    "预算5000元适合去哪",
    "推荐适合情侣的海边旅行",
    "一周日本关西行程",
  ];

  const [currentPlaceholder] = useState(
    placeholders[Math.floor(Math.random() * placeholders.length)]
  );

  const { userInfo, setUserInfo } = useUserStore();
  const isLoggedIn = Boolean(userInfo);

  const userMenuItems = useMemo(() => {
    if (!isLoggedIn) {
      return [
        {
          icon: LogIn,
          label: "登录",
          onClick: () => navigate("/login"),
        },
        { icon: HelpCircle, label: "帮助中心", onClick: () => {} },
      ];
    }
    return [
      { icon: User, label: "个人中心", onClick: () => navigate(appPath("/settings")) },
      { icon: Settings, label: "设置", onClick: () => navigate(appPath("/settings")) },
      { icon: CreditCard, label: "订阅管理", onClick: () => {} },
      { icon: HelpCircle, label: "帮助中心", onClick: () => {} },
      {
        icon: LogOut,
        label: "退出登录",
        danger: true,
        divider: true,
        onClick: async () => {
          try {
            await logout();
          } catch (e) {
            console.log(e);
          } finally {
            localStorage.removeItem("youmeng-token");
            setUserInfo(null);
            navigate("/");
          }
        },
      },
    ];
  }, [isLoggedIn, navigate, setUserInfo]);

  return (
    <motion.header
      initial={{ y: -64, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="h-16 backdrop-blur-xl bg-white/80 border-b border-black/5 sticky top-0 z-50 shadow-sm"
    >
      <div className="h-full px-6 flex items-center gap-6">
        {/* Logo */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 via-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="w-5 h-5 text-white"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
              <path
                d="M12 3c-2.5 2-4 5-4 9s1.5 7 4 9c2.5-2 4-5 4-9s-1.5-7-4-9z"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path d="M3 12h18" stroke="currentColor" strokeWidth="2" />
              <circle cx="12" cy="12" r="1.5" fill="currentColor" />
              <circle cx="18" cy="8" r="1" fill="currentColor" opacity="0.6" />
              <circle cx="6" cy="16" r="1" fill="currentColor" opacity="0.6" />
            </svg>
          </div>
          <span className="bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent font-semibold tracking-tight">
            游梦旅游
          </span>
        </div>

        {/* AI Search Input */}
        <div className="flex-1 max-w-2xl">
          <motion.div
            animate={{
              scale: searchFocused ? 1.01 : 1,
            }}
            className="relative"
          >
            <div
              className={`relative rounded-2xl transition-all duration-300 ${
                searchFocused
                  ? "bg-white shadow-lg shadow-blue-500/10 ring-2 ring-blue-500/20"
                  : "bg-white/60 shadow-sm hover:shadow-md hover:bg-white/80"
              }`}
            >
              <Search
                className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors ${
                  searchFocused ? "text-blue-600" : "text-slate-400"
                }`}
              />
              <input
                type="text"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                placeholder={currentPlaceholder}
                className="w-full pl-12 pr-4 py-3 bg-transparent rounded-2xl outline-none placeholder:text-slate-400 transition-all"
              />
              {searchFocused && (
                <motion.div
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 via-cyan-500 to-blue-500 rounded-full origin-left"
                />
              )}
            </div>
          </motion.div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button className="p-2.5 rounded-xl hover:bg-black/5 transition-colors group relative">
            <Clock className="w-5 h-5 text-slate-600 group-hover:text-blue-600 transition-colors" />
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-blue-500 rounded-full"></span>
          </button>
          <button className="p-2.5 rounded-xl hover:bg-black/5 transition-colors group">
            <Heart className="w-5 h-5 text-slate-600 group-hover:text-rose-500 transition-colors" />
          </button>
          <div className="w-px h-6 bg-slate-200 mx-1"></div>
          <button className="p-2.5 rounded-xl hover:bg-black/5 transition-colors group">
            <Menu className="w-5 h-5 text-slate-600 group-hover:text-blue-600 transition-colors" />
          </button>

          {/* User Menu */}
          <div className="relative">
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-2 p-1.5 pr-3 rounded-xl hover:bg-black/5 transition-colors group"
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shadow-md group-hover:shadow-lg transition-all ${
                  isLoggedIn
                    ? "bg-gradient-to-br from-blue-500 to-cyan-600"
                    : "bg-slate-200"
                }`}
              >
                <User className={`w-5 h-5 ${isLoggedIn ? "text-white" : "text-slate-600"}`} />
              </div>
              {!isLoggedIn && (
                <span className="text-sm font-medium text-slate-700 max-sm:hidden">登录</span>
              )}
              {isLoggedIn && (
                <span className="text-sm font-medium text-slate-800 max-sm:hidden truncate max-w-[6rem]">
                  {userInfo?.username}
                </span>
              )}
              <ChevronDown
                className={`w-4 h-4 text-slate-600 transition-transform shrink-0 ${userMenuOpen ? "rotate-180" : ""}`}
              />
            </button>

            {/* Dropdown Menu */}
            <AnimatePresence>
              {userMenuOpen && (
                <>
                  {/* Backdrop */}
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setUserMenuOpen(false)}
                  />

                  {/* Menu */}
                  <motion.div
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-black/5 overflow-hidden z-50 backdrop-blur-xl"
                  >
                    {/* User / guest header */}
                    <div className="p-4 border-b border-black/5 bg-gradient-to-r from-blue-50 to-cyan-50">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-lg ${
                            isLoggedIn
                              ? "bg-gradient-to-br from-blue-500 to-cyan-600 shadow-blue-500/30"
                              : "bg-slate-200 shadow-slate-300/30"
                          }`}
                        >
                          <User className={`w-5 h-5 ${isLoggedIn ? "text-white" : "text-slate-600"}`} />
                        </div>
                        <div className="min-w-0">
                          {isLoggedIn ? (
                            <>
                              <div className="font-semibold text-sm text-slate-800 truncate">
                                {userInfo?.username}
                              </div>
                              <div className="text-xs text-slate-500 truncate">{userInfo?.email}</div>
                            </>
                          ) : (
                            <>
                              <div className="font-semibold text-sm text-slate-800">未登录</div>
                              <div className="text-xs text-slate-500">登录后可同步行程与偏好</div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Menu Items */}
                    <div className="py-2">
                      {userMenuItems.map((item, index) => (
                        <div key={index}>
                          {item.divider && <div className="my-2 border-t border-black/5" />}
                          <button
                            onClick={() => {
                              item.onClick();
                              setUserMenuOpen(false);
                            }}
                            className={`w-full px-4 py-2.5 flex items-center gap-3 hover:bg-slate-50 transition-colors text-left ${
                              "danger" in item && item.danger ? "text-rose-600" : "text-slate-700"
                            }`}
                          >
                            <item.icon className="w-4 h-4" />
                            <span className="text-sm">{item.label}</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.header>
  );
}
