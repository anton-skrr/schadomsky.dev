import { useState } from 'react';
import { ArrowDownRight, FileText, MapPin } from 'lucide-react';
import { profile } from '../data/profile';
import type { Theme } from '../hooks/useTheme';
import { DevConsole } from './DevConsole';

interface HeroProps {
  theme: Theme;
  onSetTheme: (theme: Theme) => void;
  onToggleTheme: () => void;
  focusSignal: number;
}

export function Hero({ theme, onSetTheme, onToggleTheme, focusSignal }: HeroProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section id="top" className="hero">
      <div className="container hero-grid">
        <div>
          <div className="hero-profile">
            <div className="avatar-wrap">
              {imgFailed ? (
                <div className="avatar-fallback" aria-label="Monogramm AS">
                  AS
                </div>
              ) : (
                <img
                  src={profile.avatarUrl}
                  alt={`Porträt von ${profile.name}`}
                  className="avatar-img"
                  onError={() => setImgFailed(true)}
                />
              )}
              <span
                className="status-dot"
                title={profile.availability}
                aria-hidden="true"
              />
            </div>

            <div>
              <span className="hero-badge">{profile.badge}</span>
              <div className="hero-location">
                <MapPin size={14} aria-hidden="true" />
                <span>{profile.location}</span>
              </div>
            </div>
          </div>

          <h1 className="hero-title">{profile.name}</h1>
          <p className="hero-subtitle">// {profile.role}</p>
          <p className="hero-summary">{profile.summary}</p>

          <div className="hero-actions no-print">
            <a href="#projects" className="btn btn-primary">
              <span>Projekte entdecken</span>
              <ArrowDownRight size={16} aria-hidden="true" />
            </a>
            <a href="#cv" className="btn btn-secondary">
              <FileText size={16} aria-hidden="true" />
              <span>Lebenslauf ansehen</span>
            </a>
          </div>

          <div className="hero-metrics">
            {profile.heroMetrics.map((metric) => (
              <div key={metric.label}>
                <div className="metric-value">{metric.value}</div>
                <div className="metric-label">{metric.label}</div>
              </div>
            ))}
          </div>
        </div>

        <DevConsole
          theme={theme}
          onSetTheme={onSetTheme}
          onToggleTheme={onToggleTheme}
          focusSignal={focusSignal}
        />
      </div>
    </section>
  );
}
