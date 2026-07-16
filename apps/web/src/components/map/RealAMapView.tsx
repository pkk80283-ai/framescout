import { useEffect, useRef, useState } from 'react';
import * as AMapLoader from '@amap/amap-jsapi-loader';
import type { RecommendedSpot } from '../../types';

type Coordinates = [number, number];
type MapStatus = 'loading' | 'ready' | 'error';

interface Props {
  spots: RecommendedSpot[];
  selectedId: string;
  onSelect: (id: string) => void;
}

interface AMapMarkerInstance {
  off: (eventName: 'click', handler: () => void) => void;
  on: (eventName: 'click', handler: () => void) => void;
}

interface AMapMapInstance {
  add: (markers: AMapMarkerInstance[]) => void;
  destroy: () => void;
  off: (eventName: 'complete', handler: () => void) => void;
  on: (eventName: 'complete', handler: () => void) => void;
  panTo: (position: Coordinates, duration?: number) => void;
  remove: (markers: AMapMarkerInstance[]) => void;
  resize: () => void;
}

interface AMapNamespace {
  Map: new (
    container: HTMLElement,
    options: {
      center: Coordinates;
      doubleClickZoom: boolean;
      dragEnable: boolean;
      features: Array<'bg' | 'road' | 'building' | 'point'>;
      keyboardEnable: boolean;
      mapStyle: string;
      resizeEnable: boolean;
      scrollWheel: boolean;
      showLabel: boolean;
      touchZoom: boolean;
      viewMode: '2D';
      zoom: number;
    },
  ) => AMapMapInstance;
  Marker: new (options: {
    anchor: 'center';
    content: HTMLElement;
    position: Coordinates;
    title: string;
    zIndex: number;
  }) => AMapMarkerInstance;
}

interface MarkerRecord {
  clickHandler: () => void;
  element: HTMLButtonElement;
  marker: AMapMarkerInstance;
  spotId: string;
}

type AMapWindow = Window & {
  _AMapSecurityConfig?: {
    securityJsCode: string;
  };
};

const HANGZHOU_CENTER: Coordinates = [120.155, 30.245];
const LOAD_TIMEOUT_MS = 5_000;

let loaderPromise: Promise<AMapNamespace> | null = null;

function loadAMap(key: string, securityJsCode: string) {
  (window as AMapWindow)._AMapSecurityConfig = { securityJsCode };

  if (!loaderPromise) {
    loaderPromise = AMapLoader.load({
      key,
      version: '2.0',
    }) as Promise<AMapNamespace>;
  }

  return loaderPromise;
}

function hasValidCoordinates(item: RecommendedSpot) {
  const { lng, lat } = item.spot;
  return Number.isFinite(lng)
    && Number.isFinite(lat)
    && lng >= -180
    && lng <= 180
    && lat >= -90
    && lat <= 90;
}

function applyMarkerState(element: HTMLButtonElement, selected: boolean) {
  element.dataset.selected = String(selected);
  element.setAttribute('aria-pressed', String(selected));
  element.style.borderColor = selected ? '#FF9F0A' : 'rgba(255, 255, 255, 0.82)';
  element.style.boxShadow = selected
    ? '0 0 0 4px rgba(255, 159, 10, 0.26), 0 8px 22px rgba(0, 0, 0, 0.32)'
    : '0 6px 18px rgba(0, 0, 0, 0.3)';
  element.style.transform = selected ? 'scale(1.08)' : 'scale(1)';
}

function createMarkerElement(item: RecommendedSpot, selected: boolean) {
  const element = document.createElement('button');
  element.type = 'button';
  element.dataset.spotId = item.spot.id;
  element.setAttribute('aria-label', `选择地点：${item.spot.name}`);
  element.title = `${item.spot.name} · 推荐 ${Math.round(item.score.finalScore)}`;
  element.textContent = String(Math.round(item.score.finalScore));
  element.style.width = '40px';
  element.style.height = '40px';
  element.style.display = 'flex';
  element.style.alignItems = 'center';
  element.style.justifyContent = 'center';
  element.style.padding = '0';
  element.style.borderWidth = '3px';
  element.style.borderStyle = 'solid';
  element.style.borderRadius = '9999px';
  element.style.background = '#0A0A0F';
  element.style.color = '#FFFFFF';
  element.style.fontFamily = 'inherit';
  element.style.fontSize = '11px';
  element.style.fontWeight = '700';
  element.style.lineHeight = '1';
  element.style.cursor = 'pointer';
  element.style.touchAction = 'manipulation';
  element.style.transition = 'border-color 180ms ease, box-shadow 180ms ease, transform 180ms ease';
  applyMarkerState(element, selected);
  return element;
}

export default function RealAMapView({ spots, selectedId, onSelect }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<AMapMapInstance | null>(null);
  const amapRef = useRef<AMapNamespace | null>(null);
  const markerRecordsRef = useRef<MarkerRecord[]>([]);
  const onSelectRef = useRef(onSelect);
  const [status, setStatus] = useState<MapStatus>('loading');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    const key = import.meta.env.VITE_AMAP_KEY?.trim() ?? '';
    const securityJsCode = import.meta.env.VITE_AMAP_SECURITY_JSCODE?.trim() ?? '';
    let disposed = false;
    let failed = false;
    let mapInstance: AMapMapInstance | null = null;
    let completeTimer = 0;
    let resizeTimer = 0;

    const handleComplete = () => {
      if (disposed || failed || !mapInstance) return;
      window.clearTimeout(completeTimer);
      setStatus('ready');
      mapInstance.resize();
      resizeTimer = window.setTimeout(() => {
        mapInstance?.resize();
      }, 200);
    };

    const clearMarkers = () => {
      const records = markerRecordsRef.current;
      for (const record of records) {
        record.marker.off('click', record.clickHandler);
      }
      if (mapInstance && records.length > 0) {
        mapInstance.remove(records.map((record) => record.marker));
      }
      markerRecordsRef.current = [];
    };

    const destroyMap = () => {
      clearMarkers();
      if (mapInstance) {
        mapInstance.off('complete', handleComplete);
        mapInstance.destroy();
        mapInstance = null;
      }
      mapRef.current = null;
      amapRef.current = null;
      containerRef.current?.replaceChildren();
    };

    const fail = (message: string) => {
      if (disposed || failed) return;
      failed = true;
      window.clearTimeout(completeTimer);
      window.clearTimeout(resizeTimer);
      destroyMap();
      console.error(`[RealAMap] ${message}`);
      setErrorMessage(message);
      setStatus('error');
    };

    setStatus('loading');
    setErrorMessage('');

    if (!key || !securityJsCode) {
      const missingVariables = [
        !key ? 'VITE_AMAP_KEY' : '',
        !securityJsCode ? 'VITE_AMAP_SECURITY_JSCODE' : '',
      ].filter(Boolean).join('、');
      fail(`缺少高德地图环境变量：${missingVariables}`);
      return () => {
        disposed = true;
        destroyMap();
      };
    }

    completeTimer = window.setTimeout(() => {
      fail('高德地图在 5 秒内未完成加载');
    }, LOAD_TIMEOUT_MS);

    void loadAMap(key, securityJsCode)
      .then((AMap) => {
        if (disposed || failed) return;
        const container = containerRef.current;
        if (!container) {
          fail('找不到高德地图容器');
          return;
        }

        amapRef.current = AMap;
        mapInstance = new AMap.Map(container, {
          viewMode: '2D',
          center: HANGZHOU_CENTER,
          zoom: 13,
          mapStyle: 'amap://styles/normal',
          showLabel: true,
          features: ['bg', 'road', 'building', 'point'],
          resizeEnable: true,
          dragEnable: true,
          touchZoom: true,
          scrollWheel: true,
          doubleClickZoom: true,
          keyboardEnable: true,
        });
        mapRef.current = mapInstance;
        mapInstance.on('complete', handleComplete);
      })
      .catch(() => {
        fail('高德地图 Loader 加载失败');
      });

    return () => {
      disposed = true;
      window.clearTimeout(completeTimer);
      window.clearTimeout(resizeTimer);
      destroyMap();
    };
  }, []);

  useEffect(() => {
    const AMap = amapRef.current;
    const map = mapRef.current;
    if (status !== 'ready' || !AMap || !map) return;

    const validSpots = spots.filter(hasValidCoordinates);
    const records = validSpots.map((item) => {
      const element = createMarkerElement(item, item.spot.id === selectedId);
      const marker = new AMap.Marker({
        anchor: 'center',
        content: element,
        position: [item.spot.lng, item.spot.lat],
        title: item.spot.name,
        zIndex: item.spot.id === selectedId ? 120 : 100,
      });
      const clickHandler = () => onSelectRef.current(item.spot.id);
      marker.on('click', clickHandler);
      return { clickHandler, element, marker, spotId: item.spot.id };
    });

    if (records.length > 0) {
      map.add(records.map((record) => record.marker));
    }
    markerRecordsRef.current = records;

    return () => {
      for (const record of records) {
        record.marker.off('click', record.clickHandler);
      }
      if (mapRef.current && records.length > 0) {
        mapRef.current.remove(records.map((record) => record.marker));
      }
      if (markerRecordsRef.current === records) {
        markerRecordsRef.current = [];
      }
    };
  }, [spots, status]);

  useEffect(() => {
    for (const record of markerRecordsRef.current) {
      applyMarkerState(record.element, record.spotId === selectedId);
    }

    const selectedSpot = spots.find(
      (item) => item.spot.id === selectedId && hasValidCoordinates(item),
    );
    if (selectedSpot && mapRef.current) {
      mapRef.current.panTo([selectedSpot.spot.lng, selectedSpot.spot.lat], 240);
    }
  }, [selectedId, spots, status]);

  return (
    <div
      className="relative h-full min-h-[600px] w-full touch-none overflow-hidden overscroll-contain"
      data-real-amap-state={status}
    >
      <div
        ref={containerRef}
        aria-label="杭州地点真实地图"
        className="pointer-events-auto visible absolute inset-0 z-0 h-full w-full bg-transparent opacity-100"
      />

      {status === 'loading' && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#0A0A0F]">
          <div className="text-center">
            <span className="mx-auto block h-8 w-8 animate-spin rounded-full border border-white/15 border-t-white" />
            <p className="fs-meta mt-4 text-white/45">LOADING AMAP</p>
          </div>
        </div>
      )}

      {status === 'error' && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#0A0A0F] px-6 text-center">
          <div>
            <p className="text-[18px] font-medium text-white">高德地图加载失败</p>
            <p className="mt-2 text-[13px] leading-5 text-white/55">{errorMessage}</p>
          </div>
        </div>
      )}
    </div>
  );
}
