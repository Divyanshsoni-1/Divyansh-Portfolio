import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { fetchPublicPhotos, fetchPublicSocialProjects, fetchPublicTechProjects } from '../api/publicApi';
import { usePublicResource } from '../hooks/usePublicResource';
import { useWebsiteSettings } from '../hooks/useWebsiteSettings';
import { FEATURED_PHOTO_ID, mapDbPhotoToCatalogItem, PHOTO_COLLECTION } from '../data/photographyCatalog';
import heroPortrait from '../assets/hero-portrait.webp.jpg';
import ParticleScene from './ParticleScene';
import CreativeIndexDrawer from './CreativeIndexDrawer';
import './HomeHero.css';

const transformHeroPhotos = (res) =>
  Array.isArray(res?.photos) ? res.photos.map(mapDbPhotoToCatalogItem) : null;
const transformHeroSocial = (res) =>
  Array.isArray(res?.projects)
    ? res.projects.slice(0, 3).map((p) => ({ name: p.title, role: p.role }))
    : null;
const transformHeroTech = (res) => {
  if (!Array.isArray(res?.projects) || res.projects.length === 0) return null;
  const featured = res.projects.find((p) => p.featured) || res.projects[0];
  return Array.isArray(featured?.technologies) && featured.technologies.length > 0
    ? featured.technologies.slice(0, 6)
    : null;
};

gsap.registerPlugin(ScrollTrigger);

const BASE_URL = import.meta.env.BASE_URL || '/';

const TICKER_ITEMS = [
  'PHOTOGRAPHY',
  'SOCIAL MEDIA MANAGEMENT',
  'VIDEOGRAPHY',
  'TECHNOLOGY & DEVELOPMENT',
  'VISUAL STORYTELLING',
  'FRAUDGUARD ML',
];

const IDENTITY_ROLES = ['PHOTOGRAPHER', 'DIGITAL CREATOR', 'DEVELOPER'];

const SOCIAL_CASES = [
  { name: 'The Eventum', role: 'Social Media Manager' },
  { name: 'Yelora Travels', role: 'Community & Travel Content' },
  { name: 'Temple Trust', role: 'Content Strategy & Growth' },
];

const TECH_STACK = ['Python', 'React', 'Streamlit', 'Scikit-learn', 'SHAP', 'SQLite'];

export default function HomeHero({ sections = [] }) {
  const pageRef = useRef(null);
  const heroStageRef = useRef(null);
  const progressBarRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const settings = useWebsiteSettings();
  const publicPhotos = usePublicResource(fetchPublicPhotos, PHOTO_COLLECTION, transformHeroPhotos);
  const socialCases = usePublicResource(fetchPublicSocialProjects, SOCIAL_CASES, transformHeroSocial);
  const techStack = usePublicResource(fetchPublicTechProjects, TECH_STACK, transformHeroTech);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  const featuredPhoto = useMemo(
    () =>
      publicPhotos.find((photo) => photo.featured) ||
      publicPhotos.find((photo) => photo.id === FEATURED_PHOTO_ID) ||
      publicPhotos[0],
    [publicPhotos]
  );

  const concertStill = useMemo(
    () =>
      publicPhotos.find((photo) => photo.id === 'concert-IMG_5745') ||
      publicPhotos.find((photo) => photo.id === 'concert-IMG_5535') ||
      publicPhotos[0],
    [publicPhotos]
  );

  const activeRoles =
    Array.isArray(settings.heroRoles) && settings.heroRoles.length > 0
      ? settings.heroRoles
      : IDENTITY_ROLES;

  const handleCloseDrawer = useCallback(() => {
    setMenuOpen(false);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event) => setReducedMotion(event.matches);
    motionQuery.addEventListener('change', handleChange);
    return () => motionQuery.removeEventListener('change', handleChange);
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
    if (!pageEl || reducedMotion) return undefined;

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
  }, [reducedMotion]);

  const handleScrollDown = (event) => {
    event.preventDefault();
    const target = document.getElementById('after-hero');
    if (target) {
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  return (
    <div ref={pageRef} className="home-signature">
      {/* Top Scroll Progress Indicator */}
      <div className="home-signature__progress-track" aria-hidden="true">
        <div ref={progressBarRef} className="home-signature__progress-fill" />
      </div>

      {/* Viewfinder HUD Circular MENU Trigger (Top-Right) */}
      <button
        type="button"
        className="home-vf__menu-btn"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-expanded={menuOpen}
        aria-controls="hero-nav-drawer"
        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
      >
        <span className="home-vf__bracket home-vf__bracket--tl" aria-hidden="true" />
        <span className="home-vf__bracket home-vf__bracket--tr" aria-hidden="true" />
        <span className="home-vf__bracket home-vf__bracket--bl" aria-hidden="true" />
        <span className="home-vf__bracket home-vf__bracket--br" aria-hidden="true" />

        <span className="home-vf__circle">
          <span className="home-vf__tick home-vf__tick--n" aria-hidden="true" />
          <span className="home-vf__tick home-vf__tick--s" aria-hidden="true" />
          <span className="home-vf__tick home-vf__tick--w" aria-hidden="true" />
          <span className="home-vf__tick home-vf__tick--e" aria-hidden="true" />

          <span className="home-vf__btn-content">
            <span className="home-vf__reticle-dot" aria-hidden="true" />
            <span className="home-vf__menu-text">MENU</span>
          </span>
        </span>
      </button>

      {/* 1. ARTISTIC HERO SECTION */}
      <section className="hero-editorial" aria-label="Introduction">
        <div className="hero-editorial__canvas" aria-hidden="true">
          <ParticleScene />
        </div>

        <div className="hero-editorial__vignette" aria-hidden="true" />

        {/* Subtle outer viewfinder frame corners */}
        <div className="hero-editorial__vf-frame" aria-hidden="true">
          <span className="hero-editorial__vf-corner hero-editorial__vf-corner--bl" />
          <span className="hero-editorial__vf-corner hero-editorial__vf-corner--br" />
        </div>

        <div ref={heroStageRef} className="hero-editorial__shell">
          <div className="hero-editorial__stage">
            <div className="hero-editorial__main">
              <div className="hero-editorial__signature hero-editorial__name-reveal">
                <span className="hero-editorial__sig-first">DIVYANSH</span>{' '}
                <em className="hero-editorial__sig-last">Soni</em>
                <span className="hero-editorial__sig-dot">.</span>
              </div>

              <p className="hero-editorial__location-sub hero-editorial__reveal">
                {settings.locationLabel}
              </p>

              <ul
                className="hero-editorial__roles hero-editorial__reveal"
                aria-label="Creative disciplines"
              >
                {activeRoles.map((role, idx) => (
                  <li key={role} className="hero-editorial__role-item">
                    {idx > 0 && (
                      <span className="hero-editorial__role-sep" aria-hidden="true">
                        /
                      </span>
                    )}
                    <span>{role}</span>
                  </li>
                ))}
              </ul>

              <h1 className="hero-editorial__headline hero-editorial__reveal">
                <span className="hero-editorial__headline-top">CREATING</span>{' '}
                <span className="hero-editorial__headline-bottom">
                  VISUAL <em className="hero-editorial__accent">STORIES</em>
                  <span className="hero-editorial__dot">.</span>
                </span>
              </h1>

              <p className="hero-editorial__subtitle hero-editorial__reveal">
                {settings.heroSubtitle}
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
            <span className="hero-editorial__location">26.9124° N · 75.7873° E</span>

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

      {/* 3. FOUR CREATIVE DISCIPLINES — SELECTED WORK */}
      <section
        className="home-showcase home-signature__scroll-reveal"
        aria-labelledby="selected-work-heading"
      >
        <div className="home-showcase__head">
          <div>
            <span className="home-section__kicker">01 // SELECTED DISCIPLINES</span>
            <h2 id="selected-work-heading" className="home-section__title">
              Four practices, <em className="home-section__serif">one creative</em> lens.
            </h2>
          </div>
          <p className="home-showcase__lead">
            Photography, social media management, videography and software engineering—each with its
            own dedicated archive and craft.
          </p>
        </div>

        <div className="home-showcase__grid">
          {/* 01 — PHOTOGRAPHY */}
          <article className="home-card home-card--photo">
            <div className="home-card__meta">
              <span className="home-card__num">01 — PHOTOGRAPHY</span>
              <span className="home-card__tag">{publicPhotos.length} CURATED FRAMES</span>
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
                Commercial shoots, live concerts, portraits and travel archives anchored in real
                light, atmosphere and timing.
              </p>
              <Link to="/photography" className="home-card__link">
                <span>OPEN PHOTOGRAPHY ARCHIVE</span>
                <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </article>

          {/* 02 — SOCIAL MEDIA MANAGEMENT */}
          <article className="home-card home-card--social">
            <div className="home-card__meta">
              <span className="home-card__num">02 — SOCIAL MEDIA MANAGEMENT</span>
              <span className="home-card__tag">STRATEGY &amp; GROWTH</span>
            </div>

            <div className="home-card__social-list">
              {socialCases.map((entry, idx) => (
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
              <h3 className="home-card__title">Digital Presence &amp; Strategy</h3>
              <p className="home-card__desc">
                Content calendars, short-form storytelling and community engagement shaped around
                what each brand genuinely stands for.
              </p>
              <Link to="/social-media" className="home-card__link">
                <span>EXPLORE SOCIAL MEDIA</span>
                <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </article>

          {/* 03 — VIDEOGRAPHY */}
          <article className="home-card home-card--video">
            <div className="home-card__meta">
              <span className="home-card__num">03 — VIDEOGRAPHY</span>
              <span className="home-card__tag">MOTION &amp; REELS</span>
            </div>

            <Link to="/videography" className="home-card__media home-card__media--video">
              {reducedMotion ? (
                concertStill && (
                  <img src={concertStill.src} alt="Live concert stage performance" loading="lazy" />
                )
              ) : (
                <video
                  src={`${BASE_URL}portfolio-assets/videos/concertAp.mp4`}
                  poster={concertStill?.src}
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-label="Preview of live concert stage reel"
                />
              )}
              <span className="home-card__media-caption">STAGE &amp; EVENT REEL // 16:9</span>
              <span className="home-card__play-badge" aria-hidden="true">
                PLAY REEL
              </span>
            </Link>

            <div className="home-card__body">
              <h3 className="home-card__title">Stories in Motion</h3>
              <p className="home-card__desc">
                Concert coverage, event highlights, vertical reels and behind-the-scenes sequences
                edited with live energy and rhythm.
              </p>
              <Link to="/videography" className="home-card__link">
                <span>EXPLORE VIDEOGRAPHY</span>
                <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </article>

          {/* 04 — TECHNOLOGY & DEVELOPMENT */}
          <article className="home-card home-card--tech">
            <div className="home-card__meta">
              <span className="home-card__num">04 — TECHNOLOGY &amp; DEVELOPMENT</span>
              <span className="home-card__tag">SOFTWARE &amp; AI</span>
            </div>

            <div className="home-card__blueprint" aria-hidden="true">
              <div className="home-card__bp-head">
                <span className="home-card__bp-dot" />
                <span>FRAUDGUARD // DETECTA SIH 2025</span>
              </div>
              <p className="home-card__bp-sub">
                Fraud Risk Analytics · CSV Diagnostics · Credential Verification
              </p>
              <ul className="home-card__stack">
                {techStack.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="home-card__body">
              <h3 className="home-card__title">FraudGuard &amp; Systems</h3>
              <p className="home-card__desc">
                Machine learning tools and web software engineered around real workflows—from
                FraudGuard transaction screening to Detecta.
              </p>
              <Link to="/tech" className="home-card__link">
                <span>EXPLORE TECH &amp; CODE</span>
                <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </article>
        </div>
      </section>

      {/* 4. SHORT PERSONAL INTRO -> ABOUT */}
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
            Open for photography, videography, social media collaborations and software builds.
          </p>

          <div className="home-closing__actions">
            <Link to="/contact" className="hero-editorial__cta hero-editorial__cta--primary">
              <span>START A CONVERSATION</span>
              <span className="hero-editorial__arrow" aria-hidden="true">↗</span>
            </Link>
            <a
              href={`mailto:${settings.contactEmail}`}
              className="hero-editorial__cta hero-editorial__cta--secondary"
            >
              <span>{settings.contactEmail.toUpperCase()}</span>
              <span className="hero-editorial__arrow" aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        <footer className="home-closing__footer">
          <nav className="home-closing__quicklinks" aria-label="Additional portfolio sections">
            <Link to="/photography">Photography</Link>
            <Link to="/social-media">Social Media</Link>
            <Link to="/videography">Videography</Link>
            <Link to="/tech">Tech</Link>
            <Link to="/experience">Experience</Link>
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
