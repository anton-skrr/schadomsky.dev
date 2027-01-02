import { useState } from 'react';
import { ArrowDownRight, FileText, Github, Globe, Mail, MapPin } from 'lucide-react';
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
          <p className="hero-subtitle">{profile.role}</p>
          <p className="hero-summary">{profile.summary}</p>

          <div className="hero-actions no-print">
            <a href="#projects" className="btn btn-primary">
              <span>Projekte ansehen</span>
              <ArrowDownRight size={16} aria-hidden="true" />
            </a>
            <a href="#cv" className="btn btn-secondary">
              <FileText size={16} aria-hidden="true" />
              <span>Lebenslauf</span>
            </a>
          </div>

          <div className="hero-quicklinks no-print">
            <a
              href="https://geoverse.icu/"
              target="_blank"
              rel="noopener noreferrer"
              className="hero-quicklink"
            >
              <Globe size={15} aria-hidden="true" />
              <span>geoverse.icu</span>
            </a>
            <a
              href={profile.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hero-quicklink"
            >
              <Github size={15} aria-hidden="true" />
              <span>github.com/{profile.githubHandle}</span>
            </a>
            <a href={`mailto:${profile.email}`} className="hero-quicklink">
              <Mail size={15} aria-hidden="true" />
              <span>{profile.email}</span>
            </a>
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
