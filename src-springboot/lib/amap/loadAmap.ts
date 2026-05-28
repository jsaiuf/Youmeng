import AMapLoader from "@amap/amap-jsapi-loader";

let loadPromise: Promise<typeof AMap> | null = null;

/** 纠正 .env 中误写成 `AMAP_KEY=xxx` 的 Key */
export function normalizeAmapKey(raw: string | undefined): string | undefined {
  if (!raw?.trim()) return undefined;
  let key = raw.trim();
  if (key.startsWith("AMAP_KEY=")) {
    key = key.slice("AMAP_KEY=".length).trim();
  }
  return key || undefined;
}

export function getAmapKey(): string | undefined {
  return normalizeAmapKey(import.meta.env.VITE_AMAP_KEY as string | undefined);
}

function getSecurityCode(): string | undefined {
  return (
    import.meta.env.VITE_AMAP_SECURITY_CODE as string | undefined
  )?.trim();
}

function ensureSecurityConfig(): void {
  const securityJsCode = getSecurityCode();
  if (!securityJsCode) return;
  window._AMapSecurityConfig = { securityJsCode };
}

export function loadAmap(): Promise<typeof AMap> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("地图仅可在浏览器中加载"));
  }

  if (window.AMap) {
    return Promise.resolve(window.AMap);
  }

  if (!loadPromise) {
    const key = getAmapKey();
    if (!key) {
      return Promise.reject(
        new Error("未配置高德地图 Key，请在 .env 中设置 VITE_AMAP_KEY=你的Key")
      );
    }

    ensureSecurityConfig();

    loadPromise = AMapLoader.load({
      key,
      version: "2.0",
      plugins: ["AMap.ToolBar", "AMap.Scale"],
    })
      .then((AMap) => {
        window.AMap = AMap;
        return AMap;
      })
      .catch((err) => {
        loadPromise = null;
        const message =
          err instanceof Error
            ? err.message
            : "高德地图加载失败，请检查 Key、安全密钥与白名单";
        throw new Error(message);
      });
  }

  return loadPromise;
}

export function resetAmapLoader(): void {
  loadPromise = null;
}
