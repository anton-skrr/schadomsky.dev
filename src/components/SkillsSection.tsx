import { Code2, Database, Gamepad2, Wrench } from 'lucide-react';
import { skillCategories } from '../data/skills';

function renderIcon(id: string) {
  switch (id) {
    case 'languages':
      return <Code2 size={18} aria-hidden="true" />;
    case 'mobile-games':
      return <Gamepad2 size={18} aria-hidden="true" />;
    case 'data-ai':
      return <Database size={18} aria-hidden="true" />;
    default:
      return <Wrench size={18} aria-hidden="true" />;
  }
}

export function SkillsSection() {
  return (
    <section id="skills" className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <div className="section-kicker">03 // Tech-Stack</div>
            <h2 className="section-title">Technologien &amp; Werkzeuge</h2>
            <p className="section-desc">
              Technologien, mit denen ich in Studium, Werkstudententätigkeiten und
              eigenen Entwicklungsprojekten regelmäßig arbeite.
            </p>
          </div>
        </div>

        <div className="skills-grid">
          {skillCategories.map((category) => (
            <article key={category.id} className="skill-card">
              <div className="skill-card-head">
                <span className="skill-card-icon">{renderIcon(category.id)}</span>
                <h3 className="skill-card-title">{category.title}</h3>
              </div>
              <p className="skill-card-sub">{category.subtitle}</p>
              <div className="skill-pills">
                {category.items.map((item) => (
                  <span key={item} className="skill-pill">
                    {item}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
