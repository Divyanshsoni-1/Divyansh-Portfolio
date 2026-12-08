import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { fetchPublicTechProjects } from '../api/publicApi';
import { usePublicResource } from '../hooks/usePublicResource';
import { useWebsiteSettings } from '../hooks/useWebsiteSettings';
import CreativeIndexDrawer from '../components/CreativeIndexDrawer';
import './TechPage.css';

const DEFAULT_TECH_PROJECTS = [
  {
    id: 'fraudguard',
    slug: 'fraudguard',
    projectCode: 'PRJ_01',
    contextTag: 'PYTHON · STREAMLIT · ML ANALYTICS',
    title: 'FraudGuard',
    description:
      'An intelligent fraud detection platform designed to analyse transaction data, identify suspicious patterns and present actionable insights through an interactive interface.',
    technologies: [
      'Python',
      'Streamlit',
      'Scikit-learn',
      'Pandas',
      'NumPy',
      'Plotly',
      'SHAP',
      'SQLite',
    ],
    features: [
      'Universal CSV Analysis',
      'Intelligent Model Routing',
      'Fraud Risk Detection',
      'Data Quality Assessment',
      'Interactive Analytics',
      'Transaction History',
      'Explainable AI & Reports',
    ],
    highlights: [],
    thumbnailUrl: '',
    liveUrl: 'https://frauddguard.streamlit.app/',
    githubUrl: 'https://github.com/Divyanshsoni-1/FraudGuard',
    status: 'Live',
    featured: true,
  },
  {
    id: 'detecta',
    slug: 'detecta',
    projectCode: 'PRJ_02',
    contextTag: 'STUDENT INNOVATION · SMART INDIA HACKATHON 2025',
    title: 'Detecta',
    description:
      'A certificate and academic credential verification concept focused on addressing fake degree and document fraud through a digital verification platform.',
    technologies: ['Digital Verification', 'Document Security', 'Web Platform'],
    features: [],
    highlights: [
      {
        tag: '01 // PROBLEM',
        title: 'Problem',
        text: 'Fake academic certificates and degree verification.',
      },
      {
        tag: '02 // CONCEPT',
        title: 'Concept',
        text: 'Digital credential verification.',
      },
      {
        tag: '03 // FOCUS',
        title: 'Focus',
        text: 'Trust, authenticity and easier verification.',
      },
    ],
    thumbnailUrl: '',
    liveUrl: '',
    githubUrl: '',
    status: 'Concept',
    featured: false,
  },
];

const transformTechProjects = (res) =>
  Array.isArray(res?.projects) ? res.projects : null;

gsap.registerPlugin(ScrollTrigger);

const HERO_SPEC_LINES = [
  { line: '01', key: 'developer', value: '"Divyansh Soni"', type: 'string' },
  { line: '02', key: 'degree', value: '"B.Tech CSE (AI & Data Science)"', type: 'string' },
  { line: '03', key: 'institution', value: '"JECRC University, Jaipur"', type: 'string' },
  { line: '04', key: 'focus', value: '["Software", "Data", "Machine Learning"]', type: 'array' },
  { line: '05', key: 'featured', value: '"FraudGuard"', type: 'accent' },
  { line: '06', key: 'hackathon', value: '"Detecta · SIH 2025"', type: 'string' },
  { line: '07', key: 'location', value: '"Jaipur, India"', type: 'string' },
];

const SKILL_CATEGORIES = [
  {
    index: '01',
    code: 'SYS // LANG',
    title: 'Programming',
    items: ['C', 'C++', 'Python', 'Java'],
  },
  {
    index: '02',
    code: 'UI // CLIENT',
    title: 'Web Development',
    items: ['HTML', 'CSS', 'JavaScript', 'React'],
  },
  {
    index: '03',
    code: 'ML // ANALYTICS',
    title: 'Data & Machine Learning',
    items: [
      'Data Science',
      'Scikit-learn',
      'Pandas',
      'NumPy',
      'Machine Learning',
      'Artificial Neural Networks',
    ],
  },
  {
    index: '04',
    code: 'CS // SYSTEMS',
    title: 'Core Computer Science',
    items: [
      'Data Structures & Algorithms',
      'Operating Systems',
      'Computer Networks',
    ],
  },
];

const DEVELOPMENT_APPROACH = [
  {
    step: '01',
    title: 'Understand the Problem',
    description:
      'Clarify requirements, user constraints and real data inputs before choosing tools.',
  },
  {
    step: '02',
    title: 'Research & Plan',
    description:
      'Examine practical approaches, data schemas and edge cases to outline a clear plan.',
  },
  {
    step: '03',
    title: 'Design the Solution',
    description:
      'Structure data flows, module boundaries and clean interfaces so logic stays maintainable.',
  },
  {
    step: '04',
    title: 'Build & Implement',
    description:
      'Write clean, readable code step by step across models, utilities and application views.',
  },
  {
    step: '05',
    title: 'Test & Improve',
    description:
      'Validate behaviour on real inputs, inspect failure paths and refine reliability.',
  },
];

export default function TechPage({ sections = [] }) {
  const pageRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const settings = useWebsiteSettings();
  const projects = usePublicResource(
    fetchPublicTechProjects,
    DEFAULT_TECH_PROJECTS,
    transformTechProjects
  );

  const featuredProject = useMemo(
    () => projects.find((p) => p.featured) || projects[0] || null,
    [projects]
  );

  const secondaryProjects = useMemo(
    () => projects.filter((p) => p !== featuredProject),
    [projects, featuredProject]
  );

  const specLines = useMemo(
    () =>
      HERO_SPEC_LINES.map((entry) => {
        if (entry.key === 'featured' && featuredProject?.title) {
          return { ...entry, value: `"${featuredProject.title}"` };
        }
        if (entry.key === 'location' && settings.locationLabel) {
          return { ...entry, value: `"${settings.locationLabel}"` };
        }
        return entry;
      }),
    [featuredProject, settings.locationLabel]
  );

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const pageEl = pageRef.current;
    if (!pageEl) return undefined;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.tech-page__hero-reveal', {
        y: 16,
        opacity: 0,
        duration: 0.78,
        stagger: 0.07,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      const scrollSections = gsap.utils.toArray('.tech-page__scroll-reveal');
      scrollSections.forEach((section) => {
        gsap.from(section, {
          y: 20,
          opacity: 0,
          duration: 0.75,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: section,
            start: 'top 90%',
            once: true,
          },
        });
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={pageRef} className="tech-page">
      <div className="tech-page__grid-backdrop" aria-hidden="true" />

      <header className="tech-page__topbar tech-page__hero-reveal">
        <div className="tech-page__topbar-left">
          <Link to="/" className="tech-page__wordmark">
            DIVYANSH SONI
          </Link>
          <Link to="/" className="tech-page__home-link">
            <span aria-hidden="true">←</span>
            <span>HOME</span>
          </Link>
        </div>

        <div className="tech-page__topbar-right">
          <span className="tech-page__year">PORTFOLIO / 2026</span>
          <button
            type="button"
            className="tech-page__menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="tech-nav-drawer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            <span className="tech-page__menu-icon" aria-hidden="true">
              <span />
              <span />
            </span>
          </button>
        </div>
      </header>

      <main className="tech-page__container">
        {/* 1. HERO */}
        <section className="tech-page__hero" aria-labelledby="tech-heading">
          <div className="tech-page__hero-layout">
            <div className="tech-page__hero-main">
              <div className="tech-page__eyebrow-row tech-page__hero-reveal">
                <span className="tech-page__status-dot" aria-hidden="true" />
                <p className="tech-page__eyebrow">TECHNOLOGY &amp; DEVELOPMENT</p>
              </div>

              <h1 id="tech-heading" className="tech-page__heading tech-page__hero-reveal">
                Building ideas into{' '}
                <span className="tech-page__highlight">intelligent</span> digital solutions
                <span className="tech-page__dot">.</span>
              </h1>

              <p className="tech-page__subtitle tech-page__hero-reveal">
                Exploring technology through software development, data, machine learning and
                practical problem-solving.
              </p>

              <div className="tech-page__hero-actions tech-page__hero-reveal">
                <a
                  href="#selected-projects"
                  className="tech-page__btn tech-page__btn--primary"
                >
                  <span>EXPLORE PROJECTS</span>
                  <span aria-hidden="true">↓</span>
                </a>
                <Link
                  to="/contact"
                  className="tech-page__btn tech-page__btn--secondary"
                >
                  <span>GET IN TOUCH</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </div>

              <div className="tech-page__descriptor-bar tech-page__hero-reveal">
                <span className="tech-page__descriptor">SOFTWARE · DATA · MACHINE LEARNING</span>
                <span className="tech-page__descriptor-sep" aria-hidden="true">/</span>
                <span>JAIPUR, IN</span>
              </div>
            </div>

            {/* Restrained code-inspired technical specification panel */}
            <aside
              className="tech-page__spec-panel tech-page__hero-reveal"
              aria-label="Developer technical summary"
            >
              <span className="tech-page__corner tech-page__corner--tl" aria-hidden="true">+</span>
              <span className="tech-page__corner tech-page__corner--tr" aria-hidden="true">+</span>
              <span className="tech-page__corner tech-page__corner--bl" aria-hidden="true">+</span>
              <span className="tech-page__corner tech-page__corner--br" aria-hidden="true">+</span>

              <div className="tech-page__spec-header">
                <span className="tech-page__spec-filename">developer.manifest.json</span>
                <span className="tech-page__spec-tag">CS // AI &amp; DS</span>
              </div>

              <div className="tech-page__spec-body" role="presentation">
                <div className="tech-page__code-brace">{'{'}</div>
                {specLines.map((entry) => (
                  <div key={entry.line} className="tech-page__code-row">
                    <span className="tech-page__code-ln">{entry.line}</span>
                    <span className="tech-page__code-kv">
                      <span className="tech-page__code-key">&quot;{entry.key}&quot;</span>
                      <span className="tech-page__code-colon">:</span>{' '}
                      <span className={`tech-page__code-val tech-page__code-val--${entry.type}`}>
                        {entry.value}
                      </span>
                    </span>
                  </div>
                ))}
                <div className="tech-page__code-brace">{'}'}</div>
              </div>
            </aside>
          </div>
        </section>

        {/* 2. SELECTED PROJECTS */}
        <section
          id="selected-projects"
          className="tech-page__section tech-page__section--projects tech-page__scroll-reveal"
          aria-labelledby="projects-heading"
        >
          <div className="tech-page__section-header-split">
            <div className="tech-page__section-header">
              <span className="tech-page__section-index">01 // SELECTED_PROJECTS</span>
              <h2 id="projects-heading" className="tech-page__section-title">
                Selected work. <span className="tech-page__title-italic">Practical</span> thinking.
              </h2>
            </div>

            <p className="tech-page__section-intro">
              A collection of projects built around solving real problems through technology.
            </p>
          </div>

          <div className="tech-page__projects-stack">
            {featuredProject && (
              <article className="tech-page__fraudguard" aria-labelledby="featured-tech-title">
                <span className="tech-page__corner tech-page__corner--tl" aria-hidden="true">+</span>
                <span className="tech-page__corner tech-page__corner--tr" aria-hidden="true">+</span>
                <span className="tech-page__corner tech-page__corner--bl" aria-hidden="true">+</span>
                <span className="tech-page__corner tech-page__corner--br" aria-hidden="true">+</span>

                <div className="tech-page__fg-topbar">
                  <div className="tech-page__fg-badges">
                    <span className="tech-page__project-id">
                      {featuredProject.projectCode || 'PRJ_01'}
                    </span>
                    <span className="tech-page__featured-badge">
                      <span className="tech-page__badge-dot" aria-hidden="true" />
                      Featured Project · {featuredProject.status || 'Live'}
                    </span>
                  </div>
                  <span className="tech-page__fg-meta">
                    {featuredProject.contextTag ||
                      (featuredProject.technologies || []).slice(0, 3).join(' · ').toUpperCase()}
                  </span>
                </div>

                <div className="tech-page__fg-grid">
                  <div className="tech-page__fg-overview">
                    <h3 id="featured-tech-title" className="tech-page__fg-title">
                      {featuredProject.title}
                    </h3>

                    <p className="tech-page__fg-desc">{featuredProject.description}</p>

                    {featuredProject.thumbnailUrl && (
                      <div style={{ marginTop: '14px' }}>
                        <img
                          src={featuredProject.thumbnailUrl}
                          alt={featuredProject.title}
                          style={{
                            maxWidth: '100%',
                            borderRadius: '4px',
                            border: '1px solid rgba(255,255,255,0.12)',
                          }}
                        />
                      </div>
                    )}

                    {featuredProject.technologies?.length > 0 && (
                      <div className="tech-page__fg-stack-block">
                        <span className="tech-page__mono-label">TECH STACK // DEPENDENCIES</span>
                        <ul
                          className="tech-page__stack-pills"
                          aria-label={`${featuredProject.title} technology stack`}
                        >
                          {featuredProject.technologies.map((tech) => (
                            <li key={tech}>{tech}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {(featuredProject.liveUrl || featuredProject.githubUrl) && (
                      <div className="tech-page__fg-actions">
                        {featuredProject.liveUrl && (
                          <a
                            href={featuredProject.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="tech-page__btn tech-page__btn--primary"
                          >
                            <span>VIEW LIVE PROJECT</span>
                            <ArrowUpRight size={14} aria-hidden="true" />
                          </a>
                        )}
                        {featuredProject.githubUrl && (
                          <a
                            href={featuredProject.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="tech-page__btn tech-page__btn--secondary"
                          >
                            <span>VIEW SOURCE CODE</span>
                            <ArrowUpRight size={14} aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  {featuredProject.features?.length > 0 && (
                    <div className="tech-page__fg-modules">
                      <div className="tech-page__modules-head">
                        <span className="tech-page__mono-label">
                          ARCHITECTURE // CORE CAPABILITIES
                        </span>
                        <span className="tech-page__modules-count">
                          {String(featuredProject.features.length).padStart(2, '0')} MODULES
                        </span>
                      </div>

                      <ol className="tech-page__feature-list">
                        {featuredProject.features.map((feature, index) => (
                          <li key={feature} className="tech-page__feature-row">
                            <span className="tech-page__feature-idx">
                              {String(index + 1).padStart(2, '0')}
                            </span>
                            <span className="tech-page__feature-name">{feature}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>
              </article>
            )}

            {secondaryProjects.map((project, idx) => (
              <article
                key={project.id || project.slug || project.title}
                className="tech-page__detecta"
                aria-labelledby={`tech-proj-${project.id || idx}`}
              >
                <div className="tech-page__detecta-header">
                  <div className="tech-page__detecta-id-row">
                    <span className="tech-page__project-id">
                      {project.projectCode || `PRJ_${String(idx + 2).padStart(2, '0')}`}
                    </span>
                    <span className="tech-page__detecta-context">
                      {project.contextTag || project.status || 'PROJECT'}
                    </span>
                  </div>

                  <div className="tech-page__detecta-title-row">
                    <h3 id={`tech-proj-${project.id || idx}`} className="tech-page__detecta-title">
                      {project.title}
                    </h3>
                    <p className="tech-page__detecta-desc">{project.description}</p>
                  </div>
                </div>

                {project.highlights?.length > 0 ? (
                  <div className="tech-page__detecta-flow">
                    {project.highlights.map((block, bIdx) => (
                      <div key={block.tag} className="tech-page__detecta-node">
                        <span className="tech-page__detecta-tag">{block.tag}</span>
                        <h4 className="tech-page__detecta-node-title">{block.title}</h4>
                        <p className="tech-page__detecta-node-text">{block.text}</p>
                        {bIdx < project.highlights.length - 1 && (
                          <span className="tech-page__detecta-arrow" aria-hidden="true">
                            →
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <>
                    {project.technologies?.length > 0 && (
                      <ul className="tech-page__stack-pills" style={{ marginTop: '18px' }}>
                        {project.technologies.map((t) => (
                          <li key={t}>{t}</li>
                        ))}
                      </ul>
                    )}
                    {(project.liveUrl || project.githubUrl) && (
                      <div className="tech-page__fg-actions" style={{ marginTop: '18px' }}>
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="tech-page__btn tech-page__btn--primary"
                          >
                            <span>VIEW LIVE PROJECT</span>
                            <ArrowUpRight size={14} aria-hidden="true" />
                          </a>
                        )}
                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="tech-page__btn tech-page__btn--secondary"
                          >
                            <span>VIEW SOURCE CODE</span>
                            <ArrowUpRight size={14} aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    )}
                  </>
                )}
              </article>
            ))}
          </div>
        </section>

        {/* 3. TECHNICAL SKILLS */}
        <section
          className="tech-page__section tech-page__scroll-reveal"
          aria-labelledby="skills-heading"
        >
          <div className="tech-page__section-header">
            <span className="tech-page__section-index">02 // TECHNICAL_SKILLS</span>
            <h2 id="skills-heading" className="tech-page__section-title">
              Tools I <span className="tech-page__title-italic">work</span> with.
            </h2>
          </div>

          <div className="tech-page__skills-grid">
            {SKILL_CATEGORIES.map((category) => (
              <article key={category.index} className="tech-page__skill-panel">
                <div className="tech-page__skill-top">
                  <span className="tech-page__skill-code">{category.code}</span>
                  <span className="tech-page__skill-num">{category.index}</span>
                </div>

                <h3 className="tech-page__skill-title">{category.title}</h3>

                <ul className="tech-page__skill-tags">
                  {category.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        {/* 4. DEVELOPMENT APPROACH */}
        <section
          className="tech-page__section tech-page__scroll-reveal"
          aria-labelledby="approach-heading"
        >
          <div className="tech-page__section-header">
            <span className="tech-page__section-index">03 // WORKFLOW_PIPELINE</span>
            <h2 id="approach-heading" className="tech-page__section-title">
              From problem to <span className="tech-page__title-italic">working</span> solution.
            </h2>
          </div>

          <ol className="tech-page__pipeline">
            {DEVELOPMENT_APPROACH.map((item) => (
              <li key={item.step} className="tech-page__pipeline-step">
                <div className="tech-page__pipeline-rail" aria-hidden="true">
                  <span className="tech-page__pipeline-node">{item.step}</span>
                  <span className="tech-page__pipeline-line" />
                </div>

                <div className="tech-page__pipeline-body">
                  <h3 className="tech-page__pipeline-title">{item.title}</h3>
                  <p className="tech-page__pipeline-desc">{item.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* 5. ACADEMIC BACKGROUND */}
        <section
          className="tech-page__section tech-page__scroll-reveal"
          aria-labelledby="education-heading"
        >
          <div className="tech-page__education-grid">
            <div className="tech-page__section-header">
              <span className="tech-page__section-index">04 // ACADEMIC_BACKGROUND</span>
              <h2 id="education-heading" className="tech-page__section-title">
                Where technology meets <span className="tech-page__title-italic">learning</span>.
              </h2>
            </div>

            <div className="tech-page__education-spec">
              <div className="tech-page__education-row">
                <span className="tech-page__mono-label">DEGREE</span>
                <p className="tech-page__education-value">
                  B.Tech — Computer Science &amp; Engineering (AI &amp; Data Science)
                </p>
              </div>
              <div className="tech-page__education-row">
                <span className="tech-page__mono-label">INSTITUTION</span>
                <p className="tech-page__education-value">JECRC University, Jaipur</p>
              </div>
              <div className="tech-page__education-row">
                <span className="tech-page__mono-label">BATCH</span>
                <p className="tech-page__education-value tech-page__education-batch">2024–2028</p>
              </div>
            </div>
          </div>
        </section>

        {/* 6. CLOSING CTA */}
        <section
          className="tech-page__cta-section tech-page__scroll-reveal"
          aria-labelledby="tech-cta-heading"
        >
          <span className="tech-page__section-index">05 // INITIATE_CONTACT</span>
          <h2 id="tech-cta-heading" className="tech-page__cta-title">
            Have an idea worth <span className="tech-page__title-italic">building</span>?
          </h2>
          <p className="tech-page__cta-copy">
            Let&apos;s connect, exchange ideas and explore what technology can make possible.
          </p>

          <div className="tech-page__cta-actions">
            <Link to="/contact" className="tech-page__btn tech-page__btn--primary">
              <span>LET&apos;S CONNECT</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
            <Link to="/photography" className="tech-page__btn tech-page__btn--secondary">
              <span>EXPLORE MY CREATIVE WORK</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="tech-page__footer">
        <Link to="/" className="tech-page__footer-home">
          ← RETURN TO HOME
        </Link>
        <span className="tech-page__footer-loc">JAIPUR, INDIA — PORTFOLIO 2026</span>
      </footer>

      <CreativeIndexDrawer
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
        sections={sections}
        drawerId="tech-nav-drawer"
      />
    </div>
  );
}
