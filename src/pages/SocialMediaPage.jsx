import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import CreativeIndexDrawer from '../components/CreativeIndexDrawer';
import './SocialMediaPage.css';

gsap.registerPlugin(ScrollTrigger);

const SERVICES = [
  {
    index: '01',
    title: 'Social Media Strategy',
    description:
      'Aligning voice, positioning and publishing priorities around what a brand genuinely stands for.',
  },
  {
    index: '02',
    title: 'Content Planning & Calendars',
    description:
      'Organizing campaigns, recurring themes and launch timelines into a clear, dependable cadence.',
  },
  {
    index: '03',
    title: 'Reels & Short-form Content',
    description:
      'Shaping concise vertical edits, pacing and visual hooks built for modern social feeds.',
  },
  {
    index: '04',
    title: 'Creative Direction',
    description:
      'Guiding photography, framing and copy tone so every post belongs to one cohesive identity.',
  },
  {
    index: '05',
    title: 'Community Management',
    description:
      'Keeping audience interaction thoughtful, timely and rooted in real two-way conversation.',
  },
  {
    index: '06',
    title: 'Performance Tracking & Insights',
    description:
      'Reviewing content response patterns to refine format choices, clarity and future iterations.',
  },
];

const WORKFLOW_STEPS = [
  { index: '01', label: 'Research' },
  { index: '02', label: 'Strategy' },
  { index: '03', label: 'Content Planning' },
  { index: '04', label: 'Creation' },
  { index: '05', label: 'Publishing' },
  { index: '06', label: 'Review & Insights' },
];

const APPROACH_PILLARS = [
  'Consistency over frequency',
  'Clear brand communication',
  'Creative storytelling',
  'Audience understanding',
];

export default function SocialMediaPage({ sections = [] }) {
  const pageRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const pageEl = pageRef.current;
    if (!pageEl) return undefined;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.social-page__hero-reveal', {
        y: 18,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      const scrollSections = gsap.utils.toArray('.social-page__scroll-reveal');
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
    <div ref={pageRef} className="social-page">
      <header className="social-page__topbar social-page__hero-reveal">
        <div className="social-page__topbar-left">
          <Link to="/" className="social-page__wordmark">
            DIVYANSH SONI
          </Link>
          <Link to="/" className="social-page__home-link">
            <span aria-hidden="true">←</span>
            <span>HOME</span>
          </Link>
        </div>

        <div className="social-page__topbar-right">
          <span className="social-page__year">PORTFOLIO / 2026</span>
          <button
            type="button"
            className="social-page__menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="social-nav-drawer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            <span className="social-page__menu-icon" aria-hidden="true">
              <span />
              <span />
            </span>
          </button>
        </div>
      </header>

      <main className="social-page__container">
        {/* 1. HERO */}
        <section className="social-page__hero" aria-labelledby="social-heading">
          <p className="social-page__eyebrow social-page__hero-reveal">
            SOCIAL MEDIA MANAGEMENT
          </p>

          <h1 id="social-heading" className="social-page__heading social-page__hero-reveal">
            Building brands through{' '}
            <em className="social-page__serif-accent">meaningful</em> digital presence
            <span className="social-page__dot">.</span>
          </h1>

          <div className="social-page__hero-bottom social-page__hero-reveal">
            <p className="social-page__subtitle">
              From content planning to community management, I help brands communicate consistently
              and connect with their audience.
            </p>

            <div className="social-page__hero-actions">
              <a
                href="#selected-work"
                className="social-page__btn social-page__btn--primary"
              >
                <span>EXPLORE SELECTED WORK</span>
                <span aria-hidden="true">↓</span>
              </a>
              <Link
                to="/contact"
                className="social-page__btn social-page__btn--secondary"
              >
                <span>CONTACT ME</span>
                <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>

          <div className="social-page__hero-meta social-page__hero-reveal">
            <span>STRATEGY · CONTENT · COMMUNITY</span>
            <span className="social-page__sep" aria-hidden="true">/</span>
            <span>JAIPUR, INDIA</span>
          </div>
        </section>

        {/* 2. WHAT I DO */}
        <section
          className="social-page__section social-page__scroll-reveal"
          aria-labelledby="services-heading"
        >
          <div className="social-page__section-header">
            <span className="social-page__section-index">01 / WHAT I DO</span>
            <h2 id="services-heading" className="social-page__section-title">
              Structured <em className="social-page__serif-accent">execution</em> across voice,
              rhythm and community.
            </h2>
          </div>

          <div className="social-page__services-grid">
            {SERVICES.map((service) => (
              <article key={service.index} className="social-page__service-item">
                <span className="social-page__service-num">{service.index}</span>
                <h3 className="social-page__service-title">{service.title}</h3>
                <p className="social-page__service-desc">{service.description}</p>
              </article>
            ))}
          </div>
        </section>

        {/* 3. SELECTED WORK / EXPERIENCE */}
        <section
          id="selected-work"
          className="social-page__section social-page__section--work social-page__scroll-reveal"
          aria-labelledby="work-heading"
        >
          <div className="social-page__section-header">
            <span className="social-page__section-index">02 / SELECTED WORK &amp; EXPERIENCE</span>
            <h2 id="work-heading" className="social-page__section-title">
              Platforms, travel storytelling and{' '}
              <em className="social-page__serif-accent">community</em> growth.
            </h2>
          </div>

          <div className="social-page__work-layout">
            {/* A. Flagship horizontal editorial feature — THE EVENTUM */}
            <article className="social-page__case social-page__case--featured">
              <div className="social-page__case-lead">
                <div className="social-page__case-meta">
                  <span className="social-page__case-index">01</span>
                  <span className="social-page__case-role">SOCIAL MEDIA MANAGER</span>
                </div>

                <h3 className="social-page__case-title">THE EVENTUM</h3>
                <p className="social-page__case-context">
                  Campus event discovery and updates platform.
                </p>

                <div className="social-page__case-links">
                  <a
                    href="https://theeventum.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-page__ext-link social-page__ext-link--primary"
                  >
                    <span>VISIT WEBSITE</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                  <a
                    href="https://www.instagram.com/the_eventum_/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="social-page__ext-link"
                  >
                    <span>INSTAGRAM @THE_EVENTUM_</span>
                    <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </div>

              <div className="social-page__case-detail">
                <p className="social-page__detail-label">FOCUS AREAS</p>
                <p className="social-page__case-desc">
                  Social media content, event communication, creative planning and audience
                  engagement tailored around campus happenings and real-time updates.
                </p>
                <ul className="social-page__focus-tags" aria-label="The Eventum focus areas">
                  <li>Social Media Content</li>
                  <li>Event Communication</li>
                  <li>Creative Planning</li>
                  <li>Audience Engagement</li>
                </ul>
              </div>
            </article>

            {/* Asymmetric two-column pairing below */}
            <div className="social-page__work-pair">
              {/* B. Compact editorial column — YELORA TRAVELS */}
              <article className="social-page__case social-page__case--compact">
                <div className="social-page__case-meta">
                  <span className="social-page__case-index">02</span>
                  <span className="social-page__case-role">COMMUNITY &amp; SOCIAL MEDIA</span>
                </div>

                <h3 className="social-page__case-title">YELORA TRAVELS</h3>

                <p className="social-page__case-desc">
                  Community engagement, travel-related content and digital communication focused on
                  clear destination storytelling and audience connection.
                </p>

                <ul className="social-page__focus-tags" aria-label="Yelora Travels focus areas">
                  <li>Community Engagement</li>
                  <li>Travel Content</li>
                  <li>Digital Communication</li>
                </ul>
              </article>

              {/* C. Outcome-noted editorial feature — TEMPLE TRUST */}
              <article className="social-page__case social-page__case--reported">
                <div className="social-page__case-meta">
                  <span className="social-page__case-index">03</span>
                  <span className="social-page__case-role">SOCIAL MEDIA &amp; CONTENT GROWTH</span>
                </div>

                <h3 className="social-page__case-title">TEMPLE TRUST</h3>

                <p className="social-page__case-desc">
                  Structured content planning, visual storytelling and regular publishing built to
                  establish an authentic community presence from the ground up.
                </p>

                <div
                  className="social-page__reported-box"
                  aria-label="Reported page results for Temple Trust"
                >
                  <span className="social-page__reported-eyebrow">REPORTED PAGE RESULTS</span>
                  <div className="social-page__reported-figures">
                    <div>
                      <strong>0 → 5K+</strong>
                      <span>Followers reported</span>
                    </div>
                    <div>
                      <strong>1M+</strong>
                      <span>Reach reported</span>
                    </div>
                  </div>
                  <p className="social-page__reported-note">
                    Figures above reflect page results as reported for this work rather than
                    independently audited analytics.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* 4. MY WORKFLOW */}
        <section
          className="social-page__section social-page__scroll-reveal"
          aria-labelledby="workflow-heading"
        >
          <div className="social-page__section-header">
            <span className="social-page__section-index">03 / MY WORKFLOW</span>
            <h2 id="workflow-heading" className="social-page__section-title">
              A clear creative cycle from <em className="social-page__serif-accent">research</em>{' '}
              to review.
            </h2>
          </div>

          <ol className="social-page__workflow">
            {WORKFLOW_STEPS.map((step, idx) => (
              <li key={step.index} className="social-page__workflow-step">
                <div className="social-page__workflow-card">
                  <span className="social-page__workflow-index">{step.index}</span>
                  <span className="social-page__workflow-label">{step.label}</span>
                </div>
                {idx < WORKFLOW_STEPS.length - 1 && (
                  <span className="social-page__workflow-arrow" aria-hidden="true">
                    →
                  </span>
                )}
              </li>
            ))}
          </ol>
        </section>

        {/* 5. APPROACH */}
        <section
          className="social-page__section social-page__scroll-reveal"
          aria-labelledby="approach-heading"
        >
          <div className="social-page__approach-grid">
            <div className="social-page__section-header">
              <span className="social-page__section-index">04 / APPROACH</span>
              <h2 id="approach-heading" className="social-page__section-title">
                Presence built on clarity, not{' '}
                <em className="social-page__serif-accent">noise</em>.
              </h2>
            </div>

            <div className="social-page__approach-body">
              <p>
                Good social media is not just about posting frequently; it is about consistency,
                clear communication, creative storytelling and genuinely understanding the audience
                on the other side of the screen. Every calendar, caption and frame works best when
                people recognize the voice behind it immediately.
              </p>

              <ul className="social-page__approach-list">
                {APPROACH_PILLARS.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 6. CLOSING CTA */}
        <section
          className="social-page__cta-section social-page__scroll-reveal"
          aria-labelledby="social-cta-heading"
        >
          <p className="social-page__section-index">05 / COLLABORATE</p>
          <h2 id="social-cta-heading" className="social-page__cta-title">
            Have a brand worth <em className="social-page__serif-accent">talking</em> about?
          </h2>

          <div className="social-page__cta-actions">
            <Link to="/contact" className="social-page__btn social-page__btn--primary">
              <span>Let&apos;s work together.</span>
              <span aria-hidden="true">↗</span>
            </Link>
            <Link to="/photography" className="social-page__btn social-page__btn--secondary">
              <span>VIEW PHOTOGRAPHY WORK</span>
              <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </section>
      </main>

      <footer className="social-page__footer">
        <Link to="/" className="social-page__footer-home">
          ← RETURN TO HOME
        </Link>
        <span className="social-page__footer-loc">JAIPUR, INDIA — PORTFOLIO 2026</span>
      </footer>

      <CreativeIndexDrawer
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
        sections={sections}
        drawerId="social-nav-drawer"
      />
    </div>
  );
}
