'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  countRunspotSpotsByCategory,
  filterRunspotSpots,
  type RunspotCategoryFilter,
  type RunspotMapCategory,
  type RunspotMapSpot,
} from '../../lib/runspot-map';
import {
  loadGoogleMapsApi,
  subscribeGoogleMapsAuthFailure,
  type GoogleMapsAdvancedMarker,
  type GoogleMapsClassicMarker,
  type GoogleMapsInfoWindow,
  type GoogleMapsListener,
  type GoogleMapsMap,
  type LoadedGoogleMaps,
} from '../../lib/google-maps-loader';

export interface RunspotMapSectionProps {
  readonly spots: readonly RunspotMapSpot[];
  readonly apiKey?: string;
  readonly mapId?: string;
  readonly unresolvedCount?: number;
  readonly initialCategory?: RunspotCategoryFilter;
}

type MapLoadState =
  | { readonly status: 'no-key' }
  | { readonly status: 'loading' }
  | { readonly status: 'ready' }
  | { readonly status: 'error'; readonly message: string };

type ActiveMarker = GoogleMapsAdvancedMarker | GoogleMapsClassicMarker;
type CleanupFn = () => void;

const FUKUOKA_CENTER = { lat: 33.5902, lng: 130.4017 } as const;
const DEFAULT_ZOOM = 10;
const SINGLE_SPOT_ZOOM = 14;
const MAX_FIT_BOUNDS_ZOOM = 15;

// 標準的なティアドロップ型マップピン SVG パス（Classic Marker フォールバック用）
const PIN_SVG_PATH =
  'M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z';

interface CategoryVisual {
  readonly label: string;
  readonly pinFill: string;
  readonly pinBorder: string;
  readonly pinGlyph: string;
  readonly dotClass: string;
  readonly badgeClass: string;
  readonly activeFilterClass: string;
}

export const CATEGORY_VISUALS: Record<RunspotMapCategory, CategoryVisual> = {
  training: {
    label: '公園・練習場所',
    pinFill: '#5e6b3a',
    pinBorder: '#3a4324',
    pinGlyph: '#fbf9f2',
    dotClass: 'bg-[var(--green-600)]',
    badgeClass: 'bg-[var(--green-600)] text-[var(--neutral-50)]',
    activeFilterClass: 'bg-[var(--green-600)] text-[var(--neutral-50)] border-[var(--green-600)]',
  },
  stadium: {
    label: '陸上競技場',
    pinFill: '#e8772e',
    pinBorder: '#a94d16',
    pinGlyph: '#2a3120',
    dotClass: 'bg-[var(--mustard-500)]',
    badgeClass: 'bg-[var(--mustard-500)] text-[var(--ink)]',
    activeFilterClass: 'bg-[var(--mustard-500)] text-[var(--ink)] border-[var(--mustard-600)]',
  },
};

const FILTER_OPTIONS: readonly { readonly value: RunspotCategoryFilter; readonly label: string }[] = [
  { value: 'all', label: 'すべて' },
  { value: 'training', label: '公園・練習場所' },
  { value: 'stadium', label: '陸上競技場' },
];

function isSafeImageSrc(url: string | undefined): url is string {
  if (!url) return false;
  return /^\/(?!\/)/.test(url) || /^https:\/\//.test(url);
}

function isSafePostHref(href: string): boolean {
  return /^\/posts\/[^/\s]+$/.test(href);
}

/**
 * Google Maps InfoWindow 用の DOM ノードを XSS 安全に構築する。
 * innerHTML は一切使用せず、すべて DOM API と textContent で組み立てる。
 */
export function buildInfoWindowDom(spot: RunspotMapSpot, doc: Document = document): HTMLElement {
  const visual = CATEGORY_VISUALS[spot.category];
  const card = doc.createElement('div');
  card.style.maxWidth = '260px';
  card.style.padding = '4px 2px 2px';
  card.style.color = '#3b3d2e';
  card.style.fontFamily = 'inherit';

  if (isSafeImageSrc(spot.thumbnail)) {
    const thumbWrap = doc.createElement('div');
    thumbWrap.style.width = '100%';
    thumbWrap.style.aspectRatio = '16 / 9';
    thumbWrap.style.overflow = 'hidden';
    thumbWrap.style.borderRadius = '6px';
    thumbWrap.style.marginBottom = '8px';
    thumbWrap.style.backgroundColor = '#e4dfd0';

    const img = doc.createElement('img');
    img.src = spot.thumbnail;
    img.alt = spot.title;
    img.loading = 'lazy';
    img.style.width = '100%';
    img.style.maxWidth = '100%';
    img.style.height = '100%';
    img.style.objectFit = 'cover';
    img.style.display = 'block';
    thumbWrap.appendChild(img);
    card.appendChild(thumbWrap);
  }

  const badge = doc.createElement('span');
  badge.textContent = spot.categoryLabel;
  badge.style.display = 'inline-block';
  badge.style.fontSize = '11px';
  badge.style.fontWeight = '700';
  badge.style.padding = '2px 8px';
  badge.style.borderRadius = '9999px';
  badge.style.marginBottom = '6px';
  badge.style.backgroundColor = visual.pinFill;
  badge.style.color = visual.pinGlyph;
  card.appendChild(badge);

  const titleEl = doc.createElement('h3');
  titleEl.textContent = spot.title;
  titleEl.style.margin = '0 0 6px';
  titleEl.style.fontSize = '15px';
  titleEl.style.fontWeight = '700';
  titleEl.style.lineHeight = '1.4';
  titleEl.style.color = '#2a3120';
  card.appendChild(titleEl);

  if (spot.address) {
    const addrEl = doc.createElement('p');
    addrEl.textContent = spot.address;
    addrEl.style.margin = '0 0 10px';
    addrEl.style.fontSize = '12px';
    addrEl.style.lineHeight = '1.5';
    addrEl.style.color = '#615f50';
    card.appendChild(addrEl);
  }

  if (isSafePostHref(spot.href)) {
    const link = doc.createElement('a');
    link.href = spot.href;
    link.textContent = '記事を見る →';
    link.style.display = 'inline-flex';
    link.style.alignItems = 'center';
    link.style.justifyContent = 'center';
    link.style.width = '100%';
    link.style.minHeight = '44px';
    link.style.padding = '8px 14px';
    link.style.borderRadius = '6px';
    link.style.backgroundColor = '#5e6b3a';
    link.style.color = '#fbf9f2';
    link.style.fontSize = '13px';
    link.style.fontWeight = '700';
    link.style.textDecoration = 'none';
    card.appendChild(link);
  }

  return card;
}

function clearMarker(marker: ActiveMarker): void {
  if ('setMap' in marker && typeof marker.setMap === 'function') {
    marker.setMap(null);
  } else if ('map' in marker) {
    marker.map = null;
  }
}

export function RunspotMapSection({
  spots,
  apiKey = '',
  mapId = '',
  unresolvedCount = 0,
  initialCategory = 'all',
}: RunspotMapSectionProps) {
  const trimmedApiKey = apiKey.trim();
  const trimmedMapId = mapId.trim();

  // Minimal UI State (派生値は useMemo で参照安定性を維持して純粋導出)
  const [activeCategory, setActiveCategory] = useState<RunspotCategoryFilter>(initialCategory);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [showSpotList, setShowSpotList] = useState<boolean>(!trimmedApiKey);
  const [mapState, setMapState] = useState<MapLoadState>(
    trimmedApiKey ? { status: 'loading' } : { status: 'no-key' },
  );

  // Derived Values (Single Source of Truth — useMemo によりクリック/開閉で Effect #2 が不要発火しない)
  const counts = useMemo(() => countRunspotSpotsByCategory(spots), [spots]);
  const filteredSpots = useMemo(
    () => filterRunspotSpots(spots, activeCategory),
    [spots, activeCategory],
  );
  const selectedSpot = useMemo(
    () => filteredSpots.find((spot) => spot.slug === selectedSlug) ?? null,
    [filteredSpots, selectedSlug],
  );

  // Imperative Google Maps refs
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const loadedApiRef = useRef<LoadedGoogleMaps | null>(null);
  const mapInstanceRef = useRef<GoogleMapsMap | null>(null);
  const infoWindowRef = useRef<GoogleMapsInfoWindow | null>(null);
  const markersRef = useRef<Map<string, ActiveMarker>>(new Map());
  const markerCleanupsRef = useRef<CleanupFn[]>([]);

  // 1. Google Maps JavaScript API の初期化と認証エラー購読
  useEffect(() => {
    if (!trimmedApiKey) {
      setMapState({ status: 'no-key' });
      return;
    }

    let cancelled = false;
    let authFailed = false;
    let mapClickListener: GoogleMapsListener | null = null;
    let infoCloseListener: GoogleMapsListener | null = null;

    setMapState({ status: 'loading' });

    const unsubscribeAuthFailure = subscribeGoogleMapsAuthFailure(() => {
      if (cancelled) return;
      authFailed = true;
      setMapState({
        status: 'error',
        message: 'Googleマップの認証エラーが発生しました',
      });
      setShowSpotList(true);
    });

    if (authFailed) {
      return () => {
        cancelled = true;
        unsubscribeAuthFailure();
      };
    }

    loadGoogleMapsApi(trimmedApiKey)
      .then((loaded) => {
        if (cancelled || authFailed || !mapContainerRef.current) return;

        loadedApiRef.current = loaded;
        const map = new loaded.maps.Map(mapContainerRef.current, {
          center: FUKUOKA_CENTER,
          zoom: DEFAULT_ZOOM,
          ...(trimmedMapId ? { mapId: trimmedMapId } : {}),
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true,
          gestureHandling: 'cooperative',
        });

        const infoWindow = new loaded.maps.InfoWindow({ maxWidth: 280 });
        mapClickListener = map.addListener('click', () => {
          infoWindow.close();
          setSelectedSlug(null);
        });
        infoCloseListener = infoWindow.addListener('closeclick', () => {
          setSelectedSlug(null);
        });

        mapInstanceRef.current = map;
        infoWindowRef.current = infoWindow;
        setMapState({ status: 'ready' });
      })
      .catch((err: unknown) => {
        if (cancelled || authFailed) return;
        const message =
          err instanceof Error ? err.message : 'Googleマップの読み込みに失敗しました';
        setMapState({ status: 'error', message });
        setShowSpotList(true);
      });

    return () => {
      cancelled = true;
      unsubscribeAuthFailure();
      mapClickListener?.remove();
      infoCloseListener?.remove();
      for (const cleanup of markerCleanupsRef.current) {
        cleanup();
      }
      markerCleanupsRef.current = [];
      for (const marker of markersRef.current.values()) {
        clearMarker(marker);
      }
      markersRef.current.clear();
      infoWindowRef.current?.close();
      mapInstanceRef.current = null;
      infoWindowRef.current = null;
    };
  }, [trimmedApiKey, trimmedMapId]);

  // 2. フィルタ後スポットに応じたマーカー再描画と表示範囲フィット
  useEffect(() => {
    if (mapState.status !== 'ready') return;
    const map = mapInstanceRef.current;
    const loaded = loadedApiRef.current;
    const infoWindow = infoWindowRef.current;
    if (!map || !loaded) return;

    const cleanups: CleanupFn[] = [];
    const nextMarkers = new Map<string, ActiveMarker>();
    const useAdvanced = Boolean(
      trimmedMapId && loaded.marker.AdvancedMarkerElement && loaded.marker.PinElement,
    );
    const bounds = new loaded.core.LatLngBounds();

    for (const spot of filteredSpots) {
      const visual = CATEGORY_VISUALS[spot.category];
      const position = { lat: spot.lat, lng: spot.lng };
      bounds.extend(position);

      if (useAdvanced && loaded.marker.AdvancedMarkerElement && loaded.marker.PinElement) {
        const pin = new loaded.marker.PinElement({
          background: visual.pinFill,
          borderColor: visual.pinBorder,
          glyphColor: visual.pinGlyph,
          scale: 1.05,
        });
        // 新旧 Google Maps JS API 両対応（PinElement が HTMLElement 自身または .element を持つ）
        const pinContent = pin.element ?? (pin as unknown as HTMLElement);
        const marker = new loaded.marker.AdvancedMarkerElement({
          map,
          position,
          title: `${spot.title}（${spot.categoryLabel}）`,
          content: pinContent,
          gmpClickable: true,
        });

        const onClick = () => setSelectedSlug(spot.slug);
        if (typeof marker.addEventListener === 'function') {
          marker.addEventListener('gmp-click', onClick);
          cleanups.push(() => marker.removeEventListener?.('gmp-click', onClick));
        } else if (typeof marker.addListener === 'function') {
          const listener = marker.addListener('gmp-click', onClick);
          cleanups.push(() => listener.remove());
        }
        nextMarkers.set(spot.slug, marker);
      } else if (loaded.marker.Marker) {
        const marker = new loaded.marker.Marker({
          map,
          position,
          title: `${spot.title}（${spot.categoryLabel}）`,
          icon: {
            path: PIN_SVG_PATH,
            fillColor: visual.pinFill,
            fillOpacity: 1,
            strokeColor: visual.pinBorder,
            strokeWeight: 1.5,
            scale: 1.6,
            anchor: new loaded.core.Point(12, 22),
          },
        });
        const listener = marker.addListener('click', () => setSelectedSlug(spot.slug));
        cleanups.push(() => listener.remove());
        nextMarkers.set(spot.slug, marker);
      }
    }

    markersRef.current = nextMarkers;
    markerCleanupsRef.current = cleanups;

    if (filteredSpots.length === 0) {
      map.setCenter(FUKUOKA_CENTER);
      map.setZoom(DEFAULT_ZOOM);
    } else if (filteredSpots.length === 1) {
      map.setCenter({ lat: filteredSpots[0].lat, lng: filteredSpots[0].lng });
      map.setZoom(SINGLE_SPOT_ZOOM);
    } else {
      map.fitBounds(bounds, 48);
      const clampListener = loaded.core.event?.addListenerOnce(map, 'idle', () => {
        const currentZoom = map.getZoom();
        if (typeof currentZoom === 'number' && currentZoom > MAX_FIT_BOUNDS_ZOOM) {
          map.setZoom(MAX_FIT_BOUNDS_ZOOM);
        }
      });
      if (clampListener) {
        cleanups.push(() => clampListener.remove());
      }
    }

    return () => {
      infoWindow?.close();
      for (const cleanup of cleanups) {
        cleanup();
      }
      for (const marker of nextMarkers.values()) {
        clearMarker(marker);
      }
      if (markersRef.current === nextMarkers) {
        markersRef.current = new Map();
      }
      if (markerCleanupsRef.current === cleanups) {
        markerCleanupsRef.current = [];
      }
    };
  }, [mapState.status, filteredSpots, trimmedMapId]);

  // 3. 選択中スポットの InfoWindow 表示 & Escape キー閉じ
  useEffect(() => {
    if (mapState.status !== 'ready') return;
    const map = mapInstanceRef.current;
    const infoWindow = infoWindowRef.current;
    if (!map || !infoWindow) return;

    if (!selectedSpot) {
      infoWindow.close();
      return;
    }

    const marker = markersRef.current.get(selectedSpot.slug);
    if (!marker) {
      infoWindow.close();
      return;
    }

    infoWindow.setContent(buildInfoWindowDom(selectedSpot));
    infoWindow.open({ map, anchor: marker });
    map.panTo({ lat: selectedSpot.lat, lng: selectedSpot.lng });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedSlug(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mapState.status, selectedSpot]);

  const handleCategorySelect = (nextCategory: RunspotCategoryFilter) => {
    setActiveCategory(nextCategory);
    setSelectedSlug(null);
  };

  const handleSpotListFocus = (spot: RunspotMapSpot) => {
    if (selectedSlug === spot.slug) {
      // 同一スポット再選択時はパン移動後の再フォーカスにも対応する
      const map = mapInstanceRef.current;
      const infoWindow = infoWindowRef.current;
      const marker = markersRef.current.get(spot.slug);
      if (map && infoWindow && marker) {
        infoWindow.setContent(buildInfoWindowDom(spot));
        infoWindow.open({ map, anchor: marker });
        map.panTo({ lat: spot.lat, lng: spot.lng });
      }
    } else {
      setSelectedSlug(spot.slug);
    }
    mapContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  return (
    <section
      aria-labelledby="runspot-map-heading"
      className="mb-12 rounded-xl border border-[var(--neutral-300)] bg-[var(--neutral-50)] p-4 md:p-6"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-4">
        <div>
          <h2 id="runspot-map-heading" className="text-xl md:text-2xl font-extrabold text-[var(--neutral-900)] mb-1">
            マップから探す
          </h2>
          <p className="text-sm text-[var(--neutral-500)] mb-0">
            ピンを押すと施設の概要が表示され、詳細記事へ移動できます。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--neutral-600)]">
          <span className="inline-flex items-center gap-1.5">
            <span className={`inline-block h-3 w-3 rounded-full ${CATEGORY_VISUALS.training.dotClass}`} aria-hidden="true" />
            公園・練習場所
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className={`inline-block h-3 w-3 rounded-full ${CATEGORY_VISUALS.stadium.dotClass}`} aria-hidden="true" />
            陸上競技場
          </span>
        </div>
      </div>

      {/* カテゴリ絞り込みピル */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div role="group" aria-label="マップのカテゴリ絞り込み" className="flex flex-wrap gap-2">
          {FILTER_OPTIONS.map((option) => {
            const isActive = activeCategory === option.value;
            const count = counts[option.value];
            const activeClass =
              option.value === 'all'
                ? 'bg-[var(--green-600)] text-[var(--neutral-50)] border-[var(--green-600)]'
                : CATEGORY_VISUALS[option.value].activeFilterClass;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => handleCategorySelect(option.value)}
                aria-pressed={isActive}
                className={
                  'inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors min-h-[44px] shrink-0 whitespace-nowrap ' +
                  (isActive
                    ? activeClass
                    : 'bg-white text-[var(--neutral-700)] border-[var(--neutral-300)] hover:border-[var(--green-600)] hover:text-[var(--green-600)]')
                }
              >
                {option.value !== 'all' && !isActive && (
                  <span
                    className={`inline-block h-2.5 w-2.5 rounded-full ${CATEGORY_VISUALS[option.value].dotClass}`}
                    aria-hidden="true"
                  />
                )}
                <span>{option.label}</span>
                <span className={isActive ? 'text-xs' : 'text-xs text-[var(--neutral-500)]'}>({count})</span>
              </button>
            );
          })}
        </div>

        <p className="text-sm text-[var(--neutral-500)] mb-0" role="status" aria-live="polite">
          表示中: <strong className="text-[var(--neutral-900)]">{filteredSpots.length}</strong> 件
        </p>
      </div>

      {/* マップ表示領域 */}
      {mapState.status === 'no-key' ? (
        <div
          role="status"
          className="rounded-lg border border-dashed border-[var(--neutral-300)] bg-[var(--neutral-100)] p-6 text-center"
        >
          <p className="font-semibold text-[var(--neutral-800)] mb-1">
            現在マップ表示を準備中です
          </p>
          <p className="text-sm text-[var(--neutral-500)] mb-0">
            下のスポット一覧またはカテゴリから各施設の記事をご覧いただけます。
          </p>
        </div>
      ) : (
        <div className="relative w-full h-[380px] md:h-[460px] lg:h-[520px] rounded-lg overflow-hidden border border-[var(--neutral-300)] bg-[var(--neutral-100)]">
          <div
            ref={mapContainerRef}
            className="w-full h-full"
            role="region"
            aria-label="福岡のランニングスポット Googleマップ"
          />

          {mapState.status === 'loading' && (
            <div
              role="status"
              aria-live="polite"
              className="absolute inset-0 flex flex-col items-center justify-center bg-[var(--neutral-100)]/90 text-[var(--neutral-600)] gap-2"
            >
              <span className="inline-block h-7 w-7 rounded-full border-2 border-[var(--green-600)] border-t-transparent animate-spin" aria-hidden="true" />
              <span className="text-sm font-medium">マップを読み込み中…</span>
            </div>
          )}

          {mapState.status === 'error' && (
            <div
              role="alert"
              className="absolute inset-0 flex flex-col items-center justify-center bg-[var(--neutral-100)]/95 p-6 text-center"
            >
              <p className="font-semibold text-[var(--neutral-900)] mb-1">
                マップを読み込めませんでした
              </p>
              <p className="text-sm text-[var(--neutral-600)] mb-0">
                {mapState.message}。下のスポット一覧から各記事へアクセスできます。
              </p>
            </div>
          )}
        </div>
      )}

      {/* フィルタ結果または登録済みスポットが 0 件の Empty State */}
      {filteredSpots.length === 0 && (
        <div
          role="status"
          className="mt-4 rounded-lg border border-[var(--neutral-200)] bg-white p-5 text-center"
        >
          {spots.length === 0 ? (
            <>
              <p className="font-semibold text-[var(--neutral-800)] mb-1">
                マップに表示できるスポットがまだ登録されていません
              </p>
              <p className="text-sm text-[var(--neutral-500)] mb-0">
                公開済みの記事に「スポット情報」表の住所行または緯度・経度が追加されると、自動的にピンが表示されます。
              </p>
            </>
          ) : (
            <>
              <p className="font-semibold text-[var(--neutral-800)] mb-2">
                選択中のカテゴリに該当するスポットがありません
              </p>
              <button
                type="button"
                onClick={() => handleCategorySelect('all')}
                className="inline-flex items-center justify-center rounded-lg bg-[var(--green-600)] px-5 py-2.5 text-sm font-semibold text-[var(--neutral-50)] hover:bg-[var(--green-700)] transition-colors min-h-[44px]"
              >
                すべて表示に戻す
              </button>
            </>
          )}
        </div>
      )}

      {/* キーボード操作 & 代替アクセス用のスポット一覧パネル */}
      {filteredSpots.length > 0 && (
        <div className="mt-4 border-t border-[var(--neutral-200)] pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowSpotList((prev) => !prev)}
              aria-expanded={showSpotList}
              aria-controls="runspot-map-spot-list"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--green-700)] hover:text-[var(--green-800)] min-h-[44px] px-2 -ml-2"
            >
              <span>{showSpotList ? 'マップ掲載スポット一覧を閉じる' : `マップ掲載スポット一覧を表示（${filteredSpots.length}件）`}</span>
              <span aria-hidden="true">{showSpotList ? '▲' : '▼'}</span>
            </button>
            {unresolvedCount > 0 && (
              <p className="text-xs text-[var(--neutral-500)] mb-0">
                ※ 住所未解決の記事 {unresolvedCount} 件は下部のカテゴリ一覧からご覧いただけます
              </p>
            )}
          </div>

          {showSpotList && (
            <ul
              id="runspot-map-spot-list"
              className="mt-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3"
            >
              {filteredSpots.map((spot) => {
                const visual = CATEGORY_VISUALS[spot.category];
                const isSelected = selectedSpot?.slug === spot.slug;
                return (
                  <li
                    key={spot.slug}
                    className={
                      'flex flex-col h-full rounded-lg border bg-white p-3.5 transition-colors ' +
                      (isSelected
                        ? 'border-[var(--green-600)] ring-1 ring-[var(--green-600)]'
                        : 'border-[var(--neutral-200)]')
                    }
                  >
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold shrink-0 whitespace-nowrap ${visual.badgeClass}`}
                      >
                        {spot.categoryLabel}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[var(--neutral-900)] mb-1 line-clamp-2">
                      {spot.title}
                    </h3>
                    {spot.address && (
                      <p className="text-xs text-[var(--neutral-500)] mb-3 line-clamp-2">
                        {spot.address}
                      </p>
                    )}
                    <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
                      {mapState.status === 'ready' && (
                        <button
                          type="button"
                          onClick={() => handleSpotListFocus(spot)}
                          className="inline-flex items-center justify-center rounded-md border border-[var(--neutral-300)] bg-[var(--neutral-50)] px-3 py-2 text-xs font-semibold text-[var(--neutral-700)] hover:border-[var(--green-600)] hover:text-[var(--green-700)] min-h-[44px]"
                        >
                          地図で見る
                        </button>
                      )}
                      {isSafePostHref(spot.href) && (
                        <a
                          href={spot.href}
                          className="inline-flex items-center justify-center rounded-md bg-[var(--green-600)] px-3.5 py-2 text-xs font-semibold text-[var(--neutral-50)] hover:bg-[var(--green-700)] transition-colors min-h-[44px] ml-auto"
                        >
                          記事を見る →
                        </a>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
