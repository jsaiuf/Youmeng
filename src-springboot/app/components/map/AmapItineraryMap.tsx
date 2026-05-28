import { useEffect, useRef, useState } from "react";
import { loadAmap } from "@/lib/amap/loadAmap";
import {
  buildPolylinePath,
  poisSignature,
  type ItineraryMapPoi,
} from "@/utils/itineraryMap";

interface AmapItineraryMapProps {
  pois: ItineraryMapPoi[];
  showRoute?: boolean;
}

export function AmapItineraryMap({ pois, showRoute = true }: AmapItineraryMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<AMap.Map | null>(null);
  const overlaysRef = useRef<AMap.Overlay[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const poisKey = poisSignature(pois);

  useEffect(() => {
    let cancelled = false;
    const container = containerRef.current;
    if (!container) return;

    const init = async () => {
      setStatus("loading");
      setErrorMessage(null);

      try {
        const AMap = await loadAmap();
        if (cancelled) return;

        if (!mapRef.current) {
          const center: [number, number] =
            pois.length > 0 ? [pois[0]!.lng, pois[0]!.lat] : [116.397428, 39.90923];

          mapRef.current = new AMap.Map(container, {
            zoom: 12,
            center,
            viewMode: "2D",
            resizeEnable: true,
          });

          mapRef.current.addControl(new AMap.ToolBar({ position: "RT" }));
          mapRef.current.addControl(new AMap.Scale());
        }

        const map = mapRef.current;
        if (!map || cancelled) return;

        if (overlaysRef.current.length > 0) {
          map.remove(overlaysRef.current);
          overlaysRef.current = [];
        }

        const markers: AMap.Marker[] = pois.map(
          (poi) =>
            new AMap.Marker({
              position: [poi.lng, poi.lat],
              title: `${poi.name}（D${poi.day}-${poi.order}）`,
            })
        );

        overlaysRef.current.push(...markers);
        if (markers.length > 0) {
          map.add(markers);
        }

        if (showRoute && pois.length >= 2) {
          const line = new AMap.Polyline({
            path: buildPolylinePath(pois),
            strokeColor: "#3b82f6",
            strokeWeight: 5,
            strokeOpacity: 0.85,
          });
          overlaysRef.current.push(line);
          map.add(line);
        }

        if (markers.length > 0) {
          map.setFitView(markers, false, [40, 40, 40, 40], 16);
        }

        map.resize();

        if (!cancelled) setStatus("ready");
      } catch (e) {
        if (!cancelled) {
          setStatus("error");
          setErrorMessage(e instanceof Error ? e.message : "地图加载失败");
        }
      }
    };

    void init();

    return () => {
      cancelled = true;
    };
  }, [poisKey, showRoute, pois]);

  useEffect(() => {
    const container = containerRef.current;
    const map = mapRef.current;
    if (!container || !map || status !== "ready") return;

    const observer = new ResizeObserver(() => {
      map.resize();
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [status]);

  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.destroy();
        mapRef.current = null;
        overlaysRef.current = [];
      }
    };
  }, []);

  return (
    <div className="relative h-full w-full min-h-[240px]">
      <div
        ref={containerRef}
        className="absolute inset-0 h-full w-full"
        style={{ minHeight: 240 }}
      />
      {status === "loading" && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-100/90 text-sm text-slate-500 pointer-events-none">
          地图加载中…
        </div>
      )}
      {status === "error" && errorMessage && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-50 p-4 text-center text-sm text-rose-600">
          {errorMessage}
        </div>
      )}
    </div>
  );
}
