/** 应用主站（登录后）路由前缀 */
export const APP_PREFIX = "/app";

export function appPath(path = ""): string {
  if (!path || path === "/") return APP_PREFIX;
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${APP_PREFIX}${p}`;
}
