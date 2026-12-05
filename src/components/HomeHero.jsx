import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FEATURED_PHOTO_ID, PHOTO_COLLECTION } from '../data/photographyCatalog';
import heroPortrait from '../assets/hero-portrait.webp.jpg';
import ParticleScene from './ParticleScene';
import CreativeIndexDrawer from './CreativeIndexDrawer';
import './HomeHero.css';

gsap.registerPlugin(ScrollTrigger);

const TICKER_ITEMS = [
  'PHOTOGRAPHY',
  'SOCIAL MEDIA STRATEGY',
  'VISUAL STORYTELLING',
  'FRAUDGUARD ML',
  'VIDEOGRAPHY',
  'CREATIVE DIRECTION',
  'TECHNOLOGY & DATA',
];

const FRAUDGUARD_STACK = ['Python', 'Streamlit', 'Scikit-learn', 'SHAP', 'Plotly', 'SQLite'];

const SOCIAL_CASES = [
  { name: 'The Eventum', role: 'Social Media Manager' },
  { name: 'Yelora Travels', role: 'Community & Travel Content' },
  { name: 'Temple Trust', role: 'Content Strategy & Growth' },
];

export default function HomeHero({ sections = [] }) {
  const pageRef = useRef(null);
  const heroStageRef = useRef(null);
  const progressBarRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const featuredPhoto = useMemo(
    () =>
      PHOTO_COLLECTION.find((photo) => photo.id === FEATURED_PHOTO_ID) || PHOTO_COLLECTION[0],
    []
  );

  const handleCloseDrawer = useCallback(() => {
    setMenuOpen(false);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const updateScrollProgress = () => {
      const bar = progressBarRef.current;
      if (!bar) return;

      const docEl = document.documentElement;
      const maxScroll = Math.max(docEl.scrollHeight - window.innerHeight, 1);
      const ratio = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
      bar.style.transform = `scaleX(${ratio})`;
    };

    updateScrollProgress();
    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    window.addEventListener('resize', updateScrollProgress, { passive: true });

    return () => {
      window.removeEventListener('scroll', updateScrollProgress);
      window.removeEventListener('resize', updateScrollProgress);
    };
  }, []);

  useEffect(() => {
    const pageEl = pageRef.current;
    if (!pageEl) return undefined;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) return undefined;

    let handlePointerMove = null;
    let handlePointerLeave = null;

    const ctx = gsap.context(() => {
      gsap.from('.hero-editorial__name-reveal', {
        y: 22,
        opacity: 0,
        duration: 0.95,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      gsap.from('.hero-editorial__reveal', {
        y: 16,
        opacity: 0,
        duration: 0.85,
        delay: 0.14,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      const scrollSections = gsap.utils.toArray('.home-signature__scroll-reveal');
      scrollSections.forEach((section) => {
        gsap.from(section, {
          y: 24,
          opacity: 0,
          duration: 0.8,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: section,
            start: 'top 88%',
            once: true,
          },
        });
      });

      const isFinePointer = window.matchMedia('(pointer: fine)').matches;
      if (isFinePointer && heroStageRef.current) {
        const moveX = gsap.quickTo(heroStageRef.current, 'x', {
          duration: 0.85,
          ease: 'power2.out',
        });
        const moveY = gsap.quickTo(heroStageRef.current, 'y', {
          duration: 0.85,
          ease: 'power2.out',
        });

        handlePointerMove = (event) => {
          const nx = (event.clientX / window.innerWidth) * 2 - 1;
          const ny = (event.clientY / window.innerHeight) * 2 - 1;
          moveX(-nx * 6);
          moveY(-ny * 4);
        };

        handlePointerLeave = () => {
          moveX(0);
          moveY(0);
        };

        window.addEventListener('pointermove', handlePointerMove, { passive: true });
        document.addEventListener('pointerleave', handlePointerLeave);
      }
    }, pageRef);

    return () => {
      if (handlePointerMove) {
        window.removeEventListener('pointermove', handlePointerMove);
      }
      if (handlePointerLeave) {
        document.removeEventListener('pointerleave', handlePointerLeave);
      }
      ctx.revert();
    };
  }, []);

  const handleScrollDown = (event) => {
    event.preventDefault();
    const target = document.getElementById('after-hero');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div ref={pageRef} className="home-signature">
      {/* Top Scroll Progress Indicator */}
      <div className="home-signature__progress-track" aria-hidden="true">
        <div ref={progressBarRef} className="home-signature__progress-fill" />
      </div>

      {/* Minimal Floating Editorial INDEX Trigger (Top-Right) */}
      <button
        type="button"
        className="home-signature__index-btn"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-expanded={menuOpen}
        aria-controls="hero-nav-drawer"
        aria-label={menuOpen ? 'Close navigation index' : 'Open navigation index'}
      >
        <span className="home-signature__index-dot" aria-hidden="true" />
        <span className="home-signature__index-label">INDEX</span>
        <span className="home-signature__index-expand" aria-hidden="true">
          <span>EXPLORE</span>
        </span>
        <span className="home-signature__index-plus" aria-hidden="true">+</span>
      </button>

      {/* 1. HERO SECTION */}
      <section className="hero-editorial" aria-label="Introduction">
        <div className="hero-editorial__canvas" aria-hidden="true">
          <ParticleScene />
        </div>

        <div className="hero-editorial__vignette" aria-hidden="true" />

        <div ref={heroStageRef} className="hero-editorial__shell">
          <div className="hero-editorial__stage">
            <div className="hero-editorial__main">
              <p className="hero-editorial__eyebrow hero-editorial__reveal">
                <span className="hero-editorial__eyebrow-dot" aria-hidden="true" />
                <span>CREATIVE MIND / JAIPUR, INDIA</span>
              </p>

              <div className="hero-editorial__signature hero-editorial__name-reveal">
                <span className="hero-editorial__sig-first">DIVYANSH</span>{' '}
                <em className="hero-editorial__sig-last">Soni</em>
                <span className="hero-editorial__sig-dot">.</span>
              </div>

              <h1 className="hero-editorial__headline hero-editorial__reveal">
                <span className="hero-editorial__headline-top">CREATING</span>{' '}
                <span className="hero-editorial__headline-bottom">
                  VISUAL <em className="hero-editorial__accent">STORIES</em>
                  <span className="hero-editorial__dot">.</span>
                </span>
              </h1>

              <p className="hero-editorial__subtitle hero-editorial__reveal">
                Photography, social media, visual storytelling and technology.
              </p>

              <div className="hero-editorial__actions hero-editorial__reveal">
                <Link to="/photography" className="hero-editorial__cta hero-editorial__cta--primary">
                  <span>EXPLORE PHOTOGRAPHY</span>
                  <span className="hero-editorial__arrow" aria-hidden="true">↗</span>
                </Link>
                <Link
                  to="/social-media"
                  className="hero-editorial__cta hero-editorial__cta--secondary"
                >
                  <span>SOCIAL MEDIA WORK</span>
                  <span className="hero-editorial__arrow" aria-hidden="true">↗</span>
                </Link>
              </div>
            </div>
          </div>

          <footer className="hero-editorial__footer hero-editorial__reveal">
            <span className="hero-editorial__location">26.9124° N, 75.7873° E</span>

            <a
              href="#after-hero"
              onClick={handleScrollDown}
              className="hero-editorial__scroll"
            >
              <span>SCROLL TO EXPLORE</span>
              <span className="hero-editorial__scroll-track" aria-hidden="true">
                <span className="hero-editorial__scroll-dot" />
              </span>
            </a>
          </footer>
        </div>
      </section>

      {/* 2. MOVING CREATIVE TICKER */}
      <div id="after-hero" className="home-ticker" aria-hidden="true">
        <div className="home-ticker__track">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
            <span key={`${item}-${idx}`} className="home-ticker__item">
              <span>{item}</span>
              <span className="home-ticker__dot" />
            </span>
          ))}
        </div>
      </div>

      {/* 3. SELECTED WORK PREVIEW */}
      <section
        className="home-showcase home-signature__scroll-reveal"
        aria-labelledby="selected-work-heading"
      >
        <div className="home-showcase__head">
          <div>
            <span className="home-section__kicker">01 // SELECTED WORK</span>
            <h2 id="selected-work-heading" className="home-section__title">
              Across lens, <em className="home-section__serif">channels</em> and code.
            </h2>
          </div>
          <p className="home-showcase__lead">
            A quick window into three core pillars of my work—each leading to its dedicated
            archive.
          </p>
        </div>

        <div className="home-showcase__grid">
          {/* Pillar 01: Photography */}
          <article className="home-card home-card--photo">
            <div className="home-card__meta">
              <span className="home-card__num">01 / PHOTOGRAPHY</span>
              <span className="home-card__tag">{PHOTO_COLLECTION.length} CURATED FRAMES</span>
            </div>

            {featuredPhoto && (
              <Link to="/photography" className="home-card__media">
                <img src={featuredPhoto.src} alt={featuredPhoto.title} loading="lazy" />
                <span className="home-card__media-caption">{featuredPhoto.series}</span>
              </Link>
            )}

            <div className="home-card__body">
              <h3 className="home-card__title">The Visual Playground</h3>
              <p className="home-card__desc">
                Commercial shoots, live concerts, portraits and travel frames anchored in timing
                and atmosphere.
              </p>
              <Link to="/photography" className="home-card__link">
                <span>OPEN ARCHIVE</span>
                <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </article>

          {/* Pillar 02: Social Media */}
          <article className="home-card home-card--social">
            <div className="home-card__meta">
              <span className="home-card__num">02 / SOCIAL MEDIA</span>
              <span className="home-card__tag">STRATEGY &amp; CONTENT</span>
            </div>

            <div className="home-card__social-list">
              {SOCIAL_CASES.map((entry, idx) => (
                <div key={entry.name} className="home-card__social-row">
                  <span className="home-card__social-idx">0{idx + 1}</span>
                  <div>
                    <strong>{entry.name}</strong>
                    <span>{entry.role}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="home-card__body">
              <h3 className="home-card__title">Digital Storytelling</h3>
              <p className="home-card__desc">
                Building clear voice, short-form reels and structured calendars that turn ideas into
                meaningful community presence.
              </p>
              <Link to="/social-media" className="home-card__link">
                <span>VIEW SOCIAL WORK</span>
                <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </article>

          {/* Pillar 03: FraudGuard */}
          <article className="home-card home-card--tech">
            <div className="home-card__meta">
              <span className="home-card__num">03 / TECHNOLOGY</span>
              <span className="home-card__tag">FEATURED PROJECT</span>
            </div>

            <div className="home-card__blueprint" aria-hidden="true">
              <div className="home-card__bp-head">
                <span className="home-card__bp-dot" />
                <span>FRAUDGUARD // ANALYTICS ENGINE</span>
              </div>
              <p className="home-card__bp-sub">
                CSV Diagnostics · Intelligent Model Routing · Explainable AI
              </p>
              <ul className="home-card__stack">
                {FRAUDGUARD_STACK.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="home-card__body">
              <h3 className="home-card__title">FraudGuard</h3>
              <p className="home-card__desc">
                An intelligent fraud detection platform designed to analyse transaction data,
                identify suspicious patterns and surface actionable insights.
              </p>
              <Link to="/tech" className="home-card__link">
                <span>EXPLORE TECH WORK</span>
                <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </article>
        </div>
      </section>

      {/* 4. SHORT PERSONAL INTRODUCTION -> ABOUT */}
      <section
        className="home-about home-signature__scroll-reveal"
        aria-labelledby="about-preview-heading"
      >
        <div className="home-about__portrait-frame">
          <img src={heroPortrait} alt="Portrait of Divyansh Soni" loading="lazy" />
          <span className="home-about__frame-tag">JAIPUR · IN</span>
        </div>

        <div className="home-about__content">
          <span className="home-section__kicker">02 // WHO IS BEHIND THE WORK</span>
          <h2 id="about-preview-heading" className="home-section__title">
            Driven by <em className="home-section__serif">curiosity</em>, framing and logic.
          </h2>
          <p className="home-about__copy">
            I&apos;m pursuing B.Tech CSE (AI &amp; Data Science) at JECRC University in Jaipur
            while serving as a Core Team Member of the university&apos;s Official Photography Club.
            Whether behind a camera, planning a brand narrative or writing Python, I enjoy building
            work that feels intentional.
          </p>

          <div className="home-about__actions">
            <Link to="/about" className="hero-editorial__cta hero-editorial__cta--primary">
              <span>READ MY STORY</span>
              <span className="hero-editorial__arrow" aria-hidden="true">↗</span>
            </Link>
            <Link to="/skills" className="hero-editorial__cta hero-editorial__cta--secondary">
              <span>CREATIVE SKILLS</span>
              <span className="hero-editorial__arrow" aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 5. CLOSING CONTACT CTA & FOOTER */}
      <section
        className="home-closing home-signature__scroll-reveal"
        aria-labelledby="closing-cta-heading"
      >
        <div className="home-closing__panel">
          <span className="home-section__kicker">03 // LET&apos;S WORK TOGETHER</span>
          <h2 id="closing-cta-heading" className="home-closing__title">
            Have a story, shoot or <em className="home-section__serif">project</em> in mind?
          </h2>
          <p className="home-closing__copy">
            Open for photography assignments, social media collaborations and software ideas.
          </p>

          <div className="home-closing__actions">
            <Link to="/contact" className="hero-editorial__cta hero-editorial__cta--primary">
              <span>START A CONVERSATION</span>
              <span className="hero-editorial__arrow" aria-hidden="true">↗</span>
            </Link>
            <a
              href="mailto:divyanshsoni090@gmail.com"
              className="hero-editorial__cta hero-editorial__cta--secondary"
            >
              <span>DIVYANSHSONI090@GMAIL.COM</span>
              <span className="hero-editorial__arrow" aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        <footer className="home-closing__footer">
          <nav className="home-closing__quicklinks" aria-label="Additional portfolio sections">
            <Link to="/videography">Videography</Link>
            <Link to="/experience">Experience</Link>
            <Link to="/skills">Creative Skills</Link>
            <Link to="/contact">Contact</Link>
          </nav>
          <span className="home-closing__loc">JAIPUR, INDIA — PORTFOLIO 2026</span>
        </footer>
      </section>

      <CreativeIndexDrawer
        isOpen={menuOpen}
        onClose={handleCloseDrawer}
        sections={sections}
        drawerId="hero-nav-drawer"
      />
    </div>
  );
}
