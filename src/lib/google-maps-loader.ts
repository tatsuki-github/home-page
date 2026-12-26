/**
 * Google Maps JavaScript API の軽量・型安全な動的ローダー。
 * 外部パッケージを増やさず公式 loading=async + importLibrary('maps' / 'core' / 'marker') を利用する。
 */

export interface GoogleMapsLatLngLiteral {
  readonly lat: number;
  readonly lng: number;
}

export interface GoogleMapsListener {
  remove(): void;
}

export interface GoogleMapsLatLngBounds {
  extend(point: GoogleMapsLatLngLiteral): void;
}

export interface GoogleMapsPoint {
  readonly x: number;
  readonly y: number;
}

export interface GoogleMapsMap {
  setCenter(latLng: GoogleMapsLatLngLiteral): void;
  setZoom(zoom: number): void;
  getZoom(): number | undefined;
  panTo(latLng: GoogleMapsLatLngLiteral): void;
  fitBounds(bounds: GoogleMapsLatLngBounds, padding?: number): void;
  addListener(eventName: string, handler: () => void): GoogleMapsListener;
}

export interface GoogleMapsInfoWindow {
  setContent(content: string | Node): void;
  open(options: { map: GoogleMapsMap; anchor: GoogleMapsAdvancedMarker | GoogleMapsClassicMarker }): void;
  close(): void;
  addListener(eventName: string, handler: () => void): GoogleMapsListener;
}

export interface GoogleMapsAdvancedMarker {
  map: GoogleMapsMap | null;
  position: GoogleMapsLatLngLiteral;
  title?: string;
  addEventListener?(eventName: string, handler: () => void): void;
  removeEventListener?(eventName: string, handler: () => void): void;
  addListener?(eventName: string, handler: () => void): GoogleMapsListener;
}

export interface GoogleMapsPinElement {
  readonly element?: HTMLElement;
}

export interface GoogleMapsClassicMarker {
  setMap(map: GoogleMapsMap | null): void;
  addListener(eventName: string, handler: () => void): GoogleMapsListener;
}

export interface GoogleMapsSymbol {
  readonly path: string;
  readonly fillColor: string;
  readonly fillOpacity: number;
  readonly strokeColor: string;
  readonly strokeWeight: number;
  readonly scale: number;
  readonly anchor: GoogleMapsPoint;
}

export interface GoogleMapsCoreLibrary {
  readonly LatLngBounds: new () => GoogleMapsLatLngBounds;
  readonly Point: new (x: number, y: number) => GoogleMapsPoint;
  readonly event?: {
    addListenerOnce(instance: GoogleMapsMap, eventName: string, handler: () => void): GoogleMapsListener;
  };
}

export interface GoogleMapsMapsLibrary {
  readonly Map: new (
    container: HTMLElement,
    options: {
      center: GoogleMapsLatLngLiteral;
      zoom: number;
      mapId?: string;
      mapTypeControl?: boolean;
      streetViewControl?: boolean;
      fullscreenControl?: boolean;
      gestureHandling?: 'cooperative' | 'greedy' | 'auto' | 'none';
    },
  ) => GoogleMapsMap;
  readonly InfoWindow: new (options?: { maxWidth?: number; ariaLabel?: string }) => GoogleMapsInfoWindow;
}

export interface GoogleMapsMarkerLibrary {
  readonly AdvancedMarkerElement?: new (options: {
    map: GoogleMapsMap;
    position: GoogleMapsLatLngLiteral;
    title?: string;
    content?: HTMLElement;
    gmpClickable?: boolean;
  }) => GoogleMapsAdvancedMarker;
  readonly PinElement?: new (options?: {
    background?: string;
    borderColor?: string;
    glyphColor?: string;
    scale?: number;
  }) => GoogleMapsPinElement;
  readonly Marker?: new (options: {
    map: GoogleMapsMap;
    position: GoogleMapsLatLngLiteral;
    title?: string;
    icon?: GoogleMapsSymbol;
  }) => GoogleMapsClassicMarker;
}

interface GoogleMapsGlobalNamespace {
  importLibrary?: (name: 'maps' | 'core' | 'marker') => Promise<unknown>;
  Map?: GoogleMapsMapsLibrary['Map'];
  InfoWindow?: GoogleMapsMapsLibrary['InfoWindow'];
  LatLngBounds?: GoogleMapsCoreLibrary['LatLngBounds'];
  Point?: GoogleMapsCoreLibrary['Point'];
  Marker?: GoogleMapsMarkerLibrary['Marker'];
  event?: GoogleMapsCoreLibrary['event'];
}

interface WindowWithGoogleMaps extends Window {
  google?: {
    maps?: GoogleMapsGlobalNamespace;
  };
  __fukuokaRunspotMapsInit?: () => void;
  gm_authFailure?: () => void;
}

export interface LoadedGoogleMaps {
  readonly maps: GoogleMapsMapsLibrary;
  readonly core: GoogleMapsCoreLibrary;
  readonly marker: GoogleMapsMarkerLibrary;
}

const SCRIPT_ID = 'google-maps-js-api-script';
const LOAD_TIMEOUT_MS = 12_000;

let scriptPromise: Promise<void> | null = null;
let loadedApiKey: string | null = null;
let librariesPromise: Promise<LoadedGoogleMaps> | null = null;

const authFailureSubscribers = new Set<() => void>();
let authFailureHooked = false;
let authFailureOccurred = false;

function readGoogleMaps(): GoogleMapsGlobalNamespace | undefined {
  return (window as WindowWithGoogleMaps).google?.maps;
}

/**
 * Google Maps JavaScript API の認証・課金・リファラーエラー（gm_authFailure）を購読する。
 */
export function subscribeGoogleMapsAuthFailure(handler: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined;

  if (!authFailureHooked) {
    const win = window as WindowWithGoogleMaps;
    const prev = win.gm_authFailure;
    win.gm_authFailure = () => {
      authFailureOccurred = true;
      prev?.();
      for (const subscriber of authFailureSubscribers) {
        subscriber();
      }
    };
    authFailureHooked = true;
  }

  if (authFailureOccurred) {
    handler();
  }

  authFailureSubscribers.add(handler);
  return () => {
    authFailureSubscribers.delete(handler);
  };
}

function loadScript(apiKey: string): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    const win = window as WindowWithGoogleMaps;
    if (win.google?.maps?.importLibrary || win.google?.maps?.Map) {
      resolve();
      return;
    }

    const existing = document.getElementById(SCRIPT_ID);
    if (existing) {
      existing.remove();
    }

    let settled = false;
    const script = document.createElement('script');

    const finish = (err?: Error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      // 遅延到着したスクリプトが未定義関数エラーを起こさないよう no-op に差し替える
      win.__fukuokaRunspotMapsInit = () => undefined;
      if (err) {
        script.remove();
        reject(err);
      } else {
        resolve();
      }
    };

    const timer = setTimeout(() => {
      finish(new Error('Google Maps JavaScript API の読み込みがタイムアウトしました'));
    }, LOAD_TIMEOUT_MS);

    win.__fukuokaRunspotMapsInit = () => finish();

    script.id = SCRIPT_ID;
    script.async = true;
    script.defer = true;

    const params = new URLSearchParams({
      key: apiKey,
      v: 'quarterly',
      language: 'ja',
      region: 'JP',
      loading: 'async',
      callback: '__fukuokaRunspotMapsInit',
    });
    script.src = `https://maps.googleapis.com/maps/api/js?${params.toString()}`;
    script.onerror = () => {
      finish(new Error('Google Maps JavaScript API の読み込みに失敗しました'));
    };

    document.head.appendChild(script);
  });
}

async function resolveLibraries(): Promise<LoadedGoogleMaps> {
  const gm = readGoogleMaps();
  if (!gm) {
    throw new Error('Google Maps オブジェクトを初期化できませんでした');
  }

  if (typeof gm.importLibrary === 'function') {
    const [mapsRaw, coreRaw, markerRaw] = await Promise.all([
      gm.importLibrary('maps'),
      gm.importLibrary('core'),
      gm.importLibrary('marker'),
    ]);

    const mapsImport = mapsRaw as Partial<GoogleMapsMapsLibrary>;
    const coreImport = coreRaw as Partial<GoogleMapsCoreLibrary>;
    const markerImport = markerRaw as Partial<GoogleMapsMarkerLibrary>;

    const MapCtor = mapsImport.Map ?? gm.Map;
    const InfoWindowCtor = mapsImport.InfoWindow ?? gm.InfoWindow;
    const LatLngBoundsCtor = coreImport.LatLngBounds ?? gm.LatLngBounds;
    const PointCtor = coreImport.Point ?? gm.Point;

    if (!MapCtor || !InfoWindowCtor || !LatLngBoundsCtor || !PointCtor) {
      throw new Error('Google Maps 必須ライブラリを初期化できませんでした');
    }

    return {
      maps: {
        Map: MapCtor,
        InfoWindow: InfoWindowCtor,
      },
      core: {
        LatLngBounds: LatLngBoundsCtor,
        Point: PointCtor,
        event: coreImport.event ?? gm.event,
      },
      marker: {
        AdvancedMarkerElement: markerImport.AdvancedMarkerElement,
        PinElement: markerImport.PinElement,
        Marker: markerImport.Marker ?? gm.Marker,
      },
    };
  }

  if (!gm.Map || !gm.InfoWindow || !gm.LatLngBounds || !gm.Point) {
    throw new Error('Google Maps ライブラリを取得できませんでした');
  }

  return {
    maps: {
      Map: gm.Map,
      InfoWindow: gm.InfoWindow,
    },
    core: {
      LatLngBounds: gm.LatLngBounds,
      Point: gm.Point,
      event: gm.event,
    },
    marker: {
      Marker: gm.Marker,
    },
  };
}

export function loadGoogleMapsApi(apiKey: string): Promise<LoadedGoogleMaps> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('ブラウザ環境でのみ利用可能です'));
  }
  const trimmedKey = apiKey.trim();
  if (!trimmedKey) {
    return Promise.reject(new Error('Google Maps API キーが設定されていません'));
  }

  if (librariesPromise && loadedApiKey === trimmedKey) {
    return librariesPromise;
  }

  loadedApiKey = trimmedKey;
  if (!scriptPromise) {
    scriptPromise = loadScript(trimmedKey).catch((err: unknown) => {
      scriptPromise = null;
      loadedApiKey = null;
      throw err;
    });
  }

  librariesPromise = scriptPromise
    .then(() => resolveLibraries())
    .catch((err: unknown) => {
      librariesPromise = null;
      throw err;
    });

  return librariesPromise;
}
