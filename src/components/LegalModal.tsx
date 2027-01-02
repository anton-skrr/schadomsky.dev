import { useEffect } from 'react';
import { X } from 'lucide-react';
import { profile } from '../data/profile';

export type LegalTab = 'impressum' | 'datenschutz';

interface LegalModalProps {
  tab: LegalTab | null;
  onClose: () => void;
  onSwitchTab: (tab: LegalTab) => void;
}

export function LegalModal({ tab, onClose, onSwitchTab }: LegalModalProps) {
  useEffect(() => {
    if (!tab) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [onClose, tab]);

  if (!tab) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <button
          type="button"
          className="icon-btn modal-close"
          onClick={onClose}
          aria-label="Rechtliche Hinweise schließen"
        >
          <X size={18} aria-hidden="true" />
        </button>

        <div className="legal-tabs" role="tablist" aria-label="Rechtliche Hinweise">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'impressum'}
            className={`algo-pill ${tab === 'impressum' ? 'active' : ''}`}
            onClick={() => onSwitchTab('impressum')}
          >
            Impressum
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'datenschutz'}
            className={`algo-pill ${tab === 'datenschutz' ? 'active' : ''}`}
            onClick={() => onSwitchTab('datenschutz')}
          >
            Datenschutz
          </button>
        </div>

        {tab === 'impressum' ? (
          <div>
            <h2 id="legal-modal-title" className="modal-title">
              Impressum
            </h2>
            <p className="modal-subtitle">Angaben gemäß § 5 DDG ({profile.domain})</p>

            <div className="legal-block">
              <p>
                <strong>{profile.name}</strong>
                <br />
                {profile.legalAddressNote}
              </p>
              <p>
                E-Mail:{' '}
                <a href={`mailto:${profile.email}`} className="legal-inline-link">
                  {profile.email}
                </a>
                <br />
                GitHub:{' '}
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="legal-inline-link"
                >
                  github.com/{profile.githubHandle}
                </a>
              </p>
            </div>

            <div className="modal-section-label">Hinweis zur Anschrift</div>
            <p className="modal-arch">
              Private Kontaktdaten (Straße, Telefonnummer) werden in diesem Repository
              bewusst nicht öffentlich gespeichert. Bei Bedarf kann eine ladungsfähige
              Anschrift über <code>legalAddressNote</code> in{' '}
              <code>src/data/profile.ts</code> ergänzt werden.
            </p>

            <div className="modal-section-label">Haftung für externe Links</div>
            <p className="legal-text">
              Diese Webseite enthält Links zu externen Webseiten Dritter (u. a. GitHub,
              Universität Paderborn, Presseartikel), auf deren Inhalte kein Einfluss
              besteht. Für die Inhalte der verlinkten Seiten ist stets der jeweilige
              Anbieter oder Betreiber verantwortlich.
            </p>
          </div>
        ) : (
          <div>
            <h2 id="legal-modal-title" className="modal-title">
              Datenschutzerklärung
            </h2>
            <p className="modal-subtitle">
              Informationen gemäß DSGVO für {profile.domain}
            </p>

            <div className="modal-section-label">1. Verantwortlicher</div>
            <p className="legal-text">
              {profile.name}, {profile.legalAddressNote} · E-Mail:{' '}
              <a href={`mailto:${profile.email}`} className="legal-inline-link">
                {profile.email}
              </a>
            </p>

            <div className="modal-section-label">2. Hosting &amp; Domain</div>
            <p className="legal-text">
              Diese Webseite wird statisch über <strong>GitHub Pages</strong> (GitHub
              B.V., Prins Bernhardplein 200, 1097 JB Amsterdam, Niederlande / GitHub,
              Inc., San Francisco, USA) bereitgestellt. Beim Aufruf der Seite verarbeitet
              der Webserver technisch notwendige Server-Logfiles (z. B. IP-Adresse,
              Datum/Uhrzeit, aufgerufene URL, Browsertyp). Die Domain- und
              DNS-Verwaltung erfolgt über die <strong>IONOS SE</strong> (Elgendorfer Str.
              57, 56410 Montabaur, Deutschland). Die Verarbeitung erfolgt auf Grundlage
              von Art. 6 Abs. 1 lit. f DSGVO zur sicheren und stabilen Bereitstellung der
              Webseite.
            </p>

            <div className="modal-section-label">
              3. Schriftarten, Cookies &amp; Webanalyse
            </div>
            <ul className="modal-list">
              <li>
                <strong>Lokale Schriftarten:</strong> Alle verwendeten Schriftarten
                (<em>Inter</em> und <em>JetBrains Mono</em>) sind lokal im Build
                eingebunden. Es findet keine Verbindung zu Google-Fonts-Servern statt.
              </li>
              <li>
                <strong>Cookiefreie Webanalyse (Cloudflare Web Analytics):</strong> Zur
                anonymisierten Messung von Seitenaufrufen und Ladezeiten wird{' '}
                <strong>Cloudflare Web Analytics</strong> (Cloudflare, Inc.) eingesetzt.
                Der Dienst arbeitet ohne Cookies, ohne Cross-Site-Tracking und ohne
                Nutzerprofile (Rechtsgrundlage: Art. 6 Abs. 1 lit. f DSGVO).
              </li>
              <li>
                <strong>Local Storage:</strong> Ausschließlich deine gewählte
                Darstellung (<code>theme</code>: <code>dark</code> oder{' '}
                <code>light</code>) wird lokal in deinem Browser gespeichert und nicht an
                Server übertragen.
              </li>
            </ul>

            <div className="modal-section-label">4. Kontaktaufnahme per E-Mail</div>
            <p className="legal-text">
              Wenn du mir per E-Mail schreibst, werden deine Angaben ausschließlich zur
              Bearbeitung der Anfrage verarbeitet (Art. 6 Abs. 1 lit. b bzw. lit. f
              DSGVO).
            </p>

            <div className="modal-section-label">5. Deine Rechte</div>
            <p className="legal-text">
              Du hast nach der DSGVO das Recht auf Auskunft, Berichtigung, Löschung,
              Einschränkung der Verarbeitung, Datenübertragbarkeit sowie Widerspruch und
              Beschwerde bei einer Datenschutzaufsichtsbehörde.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
