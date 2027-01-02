import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  Cpu,
  Gamepad2,
  Globe2,
  Layers,
  RefreshCw,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { GeoVerseGlobe, type WorldCountry } from './GeoVerseGlobe';

export interface GeoVersePublicStats {
  generatedAt: string;
  users: {
    registeredProfiles: number;
    linkedAccounts: number;
    onlineNow: number;
    inRooms: number;
    activeRooms: number;
  };
  countries: {
    total: number;
    counts: Record<string, number>;
  };
  activity: {
    windowDays: number;
    gamesStarted: number;
    gamesFinished: number;
    dailyFinishes: number;
    topModes: { mode: string; starts: number; finishes: number }[];
    platforms: Record<string, number>;
    languages: Record<string, number>;
  };
  technical: {
    protocol: number;
    languagesCount: number;
    hideAndSeekCities: number;
    countriesInDataset: number;
  };
}

const STATS_URL = 'https://geoverse.icu/public-stats';

const MODE_LABELS: Record<string, string> = {
  mapstrike: 'MapStrike',
  rareearth: 'Rare Earth',
  geogrid: 'GeoGrid',
  terratrace: 'TerraTrace',
  terradivide: 'TerraDivide',
  street: 'Street-Modus',
  hide_and_seek: 'Hide & Seek',
  pinpoint: 'PinPoint',
  atlas_puzzle: 'Atlas Puzzle',
  atlas_hunt: 'Atlas Hunt',
  flightpath: 'FlightPath',
  compass_run: 'Compass Run',
  borderquest: 'BorderQuest',
  routecraft: 'RouteCraft',
  flagforge: 'FlagForge',
  population_pro: 'Population Pro',
  capitals: 'Hauptstädte',
  flags: 'Flaggen',
};

function formatModeLabel(mode: string): string {
  return (
    MODE_LABELS[mode] ??
    mode
      .split('_')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ')
  );
}

const PLATFORM_LABELS: Record<string, string> = {
  web: 'Web',
  ios: 'iOS',
  android: 'Android',
  other: 'Sonstige',
};

export function GeoVerseShowcase() {
  const [stats, setStats] = useState<GeoVersePublicStats | null>(null);
  const [status, setStatus] = useState<'loading' | 'live' | 'offline'>('loading');
  const [lastError, setLastError] = useState<string | null>(null);
  const [worldCountries, setWorldCountries] = useState<WorldCountry[]>([]);
  const [focusIso2, setFocusIso2] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    setStatus((prev) => (prev === 'live' ? 'live' : 'loading'));
    setLastError(null);
    const load = async () => {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 12000);
      try {
        const res = await fetch(STATS_URL, {
          signal: controller.signal,
          cache: 'no-store',
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as GeoVersePublicStats;
        if (!json || typeof json !== 'object' || !json.users || !json.countries) {
          throw new Error('Ungültige Antwort');
        }
        return json;
      } finally {
        window.clearTimeout(timer);
      }
    };

    try {
      let json: GeoVersePublicStats;
      try {
        json = await load();
      } catch {
        json = await load();
      }
      setStats(json);
      setStatus('live');
    } catch {
      setStatus('offline');
      setLastError('Live-Endpunkt auf geoverse.icu ist noch nicht aktiv oder nicht erreichbar.');
    }
  }, []);

  useEffect(() => {
    void fetchStats();
  }, [fetchStats]);

  const countryNameByIso2 = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of worldCountries) {
      map.set(c.iso2, c.de);
    }
    return map;
  }, [worldCountries]);

  const countryCounts = stats?.countries.counts ?? {};
  const topCountries = useMemo(() => {
    return Object.entries(countryCounts)
      .filter(([, count]) => count > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
  }, [countryCounts]);

  const maxCountryCount = topCountries[0]?.[1] ?? 1;
  const maxModeStarts = stats?.activity.topModes[0]?.starts ?? 1;
  const datasetTotal = stats?.technical.countriesInDataset ?? 195;
  const countriesTotal = stats?.countries.total ?? 0;
  const worldPct =
    datasetTotal > 0 ? Math.min(100, Math.round((countriesTotal / datasetTotal) * 1000) / 10) : 0;

  const updatedLabel = useMemo(() => {
    if (!stats?.generatedAt) return '';
    try {
      return new Intl.DateTimeFormat('de-DE', {
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(stats.generatedAt));
    } catch {
      return '';
    }
  }, [stats?.generatedAt]);

  return (
    <div className="gv-showcase">
      <div className="gv-status-bar">
        <div className={`gv-live-pill ${status}`}>
          <span className="gv-live-dot" aria-hidden="true" />
          <span>
            {status === 'live'
              ? `Live von geoverse.icu${updatedLabel ? ` · ${updatedLabel} Uhr` : ''}`
              : status === 'loading'
                ? 'Lade Live-Daten von geoverse.icu…'
                : 'Live-API noch nicht erreichbar'}
          </span>
        </div>

        <button
          type="button"
          className="algo-mini-btn"
          onClick={() => void fetchStats()}
          disabled={status === 'loading'}
        >
          <RefreshCw size={11} className={status === 'loading' ? 'gv-spin' : ''} aria-hidden="true" />
          <span>Aktualisieren</span>
        </button>
      </div>

      {lastError && <p className="gv-offline-note">{lastError}</p>}

      <div className="gv-kpi-grid">
        <div className="gv-kpi-card">
          <div className="gv-kpi-head">
            <Users size={13} aria-hidden="true" />
            <span>Registrierte Nutzer</span>
          </div>
          <div className="gv-kpi-value">
            {stats ? stats.users.registeredProfiles.toLocaleString('de-DE') : '–'}
          </div>
          <div className="gv-kpi-sub">
            {stats
              ? `${stats.users.linkedAccounts} mit Google/Apple/E-Mail`
              : 'Live-Profile im Backend'}
          </div>
        </div>

        <div className="gv-kpi-card">
          <div className="gv-kpi-head">
            <Globe2 size={13} aria-hidden="true" />
            <span>Länder erleuchtet</span>
          </div>
          <div className="gv-kpi-value gv-kpi-gold">
            {stats ? `${countriesTotal} / ${datasetTotal}` : `– / ${datasetTotal}`}
          </div>
          <div className="gv-progress-track" aria-hidden="true">
            <div className="gv-progress-fill" style={{ width: `${worldPct}%` }} />
          </div>
          <div className="gv-kpi-sub">{stats ? `${worldPct}% der Weltkarte` : 'via CF-IPCountry'}</div>
        </div>

        <div className="gv-kpi-card">
          <div className="gv-kpi-head">
            <Activity size={13} aria-hidden="true" />
            <span>Gerade online</span>
          </div>
          <div className="gv-kpi-value">
            {stats ? stats.users.onlineNow.toLocaleString('de-DE') : '–'}
          </div>
          <div className="gv-kpi-sub">
            {stats
              ? `${stats.users.inRooms} in ${stats.users.activeRooms} ${stats.users.activeRooms === 1 ? 'Raum' : 'Räumen'}`
              : 'Aktive Web-Tabs & Räume'}
          </div>
        </div>

        <div className="gv-kpi-card">
          <div className="gv-kpi-head">
            <Gamepad2 size={13} aria-hidden="true" />
            <span>Gespielte Partien</span>
          </div>
          <div className="gv-kpi-value">
            {stats ? stats.activity.gamesStarted.toLocaleString('de-DE') : '–'}
          </div>
          <div className="gv-kpi-sub">
            {stats
              ? `${stats.activity.gamesFinished} beendet (${stats.activity.windowDays} Tage)`
              : 'Letzte 90 Tage (anonym)'}
          </div>
        </div>
      </div>

      <div className="gv-stage">
        <GeoVerseGlobe
          countryCounts={countryCounts}
          focusIso2={focusIso2}
          onWorldLoaded={setWorldCountries}
        />

        <div className="gv-side-panel">
          <div className="gv-panel-block">
            <div className="gv-panel-title">Top-Länder</div>
            {topCountries.length > 0 ? (
              <div className="gv-bar-list">
                {topCountries.map(([iso2, count]) => {
                  const name = countryNameByIso2.get(iso2) ?? iso2;
                  const pct = Math.max(8, Math.round((count / maxCountryCount) * 100));
                  return (
                    <button
                      key={iso2}
                      type="button"
                      className={`gv-bar-row ${focusIso2 === iso2 ? 'active' : ''}`}
                      onClick={() => setFocusIso2(iso2)}
                      title={`${name} auf dem Globus fokussieren`}
                    >
                      <div className="gv-bar-label">
                        <span className="gv-iso-chip">{iso2}</span>
                        <span className="gv-bar-name">{name}</span>
                        <span className="gv-bar-count">{count}</span>
                      </div>
                      <div className="gv-bar-track">
                        <div className="gv-bar-fill gv-bar-gold" style={{ width: `${pct}%` }} />
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="gv-empty-note">
                {status === 'live'
                  ? 'Sobald neue Besuche oder Partien über Cloudflare (CF-IPCountry) eingehen, leuchten die Länder automatisch hier und auf dem Globus.'
                  : 'Keine Live-Länderverteilung verfügbar.'}
              </p>
            )}
          </div>

          <div className="gv-panel-block">
            <div className="gv-panel-title">Beliebteste Modi</div>
            {stats && stats.activity.topModes.length > 0 ? (
              <div className="gv-bar-list">
                {stats.activity.topModes.slice(0, 5).map((row) => {
                  const pct = Math.max(8, Math.round((row.starts / maxModeStarts) * 100));
                  return (
                    <div key={row.mode} className="gv-bar-row static">
                      <div className="gv-bar-label">
                        <span className="gv-bar-name">{formatModeLabel(row.mode)}</span>
                        <span className="gv-bar-count">{row.starts}</span>
                      </div>
                      <div className="gv-bar-track">
                        <div className="gv-bar-fill gv-bar-teal" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="gv-empty-note">Noch keine Runden im aktuellen Zeitraum.</p>
            )}
          </div>

          {stats &&
            (Object.keys(stats.activity.platforms).length > 0 ||
              Object.keys(stats.activity.languages).length > 0) && (
              <div className="gv-panel-block">
                <div className="gv-panel-title">Plattformen &amp; Sprachen</div>
                <div className="gv-pill-row">
                  {Object.entries(stats.activity.platforms).map(([key, val]) => (
                    <span key={`p-${key}`} className="gv-mini-pill">
                      {PLATFORM_LABELS[key] ?? key}: <strong>{val}</strong>
                    </span>
                  ))}
                  {Object.entries(stats.activity.languages).map(([key, val]) => (
                    <span key={`l-${key}`} className="gv-mini-pill">
                      {key.toUpperCase()}: <strong>{val}</strong>
                    </span>
                  ))}
                </div>
              </div>
            )}
        </div>
      </div>

      <div className="modal-section-label">Technische Details &amp; Architektur</div>
      <div className="gv-tech-grid">
        <div className="gv-tech-card">
          <div className="gv-tech-head">
            <Cpu size={14} aria-hidden="true" />
            <span>Monorepo &amp; Engine</span>
          </div>
          <p>
            Entkoppelte Pure-Dart-Engine (<code>geoverse_engine</code>) für Regeln,
            Scoring &amp; Progression sowie eigener WebSocket-/HTTP-Server (
            <code>geoverse_server</code>, Protokoll v{stats?.technical.protocol ?? 2}) mit
            Brotli-Vorkompression.
          </p>
        </div>

        <div className="gv-tech-card">
          <div className="gv-tech-head">
            <Layers size={14} aria-hidden="true" />
            <span>3D-Globus &amp; Pipeline</span>
          </div>
          <p>
            Flutter WebAssembly (<code>--wasm</code>), eigene Python-Pipelines (
            <code>bake_orbit.py</code>, <code>bake_ground.py</code>) für Texturen und
            Satellitenkacheln, {datasetTotal} Länder, 132 Wahrzeichen sowie DE-/US-Staaten.
          </p>
        </div>

        <div className="gv-tech-card">
          <div className="gv-tech-head">
            <Gamepad2 size={14} aria-hidden="true" />
            <span>Spielmodi &amp; Multiplayer</span>
          </div>
          <p>
            Street-Modus (272 Punkte in 39 Ländern), 3D-Hide-&amp;-Seek in{' '}
            {stats?.technical.hideAndSeekCities ?? 5} Städten, 6-Ligen-Ranking, Schulmodus
            bis 40 Schüler und Lernlektionen mit Spaced Repetition in{' '}
            {stats?.technical.languagesCount ?? 5} Sprachen.
          </p>
        </div>

        <div className="gv-tech-card">
          <div className="gv-tech-head">
            <ShieldCheck size={14} aria-hidden="true" />
            <span>Datenschutz &amp; Betrieb</span>
          </div>
          <p>
            Cookiefreie, anonyme Telemetrie (keine IPs), OIDC-Login via Google/Apple oder
            Sync-Code ohne Klartextdaten, Docker + Caddy + Cloudflare Tunnel.
          </p>
        </div>
      </div>
    </div>
  );
}
