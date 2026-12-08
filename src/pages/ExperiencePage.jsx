import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { fetchPublicExperience, fetchPublicPhotos } from '../api/publicApi';
import { usePublicResource } from '../hooks/usePublicResource';
import { mapDbPhotoToCatalogItem, PHOTO_COLLECTION } from '../data/photographyCatalog';
import CreativeIndexDrawer from '../components/CreativeIndexDrawer';
import './ExperiencePage.css';

const transformExperienceList = (res) => {
  if (!Array.isArray(res?.experiences)) return null;
  return res.experiences.map((exp, idx) => ({
    index: String(idx + 1).padStart(2, '0'),
    id: exp.id || exp.slug,
    eyebrow:
      exp.eyebrow ||
      (exp.startDate || exp.currentlyWorking || exp.endDate
        ? `${exp.organization.toUpperCase()} · ${exp.startDate || ''}${
            exp.currentlyWorking ? ' — PRESENT' : exp.endDate ? ` — ${exp.endDate}` : ''
          }`
        : exp.organization.toUpperCase()),
    title:
      exp.role && exp.organization && !exp.role.includes(exp.organization)
        ? `${exp.role} — ${exp.organization}`
        : exp.role || exp.organization,
    summary: exp.description,
    highlights: Array.isArray(exp.highlights) ? exp.highlights : [],
    links: Array.isArray(exp.links)
      ? exp.links.map((l) => ({ label: l.label, href: l.url, primary: Boolean(l.primary) }))
      : [],
    reportedMetrics:
      Array.isArray(exp.reportedMetrics) && exp.reportedMetrics.length > 0
        ? exp.reportedMetrics
        : undefined,
    reportedNote: exp.reportedNote || '',
    hasArchivePreview: Boolean(exp.hasArchivePreview),
  }));
};

const transformExpStills = (res) =>
  Array.isArray(res?.photos) ? res.photos.map(mapDbPhotoToCatalogItem) : null;

gsap.registerPlugin(ScrollTrigger);

const TIMELINE_ENTRIES = [
  {
    index: '01',
    id: 'photography-content',
    eyebrow: 'PRACTICE · 2–3 YEARS',
    title: 'Photography & Content Creation',
    summary:
      'Around 2–3 years of hands-on photography and visual content creation, evolving from live stage frames into multi-industry shoots.',
    highlights: [
      'Concert photography and visual storytelling across live events.',
      'Recent part-time commercial shoots spanning gyms, hospitals, products, real estate, and cafes.',
      'Post-production and video cutting with Adobe Lightroom, Photoshop, and Premiere Pro.',
    ],
    links: [],
    hasArchivePreview: true,
  },
  {
    index: '02',
    id: 'the-eventum',
    eyebrow: 'SOCIAL MEDIA MANAGEMENT',
    title: 'Social Media Management — The Eventum',
    summary:
      'Led social media management and content planning centered on active event discovery and clear audience communication.',
    highlights: [
      'Planned and structured recurring Instagram content tailored to event announcements.',
      'Shaped event communication and day-to-day digital brand presence.',
    ],
    links: [
      {
        label: 'WEBSITE',
        href: 'https://theeventum.com/',
        primary: true,
      },
      {
        label: 'INSTAGRAM @THE_EVENTUM_',
        href: 'https://www.instagram.com/the_eventum_/',
        primary: false,
      },
    ],
    hasArchivePreview: false,
  },
  {
    index: '03',
    id: 'yelora-travels',
    eyebrow: 'COMMUNITY & SOCIAL MEDIA',
    title: 'Community & Social Media — Yelora Travels',
    summary:
      'Supported social media content creation and community engagement around travel storytelling and destination communication.',
    highlights: [
      'Maintained community interaction across social channels.',
      'Contributed to travel-oriented content curation and audience engagement.',
    ],
    links: [],
    hasArchivePreview: false,
  },
  {
    index: '04',
    id: 'temple-trust',
    eyebrow: 'SOCIAL MEDIA GROWTH & CONTENT',
    title: 'Temple Trust Social Media',
    summary:
      'Contributed to structured content planning, publishing consistency and digital community growth for a temple trust social page.',
    highlights: [
      'Focused on accessible storytelling and regular community updates.',
    ],
    reportedMetrics: [
      { figure: '0 → 5K+', detail: 'Followers' },
      { figure: '1M+', detail: 'Reach' },
    ],
    reportedNote:
      'Reported results as shared for this social page, presented transparently rather than as independently verified analytics.',
    links: [],
    hasArchivePreview: false,
  },
  {
    index: '05',
    id: 'jecrc-photography-club',
    eyebrow: 'CAMPUS INVOLVEMENT · JAIPUR, RAJASTHAN',
    title: 'Core Team Member — Official Photography Club of JECRC University',
    summary:
      'Campus community involvement as a Core Team Member of JECRC University’s official Photography Club in Jaipur, Rajasthan.',
    highlights: [
      'Role: Core Team Member',
      'Organisation: Official Photography Club of JECRC University',
      'Location: Jaipur, Rajasthan',
      // Add specific contributions or campus coverage details below when ready
    ],
    links: [],
    hasArchivePreview: false,
  },
];

const TOOLS_AND_WORKFLOW = [
  {
    index: '01',
    name: 'Adobe Lightroom',
    role: 'COLOR & CURATION',
    detail: 'Tonal calibration, batch culling and cohesive visual color treatment.',
  },
  {
    index: '02',
    name: 'Adobe Photoshop',
    role: 'RETOUCHING & GRAPHICS',
    detail: 'Detailed cleanups, compositing and polished campaign-ready stills.',
  },
  {
    index: '03',
    name: 'Adobe Premiere Pro',
    role: 'MOTION & REELS',
    detail: 'Paced timeline editing for reels, live recaps and visual stories.',
  },
  {
    index: '04',
    name: 'Social Media Content Planning & Management',
    role: 'STRATEGY & PUBLISHING',
    detail: 'Structured calendars, brand communication and community engagement.',
  },
];

export default function ExperiencePage({ sections = [] }) {
  const pageRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const timelineEntries = usePublicResource(
    fetchPublicExperience,
    TIMELINE_ENTRIES,
    transformExperienceList
  );
  const publicPhotos = usePublicResource(fetchPublicPhotos, PHOTO_COLLECTION, transformExpStills);

  const archiveStills = useMemo(() => {
    const picked = ['concert-IMG_5535', 'portrait-IMG_0181']
      .map((id) => publicPhotos.find((photo) => photo.id === id))
      .filter(Boolean);
    return picked.length > 0 ? picked : publicPhotos.slice(0, 2);
  }, [publicPhotos]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const pageEl = pageRef.current;
    if (!pageEl) return undefined;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.exp-page__hero-reveal', {
        y: 18,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      const scrollBlocks = gsap.utils.toArray('.exp-page__scroll-reveal');
      scrollBlocks.forEach((block) => {
        gsap.from(block, {
          y: 22,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: block,
            start: 'top 90%',
            once: true,
          },
        });
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={pageRef} className="exp-page">
      <header className="exp-page__topbar exp-page__hero-reveal">
        <div className="exp-page__topbar-left">
          <Link to="/" className="exp-page__wordmark">
            DIVYANSH SONI
          </Link>
          <Link to="/" className="exp-page__home-link">
            <span aria-hidden="true">←</span>
            <span>HOME</span>
          </Link>
        </div>

        <div className="exp-page__topbar-right">
          <span className="exp-page__year">PORTFOLIO / 2026</span>
          <button
            type="button"
            className="exp-page__menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="exp-nav-drawer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            <span className="exp-page__menu-icon" aria-hidden="true">
              <span />
              <span />
            </span>
          </button>
        </div>
      </header>

      <main className="exp-page__container">
        {/* 1. HERO */}
        <section className="exp-page__hero" aria-labelledby="experience-heading">
          <p className="exp-page__eyebrow exp-page__hero-reveal">EXPERIENCE</p>

          <h1 id="experience-heading" className="exp-page__heading exp-page__hero-reveal">
            The work behind the <em className="exp-page__serif-accent">perspective</em>
            <span className="exp-page__dot">.</span>
          </h1>

          <div className="exp-page__hero-bottom exp-page__hero-reveal">
            <p className="exp-page__subtitle">
              A look into my creative work across photography, content creation, social media
              management and collaborative media projects shaped over the past 2–3 years.
            </p>

            <div className="exp-page__hero-actions">
              <a
                href="#professional-journey"
                className="exp-page__btn exp-page__btn--primary"
              >
                <span>EXPLORE JOURNEY</span>
                <span aria-hidden="true">↓</span>
              </a>
              <Link
                to="/contact"
                className="exp-page__btn exp-page__btn--secondary"
              >
                <span>GET IN TOUCH</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        {/* 2. PROFESSIONAL JOURNEY (Vertical Editorial Timeline) */}
        <section
          id="professional-journey"
          className="exp-page__section exp-page__section--timeline"
          aria-labelledby="journey-heading"
        >
          <div className="exp-page__section-header exp-page__scroll-reveal">
            <span className="exp-page__section-index">01 / PROFESSIONAL JOURNEY</span>
            <h2 id="journey-heading" className="exp-page__section-title">
              Fieldwork, digital voices and <em className="exp-page__serif-accent">visual</em>{' '}
              execution.
            </h2>
          </div>

          <ol className="exp-page__timeline">
            {timelineEntries.map((entry) => (
              <li key={entry.id} className="exp-page__timeline-item exp-page__scroll-reveal">
                <div className="exp-page__timeline-marker" aria-hidden="true">
                  <span className="exp-page__timeline-dot" />
                  <span className="exp-page__timeline-num">{entry.index}</span>
                </div>

                <article className="exp-page__entry-card">
                  <div className="exp-page__entry-meta">
                    <span className="exp-page__entry-eyebrow">{entry.eyebrow}</span>
                  </div>

                  <h3 className="exp-page__entry-title">{entry.title}</h3>
                  <p className="exp-page__entry-summary">{entry.summary}</p>

                  <ul className="exp-page__entry-list">
                    {entry.highlights.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>

                  {entry.reportedMetrics && (
                    <div
                      className="exp-page__reported-block"
                      aria-label="Reported social page results for Temple Trust"
                    >
                      <span className="exp-page__reported-tag">REPORTED RESULTS</span>
                      <div className="exp-page__reported-stats">
                        {entry.reportedMetrics.map((metric) => (
                          <div key={metric.detail}>
                            <strong>{metric.figure}</strong>
                            <span>{metric.detail}</span>
                          </div>
                        ))}
                      </div>
                      <p className="exp-page__reported-note">{entry.reportedNote}</p>
                    </div>
                  )}

                  {entry.hasArchivePreview && archiveStills.length > 0 && (
                    <div className="exp-page__archive-strip">
                      {archiveStills.map((still) => (
                        <Link
                          key={still.id}
                          to="/photography"
                          className="exp-page__archive-thumb"
                          aria-label={`View ${still.title} in Photography portfolio`}
                        >
                          <img
                            src={still.src}
                            alt={still.title}
                            loading="lazy"
                            decoding="async"
                          />
                          <span className="exp-page__archive-cap">
                            <span>{still.subcategoryLabel}</span>
                            <strong>{still.title}</strong>
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}

                  {entry.links.length > 0 && (
                    <div className="exp-page__entry-links">
                      {entry.links.map((linkItem) => (
                        <a
                          key={linkItem.href}
                          href={linkItem.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`exp-page__ext-link ${
                            linkItem.primary ? 'exp-page__ext-link--primary' : ''
                          }`}
                        >
                          <span>{linkItem.label}</span>
                          <ArrowUpRight size={13} aria-hidden="true" />
                        </a>
                      ))}
                    </div>
                  )}
                </article>
              </li>
            ))}
          </ol>
        </section>

        {/* 3. CREATIVE APPROACH */}
        <section
          className="exp-page__section exp-page__scroll-reveal"
          aria-labelledby="approach-heading"
        >
          <div className="exp-page__approach-grid">
            <div className="exp-page__section-header">
              <span className="exp-page__section-index">02 / CREATIVE APPROACH</span>
              <h2 id="approach-heading" className="exp-page__section-title">
                How lens, narrative and <em className="exp-page__serif-accent">audience</em> align.
              </h2>
            </div>

            <div className="exp-page__approach-prose">
              <p>
                Every creative role informs the next. Photography sharpens how light, framing and
                atmosphere carry emotion; visual storytelling shapes how moments hold together as a
                narrative; and understanding the audience turns those visuals into content strategy
                that actually connects.
              </p>
              <p>
                Whether covering a crowded concert stage, shooting commercial spaces, or planning a
                brand&apos;s social feed, the goal stays consistent: clear communication backed by
                intentional visual craft.
              </p>
            </div>
          </div>
        </section>

        {/* 4. TOOLS & WORKFLOW */}
        <section
          className="exp-page__section exp-page__scroll-reveal"
          aria-labelledby="tools-heading"
        >
          <div className="exp-page__section-header">
            <span className="exp-page__section-index">03 / TOOLS &amp; WORKFLOW</span>
            <h2 id="tools-heading" className="exp-page__section-title">
              Post-production &amp; <em className="exp-page__serif-accent">delivery</em> toolkit.
            </h2>
          </div>

          <div className="exp-page__tools-grid">
            {TOOLS_AND_WORKFLOW.map((tool) => (
              <article key={tool.index} className="exp-page__tool-item">
                <div className="exp-page__tool-top">
                  <span className="exp-page__tool-index">{tool.index}</span>
                  <span className="exp-page__tool-role">{tool.role}</span>
                </div>
                <h3 className="exp-page__tool-name">{tool.name}</h3>
                <p className="exp-page__tool-detail">{tool.detail}</p>
              </article>
            ))}
          </div>
        </section>

        {/* 5. CLOSING CTA */}
        <section
          className="exp-page__cta-section exp-page__scroll-reveal"
          aria-labelledby="exp-cta-heading"
        >
          <p className="exp-page__section-index">04 / NEXT COLLABORATION</p>
          <h2 id="exp-cta-heading" className="exp-page__cta-title">
            Let&apos;s create something{' '}
            <em className="exp-page__serif-accent">meaningful</em>
            <span className="exp-page__dot">.</span>
          </h2>

          <div className="exp-page__cta-actions">
            <Link to="/contact" className="exp-page__btn exp-page__btn--primary">
              <span>GET IN TOUCH</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
            <Link to="/photography" className="exp-page__btn exp-page__btn--secondary">
              <span>VIEW PHOTOGRAPHY</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="exp-page__footer">
        <Link to="/" className="exp-page__footer-home">
          ← RETURN TO HOME
        </Link>
        <span className="exp-page__footer-loc">JAIPUR, INDIA — PORTFOLIO 2026</span>
      </footer>

      <CreativeIndexDrawer
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
        sections={sections}
        drawerId="exp-nav-drawer"
      />
    </div>
  );
}
