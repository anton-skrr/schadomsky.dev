import { useState } from 'react';
import {
  Briefcase,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Globe,
  GraduationCap,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import {
  digitalSkills,
  education,
  experienceIt,
  experienceOther,
  languages,
} from '../data/cv';

export function CvSection() {
  const [showOtherJobs, setShowOtherJobs] = useState(false);

  return (
    <section id="cv" className="section">
      <div className="container">
        <div className="section-header">
          <div>
            <div className="section-kicker">02 // Lebenslauf</div>
            <h2 className="section-title">Berufserfahrung, Bildung &amp; Kompetenzen</h2>
            <p className="section-desc">
              Überblick über meine bisherigen Stationen in Softwareentwicklung,
              Bilddaten-Analyse und Lehre sowie mein Informatikstudium in Paderborn.
            </p>
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm no-print"
            onClick={() => window.print()}
          >
            <Printer size={15} aria-hidden="true" />
            <span>Drucken / PDF</span>
          </button>
        </div>

        <div className="cv-grid">
          <div>
            <div className="cv-block">
              <h3 className="cv-block-title">
                <Briefcase size={19} aria-hidden="true" />
                <span>Berufserfahrung (IT &amp; Entwicklung)</span>
              </h3>

              <div className="timeline">
                {experienceIt.map((item) => (
                  <article key={item.id} className="timeline-item">
                    <div className="timeline-header">
                      <h4 className="timeline-role">{item.role}</h4>
                      <span className="timeline-period">{item.period}</span>
                    </div>
                    <div className="timeline-org">
                      <strong>{item.company}</strong>
                      <span>· {item.location}</span>
                    </div>
                    {item.highlights && item.highlights.length > 0 && (
                      <ul className="timeline-list">
                        {item.highlights.map((bullet) => (
                          <li key={bullet}>{bullet}</li>
                        ))}
                      </ul>
                    )}
                  </article>
                ))}
              </div>

              <button
                type="button"
                className="collapsible-toggle no-print"
                onClick={() => setShowOtherJobs((prev) => !prev)}
                aria-expanded={showOtherJobs}
              >
                {showOtherJobs ? (
                  <ChevronUp size={15} aria-hidden="true" />
                ) : (
                  <ChevronDown size={15} aria-hidden="true" />
                )}
                <span>
                  Weitere Stationen / Nebenjobs ({experienceOther.length})
                </span>
              </button>

              {showOtherJobs && (
                <div className="other-jobs-list">
                  {experienceOther.map((job) => (
                    <div key={job.id} className="other-job-card">
                      <div className="other-job-company">{job.company}</div>
                      <div className="other-job-meta">
                        {job.role} · {job.period} · {job.location}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="cv-block">
              <h3 className="cv-block-title">
                <GraduationCap size={20} aria-hidden="true" />
                <span>Bildung</span>
              </h3>

              <div className="timeline">
                {education.map((edu) => (
                  <article key={edu.id} className="timeline-item">
                    <div className="timeline-header">
                      <h4 className="timeline-role">{edu.degree}</h4>
                      <span className="timeline-period">{edu.period}</span>
                    </div>
                    <div className="timeline-org">
                      <a
                        href={edu.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                      >
                        <strong>{edu.institution}</strong>
                        <ExternalLink size={12} aria-hidden="true" />
                      </a>
                      <span>· {edu.location}</span>
                    </div>
                    {edu.note && (
                      <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                        {edu.note}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </div>
          </div>

          <aside>
            <div className="sidebar-card">
              <h3 className="cv-block-title" style={{ fontSize: '1.02rem' }}>
                <Globe size={18} aria-hidden="true" />
                <span>Sprachkenntnisse</span>
              </h3>
              <div className="lang-list">
                {languages.map((lang) => (
                  <div key={lang.name}>
                    <div className="lang-top">
                      <strong>{lang.name}</strong>
                      <span className="lang-level">{lang.levelLabel}</span>
                    </div>
                    <div className="lang-detail">{lang.details}</div>
                    <div className="progress-track" aria-hidden="true">
                      <div
                        className="progress-fill"
                        style={{ width: `${lang.percent}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="sidebar-card">
              <h3 className="cv-block-title" style={{ fontSize: '1.02rem' }}>
                <ShieldCheck size={18} aria-hidden="true" />
                <span>Digitale Kompetenzen (DigComp 2.1)</span>
              </h3>
              <div className="digcomp-list">
                {digitalSkills.map((skill) => (
                  <div key={skill.name}>
                    <div className="digcomp-top">
                      <span style={{ fontWeight: 500 }}>{skill.name}</span>
                      <span className="lang-level">
                        {skill.level}/{skill.maxLevel}
                      </span>
                    </div>
                    <div
                      className="dots-row"
                      aria-label={`${skill.name}: ${skill.level} von ${skill.maxLevel} (${skill.tier})`}
                    >
                      {Array.from({ length: skill.maxLevel }).map((_, i) => (
                        <span
                          key={i}
                          className={`level-dot ${i < skill.level ? 'filled' : ''}`}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
