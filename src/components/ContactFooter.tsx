import { useState } from 'react';
import { Check, Copy, ExternalLink, Github, Mail, MapPin } from 'lucide-react';
import { profile } from '../data/profile';
import { LegalModal, type LegalTab } from './LegalModal';

export function ContactFooter() {
  const [copied, setCopied] = useState(false);
  const [legalTab, setLegalTab] = useState<LegalTab | null>(null);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback: ignore if clipboard is unavailable
    }
  };

  return (
    <>
      <section id="contact" className="section">
        <div className="container">
          <div className="section-header" style={{ marginBottom: 24 }}>
            <div>
              <div className="section-kicker">04 // Kontakt</div>
              <h2 className="section-title">Lass uns sprechen</h2>
            </div>
          </div>

          <div className="contact-card">
            <div>
              <h3 style={{ margin: '0 0 10px', fontSize: '1.25rem' }}>
                Interesse an einer Zusammenarbeit oder einem Austausch?
              </h3>
              <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.96rem' }}>
                Ob Softwareprojekt, Werkstudentenstelle, Forschungsarbeit oder Feedback
                zu einem meiner Projekte — schreib mir einfach direkt per E-Mail oder
                schau auf GitHub vorbei.
              </p>
            </div>

            <div className="contact-actions">
              <div className="contact-row">
                <a href={`mailto:${profile.email}`} className="contact-row-main">
                  <Mail size={16} aria-hidden="true" />
                  <span>{profile.email}</span>
                </a>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm no-print"
                  onClick={handleCopyEmail}
                  aria-label="E-Mail-Adresse kopieren"
                >
                  {copied ? (
                    <>
                      <Check size={13} aria-hidden="true" />
                      <span>Kopiert!</span>
                    </>
                  ) : (
                    <>
                      <Copy size={13} aria-hidden="true" />
                      <span>Kopieren</span>
                    </>
                  )}
                </button>
              </div>

              <a
                href={profile.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-row"
              >
                <span className="contact-row-main">
                  <Github size={16} aria-hidden="true" />
                  <span>github.com/{profile.githubHandle}</span>
                </span>
                <ExternalLink size={14} aria-hidden="true" />
              </a>

              <div className="contact-row">
                <span className="contact-row-main">
                  <MapPin size={16} aria-hidden="true" />
                  <span>{profile.location}</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="footer">
        <div className="container footer-inner">
          <div>
            © {new Date().getFullYear()} {profile.name} · {profile.domain}
          </div>
          <div className="footer-links">
            <button
              type="button"
              className="footer-link-btn"
              onClick={() => setLegalTab('impressum')}
            >
              Impressum
            </button>
            <button
              type="button"
              className="footer-link-btn"
              onClick={() => setLegalTab('datenschutz')}
            >
              Datenschutz
            </button>
            <span className="footer-shortcut">
              Shortcut: <span className="kbd">⌘K</span> / <span className="kbd">Strg+K</span>
            </span>
          </div>
        </div>
      </footer>

      <LegalModal
        tab={legalTab}
        onClose={() => setLegalTab(null)}
        onSwitchTab={setLegalTab}
      />
    </>
  );
}
