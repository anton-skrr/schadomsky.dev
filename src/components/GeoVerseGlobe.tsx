import { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';

export interface WorldCountry {
  id: string;
  iso2: string;
  de: string;
  en: string;
  c: string;
  pt: [number, number]; // [lon, lat]
  r: number[][]; // flat [lon, lat, lon, lat, ...]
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
const RAD = 180 / Math.PI;
const DEFAULT_LON = 12;
const DEFAULT_LAT = 30;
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

function project(
  lonDeg: number,
  latDeg: number,
  centerLonRad: number,
  centerLatRad: number,
  radius: number,
  cx: number,
  cy: number
): { x: number; y: number; visible: boolean; z: number } {
  const lon = lonDeg * DEG;
  const lat = latDeg * DEG;
  const dLon = lon - centerLonRad;

  const sinLat = Math.sin(lat);
  const cosLat = Math.cos(lat);
  const sinCLat = Math.sin(centerLatRad);
  const cosCLat = Math.cos(centerLatRad);
  const cosDLon = Math.cos(dLon);

  const z = sinCLat * sinLat + cosCLat * cosLat * cosDLon;
  const x = cx + radius * cosLat * Math.sin(dLon);
  const y = cy - radius * (cosCLat * sinLat - sinCLat * cosLat * cosDLon);
  return { x, y, visible: z >= 0, z };
}

function inverseProject(
  px: number,
  py: number,
  centerLonRad: number,
  centerLatRad: number,
  radius: number,
  cx: number,
  cy: number
): [number, number] | null {
  const x = (px - cx) / radius;
  const y = (cy - py) / radius;
  const rho = Math.hypot(x, y);
  if (rho > 1) return null;
  if (rho < 1e-6) {
    return [centerLonRad * RAD, centerLatRad * RAD];
  }
  const c = Math.asin(Math.min(1, rho));
  const sinC = Math.sin(c);
  const cosC = Math.cos(c);
  const sinCLat = Math.sin(centerLatRad);
  const cosCLat = Math.cos(centerLatRad);

  const lat = Math.asin(Math.max(-1, Math.min(1, cosC * sinCLat + (y * sinC * cosCLat) / rho)));
  const lon =
    centerLonRad + Math.atan2(x * sinC, rho * cosCLat * cosC - y * sinCLat * sinC);

  let lonDeg = lon * RAD;
  while (lonDeg > 180) lonDeg -= 360;
  while (lonDeg < -180) lonDeg += 360;
  return [lonDeg, lat * RAD];
}

function pointInRing(lon: number, lat: number, flat: number[]): boolean {
  let inside = false;
  const len = flat.length;
  for (let i = 0, j = len - 2; i < len; j = i, i += 2) {
    const xi = flat[i];
    const yi = flat[i + 1];
    const xj = flat[j];
    const yj = flat[j + 1];
    // Skip wrap-around segments crossing the antimeridian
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
  return 2 * Math.asin(Math.min(1, Math.sqrt(a))) * RAD;
}

function createStars(count: number): { x: number; y: number; r: number; a: number }[] {
  let seed = 42137;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };
  return Array.from({ length: count }, () => ({
    x: rand(),
    y: rand(),
    r: 0.4 + rand() * 1.15,
    a: 0.2 + rand() * 0.65,
  }));
}

export function GeoVerseGlobe({
  countryCounts,
  focusIso2,
  onWorldLoaded,
}: GeoVerseGlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [countries, setCountries] = useState<WorldCountry[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const [zoom, setZoom] = useState(DEFAULT_ZOOM);
  const [hover, setHover] = useState<HoverInfo | null>(null);

  const stars = useMemo(() => createStars(110), []);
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

  autoRotateRef.current = autoRotate;
  countsRef.current = countryCounts;
  countriesRef.current = countries;
  viewRef.current.zoom = zoom;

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
    if (!focusIso2 || countries.length === 0) return;
    const match = countries.find((c) => c.iso2 === focusIso2);
    if (!match) return;
    targetRef.current = {
      lon: match.pt[0],
      lat: Math.max(-68, Math.min(72, match.pt[1])),
    };
    setAutoRotate(false);
  }, [focusIso2, countries]);

  // Main animation & rendering loop
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const draw = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const view = viewRef.current;
      if (targetRef.current && !dragRef.current.active) {
        const dLon = normalizeLonDiff((targetRef.current.lon - view.lon) * DEG) * RAD;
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
        view.lon = ((view.lon + dt * 6.5 + 540) % 360) - 180;
      }

      const canvas = canvasRef.current;
      const wrap = wrapRef.current;
      if (!canvas || !wrap) {
        rafId = requestAnimationFrame(draw);
        return;
      }

      const rect = wrap.getBoundingClientRect();
      const width = Math.max(240, Math.round(rect.width));
      const height = Math.max(260, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        rafId = requestAnimationFrame(draw);
        return;
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Deep space backdrop
      const spaceGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.48,
        10,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.75
      );
      spaceGrad.addColorStop(0, '#0a1628');
      spaceGrad.addColorStop(0.55, '#050b16');
      spaceGrad.addColorStop(1, '#02050b');
      ctx.fillStyle = spaceGrad;
      ctx.fillRect(0, 0, width, height);

      // Starfield
      for (const s of stars) {
        ctx.fillStyle = `rgba(226, 232, 240, ${s.a})`;
        ctx.beginPath();
        ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      const cx = width / 2;
      const cy = height / 2;
      const baseRadius = Math.min(width, height) * 0.42;
      const radius = baseRadius * view.zoom;
      const cLon = view.lon * DEG;
      const cLat = view.lat * DEG;

      // Outer atmospheric cyan glow (GEOVERSE look)
      const atmo = ctx.createRadialGradient(cx, cy, radius * 0.88, cx, cy, radius * 1.18);
      atmo.addColorStop(0, 'rgba(56, 189, 248, 0.24)');
      atmo.addColorStop(0.45, 'rgba(45, 212, 191, 0.1)');
      atmo.addColorStop(1, 'rgba(14, 165, 233, 0)');
      ctx.fillStyle = atmo;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.18, 0, Math.PI * 2);
      ctx.fill();

      // Clip to globe sphere
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.clip();

      // Ocean gradient
      const ocean = ctx.createRadialGradient(
        cx - radius * 0.28,
        cy - radius * 0.28,
        radius * 0.08,
        cx,
        cy,
        radius
      );
      ocean.addColorStop(0, '#0f2544');
      ocean.addColorStop(0.55, '#081426');
      ocean.addColorStop(1, '#040a14');
      ctx.fillStyle = ocean;
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

      // Subtle graticule lines
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.09)';
      ctx.lineWidth = 0.7;
      for (let lat = -60; lat <= 60; lat += 30) {
        ctx.beginPath();
        let started = false;
        for (let lon = -180; lon <= 180; lon += 6) {
          const p = project(lon, lat, cLon, cLat, radius, cx, cy);
          if (!p.visible) {
            started = false;
            continue;
          }
          if (!started) {
            ctx.moveTo(p.x, p.y);
            started = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        }
        ctx.stroke();
      }
      for (let lon = -180; lon < 180; lon += 30) {
        ctx.beginPath();
        let started = false;
        for (let lat = -84; lat <= 84; lat += 6) {
          const p = project(lon, lat, cLon, cLat, radius, cx, cy);
          if (!p.visible) {
            started = false;
            continue;
          }
          if (!started) {
            ctx.moveTo(p.x, p.y);
            started = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        }
        ctx.stroke();
      }

      const activeCounts = countsRef.current;
      let maxCount = 1;
      for (const v of Object.values(activeCounts)) {
        if (v > maxCount) maxCount = v;
      }

      const drawCountry = (country: WorldCountry, isLit: boolean, isHovered: boolean) => {
        const count = activeCounts[country.iso2] ?? 0;
        const norm = isLit ? Math.log1p(count) / Math.log1p(maxCount) : 0;

        ctx.beginPath();
        let hasVisible = false;
        for (const ring of country.r) {
          let penDown = false;
          for (let i = 0; i < ring.length - 1; i += 2) {
            const p = project(ring[i], ring[i + 1], cLon, cLat, radius, cx, cy);
            if (p.visible) {
              hasVisible = true;
              if (!penDown) {
                ctx.moveTo(p.x, p.y);
                penDown = true;
              } else {
                ctx.lineTo(p.x, p.y);
              }
            } else {
              // Clamp horizon vertices gently so polygons near the limb stay closed
              const dx = p.x - cx;
              const dy = p.y - cy;
              const d = Math.hypot(dx, dy) || 1;
              const hx = cx + (dx / d) * radius;
              const hy = cy + (dy / d) * radius;
              if (!penDown) {
                ctx.moveTo(hx, hy);
                penDown = true;
              } else {
                ctx.lineTo(hx, hy);
              }
            }
          }
          if (penDown) ctx.closePath();
        }
        if (!hasVisible) return;

        if (isLit) {
          const alpha = 0.56 + norm * 0.36;
          ctx.save();
          ctx.shadowColor = 'rgba(251, 191, 36, 0.72)';
          ctx.shadowBlur = isHovered ? 16 : 8 + norm * 8;
          ctx.fillStyle = isHovered
            ? `rgba(253, 224, 71, 0.92)`
            : `rgba(245, 185, 66, ${alpha.toFixed(2)})`;
          ctx.fill();
          ctx.restore();

          ctx.strokeStyle = isHovered ? '#fef08a' : 'rgba(253, 230, 138, 0.95)';
          ctx.lineWidth = isHovered ? 1.5 : 1.05;
          ctx.stroke();
        } else {
          ctx.fillStyle = isHovered ? '#20334d' : '#131f30';
          ctx.fill();
          ctx.strokeStyle = isHovered
            ? 'rgba(45, 212, 191, 0.7)'
            : 'rgba(148, 163, 184, 0.24)';
          ctx.lineWidth = isHovered ? 1.1 : 0.65;
          ctx.stroke();
        }
      };

      const litList: WorldCountry[] = [];
      for (const country of countriesRef.current) {
        const isLit = (activeCounts[country.iso2] ?? 0) > 0;
        if (isLit) {
          litList.push(country);
        } else {
          drawCountry(country, false, hoverIsoRef.current === country.iso2);
        }
      }

      // Draw lit countries on top so their golden glow never gets clipped by neighbors
      for (const country of litList) {
        drawCountry(country, true, hoverIsoRef.current === country.iso2);
      }

      // Draw glowing centroid beacons so tiny states (LU, SG, MT, LI, ...) shine clearly
      const pulse = 0.85 + Math.sin(now * 0.004) * 0.15;
      for (const country of litList) {
        const p = project(country.pt[0], country.pt[1], cLon, cLat, radius, cx, cy);
        if (!p.visible || p.z < 0.1) continue;
        const glow = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, 7 * pulse);
        glow.addColorStop(0, 'rgba(254, 249, 195, 0.95)');
        glow.addColorStop(0.45, 'rgba(251, 191, 36, 0.55)');
        glow.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 7 * pulse, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore(); // end sphere clip

      // Crisp inner rim highlight
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.34)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [stars]);

  const hitTest = (clientX: number, clientY: number): HoverInfo | null => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return null;
    const rect = wrap.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    const radius = Math.min(rect.width, rect.height) * 0.42 * viewRef.current.zoom;
    const geo = inverseProject(
      px,
      py,
      viewRef.current.lon * DEG,
      viewRef.current.lat * DEG,
      radius,
      rect.width / 2,
      rect.height / 2
    );
    if (!geo) return null;
    const [lon, lat] = geo;

    // 1. Exact point-in-polygon check (lit countries prioritized)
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

    // 2. Fallback centroid match for microstates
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
      const sens = 0.34 / viewRef.current.zoom;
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
          aria-label="Interaktiver 3D-GEOVERSE-Globus mit beleuchteten Nutzerländern"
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
        <span className="gv-globe-hint">Ziehen zum Drehen · Hovern für Details</span>
      </div>
    </div>
  );
}
