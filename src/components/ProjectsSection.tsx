import { useState } from 'react';
import { ArrowUpRight, ExternalLink, Github, Search, Users, X } from 'lucide-react';
import {
  projectCategories,
  projects,
  type Project,
  type ProjectCategory,
} from '../data/projects';
import { ProjectModal } from './ProjectModal';

function sourceClass(source: Project['source']): string {
  if (source === 'Eigenprojekt') return 'own';
  if (source === 'Projektkurs & Presse') return 'press';
  return 'uni';
}

export function ProjectsSection() {
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>('Alle');
  const [query, setQuery] = useState('');
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  const normalizedQuery = query.trim().toLowerCase();
  const visibleProjects = projects.filter((project) => {
    const matchesCategory =
      selectedCategory === 'Alle' || project.category === selectedCategory;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    const haystack = [
      project.title,
      project.tagline,
      project.summary,
      ...project.techStack,
      ...(project.collaborators ?? []).map((c) => c.name),
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });

  return (
    <section id="projects" className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <h2 className="section-title">Projekte</h2>
            <p className="section-desc">
              Apps, Spiele und Uni-Projekte, an denen ich in den letzten Jahren gebaut
              habe.
            </p>
          </div>
        </div>

        <div
          className="filter-bar no-print"
          style={{ marginBottom: 26 }}
          role="tablist"
          aria-label="Projekte filtern"
        >
          {projectCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={selectedCategory === cat}
              className={`filter-btn ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </button>
          ))}

          <div className="project-search-wrap">
            <Search size={14} className="project-search-icon" aria-hidden="true" />
            <input
              type="search"
              className="project-search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Suchen (Tech, Name, Team…)"
              aria-label="Projekte durchsuchen"
            />
            {query && (
              <button
                type="button"
                className="project-search-clear"
                onClick={() => setQuery('')}
                aria-label="Suche leeren"
              >
                <X size={13} aria-hidden="true" />
              </button>
            )}
          </div>

          <span className="filter-count">
            {visibleProjects.length} / {projects.length} Projekte
          </span>
        </div>

        {visibleProjects.length === 0 ? (
          <div className="projects-empty">
            <p>Keine Projekte für „{query}“ gefunden.</p>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setQuery('');
                setSelectedCategory('Alle');
              }}
            >
              Filter zurücksetzen
            </button>
          </div>
        ) : (
        <div className="projects-grid">
          {visibleProjects.map((project) => {
            const shownTags = project.techStack.slice(0, 5);
            const extraCount = project.techStack.length - shownTags.length;

            return (
              <article key={project.id} className="project-card">
                {project.imageUrl && (
                  <button
                    type="button"
                    className="project-thumb-btn no-print"
                    onClick={() => setActiveProject(project)}
                    aria-label={`Details zu ${project.title} öffnen`}
                  >
                    <img
                      src={project.imageUrl}
                      alt={project.imageAlt ?? project.title}
                      className="project-thumb"
                      loading="lazy"
                    />
                  </button>
                )}

                <div className="project-body">
                  <div className="project-meta">
                    <span className={`source-badge ${sourceClass(project.source)}`}>
                      {project.source}
                    </span>
                    <span className="project-year">{project.year}</span>
                  </div>

                  <h3 className="project-title">{project.title}</h3>
                  <p className="project-tagline">{project.tagline}</p>
                  <p className="project-summary">{project.summary}</p>

                  <div className="tech-tags">
                    {shownTags.map((tag) => (
                      <span key={tag} className="tech-tag">
                        {tag}
                      </span>
                    ))}
                    {extraCount > 0 && <span className="tech-tag">+{extraCount}</span>}
                  </div>

                  {project.collaborators && project.collaborators.length > 0 && (
                    <div className="project-collaborators">
                      <Users size={13} aria-hidden="true" />
                      <span>
                        Mit{' '}
                        {project.collaborators.slice(0, 3).map((person, idx, arr) => (
                          <span key={person.name}>
                            {person.url ? (
                              <a
                                href={person.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="collab-inline-link"
                              >
                                {person.name}
                              </a>
                            ) : (
                              person.name
                            )}
                            {idx < arr.length - 1 ? ', ' : ''}
                          </span>
                        ))}
                        {project.collaborators.length > 3
                          ? ` +${project.collaborators.length - 3} weitere`
                          : ''}
                      </span>
                    </div>
                  )}

                  <div className="project-footer no-print">
                    <div className="project-links">
                      {project.links.slice(0, 2).map((link) => (
                        <a
                          key={link.url}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ext-link"
                        >
                          {link.type === 'github' ? (
                            <Github size={14} aria-hidden="true" />
                          ) : (
                            <ExternalLink size={13} aria-hidden="true" />
                          )}
                          <span>{link.label}</span>
                        </a>
                      ))}
                    </div>

                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setActiveProject(project)}
                    >
                      <span>Details</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        )}
      </div>

      <ProjectModal project={activeProject} onClose={() => setActiveProject(null)} />
    </section>
  );
}
