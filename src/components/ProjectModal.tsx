import { useEffect } from 'react';
import { ExternalLink, Github, X } from 'lucide-react';
import type { Project } from '../data/projects';
import { GeoVerseShowcase } from './GeoVerseShowcase';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

function sourceClass(source: Project['source']): string {
  if (source === 'Eigenprojekt') return 'own';
  if (source === 'Projektkurs & Presse') return 'press';
  return 'uni';
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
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
  }, [onClose, project]);

  if (!project) return null;

  return (
    <div
      className={`modal-backdrop ${project.id === 'geoverse' ? 'modal-backdrop-full' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-project-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={`modal-panel ${project.id === 'geoverse' ? 'modal-panel-full' : ''}`}>
        <button
          type="button"
          className="icon-btn modal-close"
          onClick={onClose}
          aria-label="Projektdetails schließen"
        >
          <X size={18} aria-hidden="true" />
        </button>

        <div className="project-meta" style={{ justifyContent: 'flex-start', gap: 10 }}>
          <span className={`source-badge ${sourceClass(project.source)}`}>
            {project.source}
          </span>
          <span className="project-year">
            {project.category} · {project.year}
          </span>
        </div>

        <h2 id="modal-project-title" className="modal-title">
          {project.title}
        </h2>
        <p className="modal-subtitle">{project.tagline}</p>

        {project.id === 'geoverse' && <GeoVerseShowcase />}

        {project.imageUrl && (
          <img
            src={project.imageUrl}
            alt={project.imageAlt ?? project.title}
            className="modal-preview"
          />
        )}

        <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.96rem' }}>
          {project.summary}
        </p>

        <div className="modal-section-label">Technische Highlights</div>
        <ul className="modal-list">
          {project.highlights.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <div className="modal-section-label">Architektur &amp; Umsetzung</div>
        <p className="modal-arch">{project.architecture}</p>

        <div className="modal-section-label">Tech-Stack</div>
        <div className="tech-tags" style={{ marginBottom: 0 }}>
          {project.techStack.map((tech) => (
            <span key={tech} className="tech-tag">
              {tech}
            </span>
          ))}
        </div>

        {project.collaborators && project.collaborators.length > 0 && (
          <>
            <div className="modal-section-label">Mitwirkende</div>
            <div className="tech-tags" style={{ marginBottom: 0 }}>
              {project.collaborators.map((person) =>
                person.url ? (
                  <a
                    key={person.name}
                    href={person.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="tech-tag tech-tag-link"
                  >
                    <span>{person.name}</span>
                    <ExternalLink size={11} aria-hidden="true" />
                  </a>
                ) : (
                  <span key={person.name} className="tech-tag">
                    {person.name}
                  </span>
                )
              )}
            </div>
          </>
        )}

        {project.links.length > 0 && (
          <div className="modal-links">
            {project.links.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm"
              >
                {link.type === 'github' ? (
                  <Github size={14} aria-hidden="true" />
                ) : (
                  <ExternalLink size={14} aria-hidden="true" />
                )}
                <span>{link.label}</span>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
