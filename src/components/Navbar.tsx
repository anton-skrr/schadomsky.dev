import { useState } from 'react';
import { Menu, Moon, Sun, Terminal, X } from 'lucide-react';
import { profile } from '../data/profile';
import type { Theme } from '../hooks/useTheme';

interface NavbarProps {
  theme: Theme;
  onToggleTheme: () => void;
  onFocusTerminal: () => void;
}

const navItems = [
  { href: '#top', label: 'Über mich' },
  { href: '#projects', label: 'Projekte' },
  { href: '#cv', label: 'Lebenslauf' },
  { href: '#skills', label: 'Tech-Stack' },
  { href: '#contact', label: 'Kontakt' },
];

export function Navbar({ theme, onToggleTheme, onFocusTerminal }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="navbar no-print">
      <div className="container navbar-inner">
        <a href="#top" className="brand" aria-label="Startseite Anton Schadomsky">
          <span className="brand-dot" aria-hidden="true" />
          <span>{profile.handle}</span>
        </a>

        <nav className="nav-links" aria-label="Hauptnavigation">
          {navItems.map((item) => (
            <a key={item.href} href={item.href} className="nav-link">
              {item.label}
            </a>
          ))}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="cmd-btn"
            onClick={onFocusTerminal}
            aria-label="Terminal fokussieren (Cmd/Strg+K)"
            title="Terminal fokussieren (Cmd/Strg+K)"
          >
            <Terminal size={13} aria-hidden="true" />
            <span>Terminal</span>
            <span className="kbd">⌘K</span>
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark' ? 'Zum Light Mode wechseln' : 'Zum Dark Mode wechseln'
            }
            title={theme === 'dark' ? 'Light Mode aktivieren' : 'Dark Mode aktivieren'}
          >
            {theme === 'dark' ? (
              <Sun size={17} aria-hidden="true" />
            ) : (
              <Moon size={17} aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Menü schließen' : 'Menü öffnen'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? (
              <X size={18} aria-hidden="true" />
            ) : (
              <Menu size={18} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <div className={`mobile-drawer ${menuOpen ? 'open' : ''}`} aria-label="Mobiles Menü">
        {navItems.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="nav-link"
            onClick={() => setMenuOpen(false)}
          >
            {item.label}
          </a>
        ))}
      </div>
    </header>
  );
}
