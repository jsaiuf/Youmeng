/** 高德地图 JS API 2.0 最小类型声明 */
declare namespace AMap {
  class Map {
    constructor(container: string | HTMLElement, opts?: MapOptions);
    add(overlays: Overlay | Overlay[]): void;
    remove(overlays: Overlay | Overlay[]): void;
    addControl(control: ToolBar | Scale): void;
    resize(): void;
    setFitView(
      overlays?: Overlay[],
      immediately?: boolean,
      avoid?: number[],
      maxZoom?: number
    ): void;
    destroy(): void;
  }

  interface MapOptions {
    zoom?: number;
    center?: [number, number];
    viewMode?: string;
    resizeEnable?: boolean;
  }

  class Marker {
    constructor(opts?: MarkerOptions);
  }

  interface MarkerOptions {
    position?: [number, number];
    title?: string;
    label?: { content: string; direction?: string; offset?: [number, number] };
    content?: string | HTMLElement;
    offset?: [number, number];
    zIndex?: number;
  }

  class Polyline {
    constructor(opts?: PolylineOptions);
  }

  interface PolylineOptions {
    path?: [number, number][];
    strokeColor?: string;
    strokeWeight?: number;
    strokeOpacity?: number;
    lineJoin?: string;
    showDir?: boolean;
  }

  class ToolBar {
    constructor(opts?: { position?: string });
  }

  class Scale {
    constructor();
  }

  type Overlay = Marker | Polyline;

  function plugin(
    names: string[],
    callback: () => void
  ): void;
}

interface Window {
  AMap?: typeof AMap;
  _amapInitCallback?: () => void;
  _AMapSecurityConfig?: {
    securityJsCode?: string;
  };
}
