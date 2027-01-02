import { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { GeoVerseEarth } from './geoverseEarth';

export interface WorldCountry {
  id: string;
  iso2: string;
  de: string;
  en: string;
  c: string;
  pt: [number, number];
  r: number[][];
}

interface WorldData {
  version: string;
  countries: WorldCountry[];
}

interface GeoVerseGlobeProps {
  countryCounts: Record<string, number>;
  focusIso2: string | null;
  onWorldLoaded?: (countries: WorldCountry[]) => void;
}

interface HoverInfo {
  country: WorldCountry;
  x: number;
  y: number;
  count: number;
}

const DEG = Math.PI / 180;
const DEFAULT_LON = 12;
const DEFAULT_LAT = 22;
const DEFAULT_ZOOM = 1;

let cachedWorldPromise: Promise<WorldData> | null = null;

export function loadWorldData(): Promise<WorldData> {
  if (!cachedWorldPromise) {
    cachedWorldPromise = fetch('/geoverse-world.json').then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json() as Promise<WorldData>;
    });
  }
  return cachedWorldPromise;
}

function normalizeLonDiff(diff: number): number {
  let d = diff;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return d;
}

function pointInRing(lon: number, lat: number, flat: number[]): boolean {
  let inside = false;
  const len = flat.length;
  for (let i = 0, j = len - 2; i < len; j = i, i += 2) {
    const xi = flat[i];
    const yi = flat[i + 1];
    const xj = flat[j];
    const yj = flat[j + 1];
    if (Math.abs(xi - xj) > 180) continue;
    const intersect =
      yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function angularDistDeg(lon1: number, lat1: number, lon2: number, lat2: number): number {
  const p1 = lat1 * DEG;
  const p2 = lat2 * DEG;
  const dp = (lat2 - lat1) * DEG;
  const dl = (lon2 - lon1) * DEG;
  const a =
    Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return 2 * Math.asin(Math.min(1, Math.sqrt(a))) * (180 / Math.PI);
}

export function GeoVerseGlobe({
  countryCounts,
  focusIso2,
  onWorldLoaded,
}: GeoVerseGlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const earthRef = useRef<GeoVerseEarth | null>(null);
  const [countries, setCountries] = useState<WorldCountry[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const [zoom, setZoom] = useState(DEFAULT_ZOOM);
  const [hover, setHover] = useState<HoverInfo | null>(null);

  const viewRef = useRef({ lon: DEFAULT_LON, lat: DEFAULT_LAT, zoom: DEFAULT_ZOOM });
  const targetRef = useRef<{ lon: number; lat: number } | null>(null);
  const dragRef = useRef<{ active: boolean; x: number; y: number; lon: number; lat: number }>({
    active: false,
    x: 0,
    y: 0,
    lon: DEFAULT_LON,
    lat: DEFAULT_LAT,
  });
  const autoRotateRef = useRef(autoRotate);
  const countsRef = useRef(countryCounts);
  const countriesRef = useRef(countries);
  const hoverIsoRef = useRef<string | null>(null);
  const earthReadyRef = useRef(false);

  autoRotateRef.current = autoRotate;
  countsRef.current = countryCounts;
  countriesRef.current = countries;
  viewRef.current.zoom = zoom;

  const iso3ByIso2 = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of countries) map.set(c.iso2, c.id);
    return map;
  }, [countries]);

  useEffect(() => {
    let active = true;
    loadWorldData()
      .then((data) => {
        if (!active) return;
        setCountries(data.countries);
        onWorldLoaded?.(data.countries);
      })
      .catch(() => {
        if (!active) return;
        setLoadError('Globus-Daten konnten nicht geladen werden.');
      });
    return () => {
      active = false;
    };
  }, [onWorldLoaded]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelled = false;
    GeoVerseEarth.create(canvas)
      .then((earth) => {
        if (cancelled) {
          earth.destroy();
          return;
        }
        earthRef.current = earth;
        earth.setCountryIndex(
          new Map(countriesRef.current.map((c) => [c.iso2, c.id]))
        );
        earthReadyRef.current = true;
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          const detail = err instanceof Error ? err.message : 'unbekannt';
          setLoadError(`Der 3D-Globus konnte nicht gestartet werden (${detail}).`);
        }
      });
    return () => {
      cancelled = true;
      earthReadyRef.current = false;
      earthRef.current?.destroy();
      earthRef.current = null;
    };
  }, []);

  useEffect(() => {
    earthRef.current?.setCountryIndex(iso3ByIso2);
  }, [iso3ByIso2]);

  useEffect(() => {
    if (!focusIso2 || countries.length === 0) return;
    const match = countries.find((c) => c.iso2 === focusIso2);
    if (!match) return;
    targetRef.current = {
      lon: match.pt[0],
      lat: Math.max(-68, Math.min(72, match.pt[1])),
    };
    setAutoRotate(false);
  }, [focusIso2, countries]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const next = viewRef.current.zoom + (e.deltaY > 0 ? -0.08 : 0.08);
      const clamped = Math.max(0.85, Math.min(2.1, Math.round(next * 100) / 100));
      viewRef.current.zoom = clamped;
      setZoom(clamped);
    };
    wrap.addEventListener('wheel', onWheel, { passive: false });
    return () => wrap.removeEventListener('wheel', onWheel);
  }, []);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    const started = lastTime;

    const draw = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const view = viewRef.current;
      if (targetRef.current && !dragRef.current.active) {
        const dLon = normalizeLonDiff((targetRef.current.lon - view.lon) * DEG) * (180 / Math.PI);
        const dLat = targetRef.current.lat - view.lat;
        const factor = 1 - Math.exp(-dt * 5.2);
        view.lon += dLon * factor;
        view.lat += dLat * factor;
        if (Math.abs(dLon) < 0.2 && Math.abs(dLat) < 0.2) {
          view.lon = targetRef.current.lon;
          view.lat = targetRef.current.lat;
          targetRef.current = null;
        }
      } else if (autoRotateRef.current && !dragRef.current.active) {
        view.lon = ((view.lon + dt * 4.2 + 540) % 360) - 180;
      }

      const canvas = canvasRef.current;
      const wrap = wrapRef.current;
      const earth = earthRef.current;
      if (canvas && wrap && earth && earthReadyRef.current) {
        const rect = wrap.getBoundingClientRect();
        const width = Math.max(240, Math.round(rect.width));
        const height = Math.max(260, Math.round(rect.height));
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        earth.setCountryIndex(
          new Map(countriesRef.current.map((c) => [c.iso2, c.id]))
        );
        const hoverIso = hoverIsoRef.current;
        const hitIndex = earth.setLitCountries(countsRef.current, hoverIso);
        earth.draw(width, height, dpr, {
          lat: view.lat,
          lon: view.lon,
          zoom: view.zoom,
          time: (now - started) / 1000,
          hitIndex: hoverIso ? hitIndex : 0,
        });
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const hitTest = (clientX: number, clientY: number): HoverInfo | null => {
    const wrap = wrapRef.current;
    const earth = earthRef.current;
    if (!wrap || !earth) return null;
    const rect = wrap.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    const geo = earth.pick(px, py, rect.width, rect.height, {
      lat: viewRef.current.lat,
      lon: viewRef.current.lon,
      zoom: viewRef.current.zoom,
      time: 0,
      hitIndex: 0,
    });
    if (!geo) return null;
    const { lon, lat } = geo;

    for (const country of countriesRef.current) {
      if ((countsRef.current[country.iso2] ?? 0) <= 0) continue;
      if (country.r.some((ring) => pointInRing(lon, lat, ring))) {
        return { country, x: px, y: py, count: countsRef.current[country.iso2] ?? 0 };
      }
    }
    for (const country of countriesRef.current) {
      if ((countsRef.current[country.iso2] ?? 0) > 0) continue;
      if (country.r.some((ring) => pointInRing(lon, lat, ring))) {
        return { country, x: px, y: py, count: 0 };
      }
    }

    let closest: WorldCountry | null = null;
    let bestDist = 7;
    for (const country of countriesRef.current) {
      const d = angularDistDeg(lon, lat, country.pt[0], country.pt[1]);
      if (d < bestDist) {
        bestDist = d;
        closest = country;
      }
    }
    if (closest) {
      return { country: closest, x: px, y: py, count: countsRef.current[closest.iso2] ?? 0 };
    }
    return null;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    targetRef.current = null;
    dragRef.current = {
      active: true,
      x: e.clientX,
      y: e.clientY,
      lon: viewRef.current.lon,
      lat: viewRef.current.lat,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    setHover(hitTest(e.clientX, e.clientY));
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragRef.current.active) {
      const dx = e.clientX - dragRef.current.x;
      const dy = e.clientY - dragRef.current.y;
      const sens = 0.28 / viewRef.current.zoom;
      viewRef.current.lon = ((dragRef.current.lon - dx * sens + 540) % 360) - 180;
      viewRef.current.lat = Math.max(-72, Math.min(72, dragRef.current.lat + dy * sens));
      setHover(null);
      hoverIsoRef.current = null;
      return;
    }

    const hit = hitTest(e.clientX, e.clientY);
    hoverIsoRef.current = hit?.country.iso2 ?? null;
    setHover(hit);
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  const handleReset = () => {
    targetRef.current = { lon: DEFAULT_LON, lat: DEFAULT_LAT };
    setZoom(DEFAULT_ZOOM);
    setAutoRotate(true);
  };

  return (
    <div className="gv-globe-card">
      <div
        ref={wrapRef}
        className="gv-globe-wrap"
        onMouseLeave={() => {
          hoverIsoRef.current = null;
          setHover(null);
        }}
      >
        <canvas
          ref={canvasRef}
          className="gv-globe-canvas"
          aria-label="Interaktiver GEOVERSE-Globus mit beleuchteten Nutzerländern"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        />

        {loadError && <div className="gv-globe-error">{loadError}</div>}

        <div className="gv-globe-controls" aria-label="Globus-Steuerung">
          <button
            type="button"
            className="gv-ctrl-btn"
            onClick={() => setAutoRotate((v) => !v)}
            title={autoRotate ? 'Rotation pausieren' : 'Rotation starten'}
            aria-label={autoRotate ? 'Rotation pausieren' : 'Rotation starten'}
          >
            {autoRotate ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
          </button>
          <button
            type="button"
            className="gv-ctrl-btn"
            onClick={() => setZoom((z) => Math.min(2.1, Math.round((z + 0.25) * 100) / 100))}
            title="Hineinzoomen"
            aria-label="Hineinzoomen"
          >
            <ZoomIn size={13} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="gv-ctrl-btn"
            onClick={() => setZoom((z) => Math.max(0.85, Math.round((z - 0.25) * 100) / 100))}
            title="Herauszoomen"
            aria-label="Herauszoomen"
          >
            <ZoomOut size={13} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="gv-ctrl-btn"
            onClick={handleReset}
            title="Ansicht zurücksetzen"
            aria-label="Ansicht zurücksetzen"
          >
            <RotateCcw size={13} aria-hidden="true" />
          </button>
        </div>

        {hover && (
          <div
            className="gv-tooltip"
            style={{
              left: Math.min(Math.max(hover.x + 12, 10), (wrapRef.current?.clientWidth ?? 320) - 180),
              top: Math.max(hover.y - 52, 10),
            }}
          >
            <div className="gv-tooltip-head">
              <strong>{hover.country.de}</strong>
              <span className="gv-tooltip-iso">{hover.country.iso2}</span>
            </div>
            <div className={`gv-tooltip-sub ${hover.count > 0 ? 'lit' : ''}`}>
              {hover.count > 0
                ? `Leuchtet · ${hover.count} ${hover.count === 1 ? 'Session' : 'Sessions'}`
                : 'Noch ohne Nutzer'}
            </div>
          </div>
        )}
      </div>

      <div className="gv-globe-legend">
        <span className="legend-item">
          <span className="gv-swatch gv-swatch-lit" />
          Mit Nutzern
        </span>
        <span className="legend-item">
          <span className="gv-swatch gv-swatch-dark" />
          Noch unentdeckt
        </span>
        <span className="gv-globe-hint">Ziehen zum Drehen · Scrollen zum Zoomen · NASA Blue Marble</span>
      </div>
    </div>
  );
}
