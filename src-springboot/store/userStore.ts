import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

import type { UserInfo } from "@/types/user";
import { parseJwtDisplayUsername } from "@/utils/jwtDisplay";

const TOKEN_KEY = "youmeng-token";

interface UserState {
  userInfo: UserInfo | null;
  setUserInfo: (user: UserInfo | null) => void;
}

/**
 * 与 localStorage 中的 token 对齐：有 token 则尽量恢复用户信息，无 token 则清空。
 * 在 persist 水合完成后调用一次，兼容「仅有 token、尚未持久化 user」的旧会话。
 */
export function syncUserWithToken(): void {
  const token = localStorage.getItem(TOKEN_KEY);
  const { userInfo, setUserInfo } = useUserStore.getState();

  if (!token) {
    if (userInfo) setUserInfo(null);
    return;
  }

  if (!userInfo) {
    const name = parseJwtDisplayUsername(token);
    if (name) {
      setUserInfo({ id: 0, username: name, email: "" });
    }
  }
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      userInfo: null,
      setUserInfo: (user) => set({ userInfo: user }),
    }),
    {
      name: "youmeng-user",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ userInfo: s.userInfo }),
      version: 1,
    }
  )
);
