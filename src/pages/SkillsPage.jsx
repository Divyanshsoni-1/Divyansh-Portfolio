import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { fetchPublicSkills } from '../api/publicApi';
import { usePublicResource } from '../hooks/usePublicResource';
import CreativeIndexDrawer from '../components/CreativeIndexDrawer';
import './SkillsPage.css';

const FALLBACK_SKILLS_BUNDLE = {
  domains: null,
  coreTools: null,
};

const transformSkillsBundle = (res) => {
  if (!Array.isArray(res?.categories)) return null;
  const domains = res.categories.map((cat, idx) => ({
    index: String(idx + 1).padStart(2, '0'),
    id: cat.slug || cat.id,
    kicker: cat.kicker || 'DISCIPLINE',
    title: cat.title,
    description: cat.description || '',
    route: cat.route || '/contact',
    routeLabel: cat.routeLabel || 'CONNECT',
    skills: Array.isArray(cat.skills)
      ? cat.skills.map((s) =>
          s.proficiency ? `${s.name} · ${s.proficiency}` : s.name
        )
      : [],
  }));
  const coreTools = Array.isArray(res.coreTools)
    ? res.coreTools.map((tool, idx) => ({
        index: String(idx + 1).padStart(2, '0'),
        name: tool.name,
        scope: tool.toolScope || 'CORE TOOL',
      }))
    : null;
  return { domains, coreTools };
};

gsap.registerPlugin(ScrollTrigger);

const SKILL_DOMAINS = [
  {
    index: '01',
    id: 'photography',
    kicker: 'VISUAL CRAFT',
    title: 'Photography & Visual Creation',
    description:
      'Framing live performances, commercial subjects, portraits and spaces with consistent post-production.',
    route: '/photography',
    routeLabel: 'PHOTOGRAPHY ARCHIVE',
    skills: [
      'Professional Photography',
      'Concert Photography',
      'Product Photography',
      'Portrait Photography',
      'Real Estate Photography',
      'Visual Storytelling',
      'Photo Editing',
      'Adobe Lightroom',
      'Adobe Photoshop',
    ],
  },
  {
    index: '02',
    id: 'social-media',
    kicker: 'DIGITAL COMMUNICATION',
    title: 'Social Media & Content',
    description:
      'Connecting creative output with audience clarity through planning, channel consistency and active engagement.',
    route: '/social-media',
    routeLabel: 'SOCIAL MEDIA WORK',
    skills: [
      'Social Media Management',
      'Content Planning',
      'Content Strategy',
      'Instagram Management',
      'Community Engagement',
      'Audience Understanding',
      'Digital Communication',
    ],
  },
  {
    index: '03',
    id: 'video-editing',
    kicker: 'MOTION & SEQUENCE',
    title: 'Video & Editing',
    description:
      'Editing short-form reels, event recaps and paced visual sequences shaped for modern social feeds.',
    route: '/videography',
    routeLabel: 'VIDEOGRAPHY WORK',
    skills: [
      'Video Editing',
      'Adobe Premiere Pro',
      'Short-form Content',
      'Reels & Event Recaps',
      'Visual Sequencing',
    ],
  },
  {
    index: '04',
    id: 'technology',
    kicker: 'ENGINEERING & DATA',
    title: 'Technology & Development',
    description:
      'Applying programming fundamentals, web interfaces, data workflows and machine learning libraries to practical builds.',
    route: '/tech',
    routeLabel: 'TECH & PROJECTS',
    skills: [
      'C',
      'C++',
      'Python',
      'Java',
      'HTML',
      'CSS',
      'JavaScript',
      'React',
      'Data Structures & Algorithms',
      'Data Science',
      'Machine Learning',
      'Scikit-learn',
      'Pandas',
      'NumPy',
      'Streamlit',
    ],
  },
];

const CORE_TOOLS = [
  { index: '01', name: 'Adobe Lightroom', scope: 'CREATIVE SUITE' },
  { index: '02', name: 'Adobe Photoshop', scope: 'CREATIVE SUITE' },
  { index: '03', name: 'Adobe Premiere Pro', scope: 'CREATIVE SUITE' },
  { index: '04', name: 'React', scope: 'WEB INTERFACE' },
  { index: '05', name: 'Python', scope: 'CORE LANGUAGE' },
  { index: '06', name: 'Streamlit', scope: 'DATA APPS' },
  { index: '07', name: 'Scikit-learn', scope: 'MACHINE LEARNING' },
  { index: '08', name: 'Pandas', scope: 'DATA ANALYSIS' },
  { index: '09', name: 'NumPy', scope: 'NUMERICAL COMPUTING' },
];

export default function SkillsPage({ sections = [] }) {
  const pageRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const fetchedSkills = usePublicResource(
    fetchPublicSkills,
    FALLBACK_SKILLS_BUNDLE,
    transformSkillsBundle
  );
  const skillDomains = fetchedSkills.domains || SKILL_DOMAINS;
  const coreTools = fetchedSkills.coreTools || CORE_TOOLS;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const pageEl = pageRef.current;
    if (!pageEl) return undefined;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.skills-page__hero-reveal', {
        y: 18,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      const scrollSections = gsap.utils.toArray('.skills-page__scroll-reveal');
      scrollSections.forEach((section) => {
        gsap.from(section, {
          y: 22,
          opacity: 0,
          duration: 0.78,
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
    <div ref={pageRef} className="skills-page">
      <header className="skills-page__topbar skills-page__hero-reveal">
        <div className="skills-page__topbar-left">
          <Link to="/" className="skills-page__wordmark">
            DIVYANSH SONI
          </Link>
          <Link to="/" className="skills-page__home-link">
            <span aria-hidden="true">←</span>
            <span>HOME</span>
          </Link>
        </div>

        <div className="skills-page__topbar-right">
          <span className="skills-page__year">PORTFOLIO / 2026</span>
          <button
            type="button"
            className="skills-page__menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="skills-nav-drawer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            <span className="skills-page__menu-icon" aria-hidden="true">
              <span />
              <span />
            </span>
          </button>
        </div>
      </header>

      <main className="skills-page__container">
        {/* Hero */}
        <section className="skills-page__hero" aria-labelledby="skills-heading">
          <p className="skills-page__eyebrow skills-page__hero-reveal">
            SKILLS &amp; CAPABILITIES
          </p>

          <h1 id="skills-heading" className="skills-page__heading skills-page__hero-reveal">
            A mix of <em className="skills-page__serif-accent">creative</em> instinct and technical
            thinking<span className="skills-page__dot">.</span>
          </h1>

          <div className="skills-page__hero-bottom skills-page__hero-reveal">
            <p className="skills-page__subtitle">
              My work brings together visual storytelling, photography, social media content
              strategy, video editing and technology—practiced across client shoots, digital
              communities and software projects.
            </p>

            <div className="skills-page__hero-actions">
              <a
                href="#skills-matrix"
                className="skills-page__btn skills-page__btn--primary"
              >
                <span>EXPLORE CAPABILITIES</span>
                <span aria-hidden="true">↓</span>
              </a>
              <Link
                to="/experience"
                className="skills-page__btn skills-page__btn--secondary"
              >
                <span>VIEW EXPERIENCE</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </div>

          <nav
            className="skills-page__index-bar skills-page__hero-reveal"
            aria-label="Skill discipline quick navigation"
          >
            {skillDomains.map((domain) => (
              <a key={domain.id} href={`#domain-${domain.id}`} className="skills-page__index-pill">
                <span className="skills-page__index-num">{domain.index}</span>
                <span>{domain.title}</span>
              </a>
            ))}
          </nav>
        </section>

        {/* Structured Disciplines Matrix */}
        <section
          id="skills-matrix"
          className="skills-page__matrix-section"
          aria-label="Core skill disciplines"
        >
          {skillDomains.map((domain) => (
            <article
              key={domain.id}
              id={`domain-${domain.id}`}
              className="skills-page__domain-row skills-page__scroll-reveal"
              aria-labelledby={`heading-${domain.id}`}
            >
              <div className="skills-page__domain-lead">
                <div className="skills-page__domain-meta">
                  <span className="skills-page__domain-num">{domain.index}</span>
                  <span className="skills-page__domain-kicker">{domain.kicker}</span>
                </div>

                <h2 id={`heading-${domain.id}`} className="skills-page__domain-title">
                  {domain.title}
                </h2>

                <p className="skills-page__domain-desc">{domain.description}</p>

                <Link to={domain.route} className="skills-page__domain-link">
                  <span>{domain.routeLabel}</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </Link>
              </div>

              <ul
                className="skills-page__skill-list"
                aria-label={`${domain.title} skills`}
              >
                {domain.skills.map((skill) => (
                  <li key={skill} className="skills-page__skill-cell">
                    <span className="skills-page__cell-marker" aria-hidden="true" />
                    <span>{skill}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </section>

        {/* Compact Tools & Technologies Grid */}
        <section
          className="skills-page__tools-section skills-page__scroll-reveal"
          aria-labelledby="tools-heading"
        >
          <div className="skills-page__tools-header">
            <span className="skills-page__eyebrow">TOOLS &amp; TECHNOLOGIES</span>
            <h2 id="tools-heading" className="skills-page__tools-title">
              Core <em className="skills-page__serif-accent">software</em> &amp; technical stack.
            </h2>
          </div>

          <ul className="skills-page__tools-grid" aria-label="Core software and libraries">
            {coreTools.map((tool) => (
              <li key={tool.name} className="skills-page__tool-card">
                <div className="skills-page__tool-top">
                  <span className="skills-page__tool-num">{tool.index}</span>
                  <span className="skills-page__tool-scope">{tool.scope}</span>
                </div>
                <strong className="skills-page__tool-name">{tool.name}</strong>
              </li>
            ))}
          </ul>
        </section>

        {/* Closing Section */}
        <section
          className="skills-page__closing skills-page__scroll-reveal"
          aria-labelledby="skills-closing-heading"
        >
          <p className="skills-page__eyebrow">CLOSING PERSPECTIVE</p>
          <h2 id="skills-closing-heading" className="skills-page__closing-title">
            Different skills. One <em className="skills-page__serif-accent">creative</em>{' '}
            perspective<span className="skills-page__dot">.</span>
          </h2>
          <p className="skills-page__closing-copy">
            Creativity, clear communication and technology do not sit in separate boxes in my
            work—observing through a lens sharpens visual storytelling, social media grounds it in
            audience connection, and code turns structured ideas into working tools.
          </p>

          <div className="skills-page__closing-actions">
            <Link to="/contact" className="skills-page__btn skills-page__btn--primary">
              <span>GET IN TOUCH</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
            <Link to="/experience" className="skills-page__btn skills-page__btn--secondary">
              <span>VIEW EXPERIENCE</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="skills-page__footer">
        <Link to="/" className="skills-page__footer-home">
          ← RETURN TO HOME
        </Link>
        <span className="skills-page__footer-loc">JAIPUR, INDIA — PORTFOLIO 2026</span>
      </footer>

      <CreativeIndexDrawer
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
        sections={sections}
        drawerId="skills-nav-drawer"
      />
    </div>
  );
}
