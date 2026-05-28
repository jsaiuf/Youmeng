import type { UserInfo } from "@/types/user";

/** 兼容常见后端包装：{ code, message, data } 与裸数据 */
function resultMessage(o: { message?: string; msg?: string }): string {
  if (typeof o.message === "string" && o.message) return o.message;
  if (typeof o.msg === "string" && o.msg) return o.msg;
  return "请求失败";
}

export function unwrapApiResult(data: unknown): { ok: true; data: unknown } | { ok: false; message: string } {
  if (data !== null && typeof data === "object" && "code" in data) {
    const o = data as { code?: number; message?: string; msg?: string; data?: unknown };
    const code = o.code;
    if (code !== undefined && code !== 0 && code !== 200) {
      return { ok: false, message: resultMessage(o) };
    }
    return { ok: true, data: o.data !== undefined ? o.data : data };
  }
  return { ok: true, data };
}

function pickToken(obj: Record<string, unknown>): string | null {
  for (const key of ["token", "accessToken", "access_token", "authorization"]) {
    const v = obj[key];
    if (typeof v === "string" && v.length > 0) return v;
  }
  return null;
}

function pickUser(obj: Record<string, unknown>): UserInfo | null {
  const raw = obj.user ?? obj.userInfo;
  if (!raw || typeof raw !== "object") return null;
  const u = raw as Record<string, unknown>;
  const username = typeof u.username === "string" ? u.username : "";
  if (!username) return null;
  const id = Number(u.id);
  const email = typeof u.email === "string" ? u.email : "";
  return {
    id: Number.isFinite(id) ? id : 0,
    username,
    email,
    ...(typeof u.avatar === "string" ? { avatar: u.avatar } : {}),
  };
}

/**
 * 登录接口 data 扁平结构（与 token 同级）：
 * { token, id, username, email, avatarUrl, ... }
 */
function pickUserFromLoginData(obj: Record<string, unknown>): UserInfo | null {
  const username = typeof obj.username === "string" ? obj.username.trim() : "";
  if (!username) return null;
  const id = Number(obj.id);
  if (!Number.isFinite(id) || id <= 0) return null;
  const email =
    typeof obj.email === "string" ? obj.email : obj.email == null ? "" : String(obj.email);
  const avatarRaw = obj.avatarUrl ?? obj.avatar;
  const avatar = typeof avatarRaw === "string" && avatarRaw ? avatarRaw : undefined;
  return { id, username, email, ...(avatar ? { avatar } : {}) };
}

/** 从登录接口响应中解析 token 与用户信息（兼容多种字段名与嵌套） */
export function parseLoginPayload(root: unknown): { token: string | null; user: UserInfo | null } {
  if (root === null || typeof root !== "object") return { token: null, user: null };
  const o = root as Record<string, unknown>;

  let token = pickToken(o);
  let user = pickUser(o) ?? pickUserFromLoginData(o);

  const inner = o.data;
  if (inner !== undefined && inner !== null) {
    if (typeof inner === "string" && !token) token = inner;
    if (typeof inner === "object") {
      const io = inner as Record<string, unknown>;
      if (!token) token = pickToken(io);
      if (!user) user = pickUser(io) ?? pickUserFromLoginData(io);
    }
  }

  return { token, user };
}
