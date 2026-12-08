import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { NavLink, useLocation } from 'react-router-dom';
import gsap from 'gsap';
import heroPortrait from '../assets/hero-portrait.webp.jpg';
import { useWebsiteSettings } from '../hooks/useWebsiteSettings';
import { PHOTO_COLLECTION } from '../data/photographyCatalog';
import './CreativeIndexDrawer.css';

function getPreviewDescriptor(path, photoById, settings) {
  switch (path) {
    case '/':
      return {
        kind: 'home',
        code: '01 // START',
        label: '3D PARTICLE HERO',
        headline: 'CREATING VISUAL STORIES.',
        subline: 'Photography, creative direction and digital experiences.',
      };
    case '/about':
      return {
        kind: 'image',
        code: '02 // ABOUT',
        label: '26.9124° N, 75.7873° E',
        src: heroPortrait,
        alt: 'Portrait of Divyansh Soni',
        headline: 'DIVYANSH SONI',
        subline: 'Photography, social media, tech & curiosity.',
      };
    case '/photography': {
      const photo = photoById.get('travel-_MG_6451') || PHOTO_COLLECTION[0];
      return photo
        ? {
            kind: 'image',
            code: '03 // ARCHIVE',
            label: `${PHOTO_COLLECTION.length} CURATED FRAMES`,
            src: photo.src,
            alt: photo.title,
            headline: photo.title,
            subline: 'THE VISUAL PLAYGROUND',
          }
        : {
            kind: 'typo',
            code: '03 // ARCHIVE',
            label: 'VISUAL PLAYGROUND',
            headline: 'I FRAME FEELINGS.',
            subline: 'Curated photography archive.',
          };
    }
    case '/social-media':
      return {
        kind: 'typo',
        code: '04 // CHANNELS',
        label: 'STRATEGY · CONTENT · COMMUNITY',
        headline: 'MEANINGFUL PRESENCE.',
        subline: 'The Eventum · Yelora Travels · Temple Trust',
      };
    case '/videography': {
      const stageStill =
        photoById.get('concert-IMG_5745') ||
        photoById.get('concert-IMG_5535') ||
        PHOTO_COLLECTION[0];
      return stageStill
        ? {
            kind: 'image',
            code: '05 // MOTION',
            label: 'STAGE & EVENT VISUALS',
            src: stageStill.src,
            alt: stageStill.title,
            headline: 'STORIES IN MOTION.',
            subline: 'Concerts, highlights & reels.',
          }
        : {
            kind: 'typo',
            code: '05 // MOTION',
            label: 'VIDEOGRAPHY',
            headline: 'STORIES IN MOTION.',
            subline: 'Moments that stay.',
          };
    }
    case '/tech':
      return {
        kind: 'tech',
        code: '06 // CODE_SYSTEMS',
        label: 'PYTHON · REACT · ML ANALYTICS',
        headline: 'FRAUDGUARD // DETECTA',
        subline: 'Intelligent fraud screening, data analysis & engineering.',
      };
    case '/skills':
      return {
        kind: 'typo',
        code: '07 // TOOLKIT',
        label: 'CREATIVE + TECHNICAL',
        headline: 'ONE PERSPECTIVE.',
        subline: 'Lightroom · Photoshop · Premiere · Python · React',
      };
    case '/experience':
      return {
        kind: 'typo',
        code: '08 // TIMELINE',
        label: '2–3 YEARS · FIELDWORK',
        headline: 'THE WORK BEHIND.',
        subline: 'Concerts, commercial shoots, JECRC Photo Club & brands.',
      };
    case '/contact':
      return {
        kind: 'typo',
        code: '09 // CONNECT',
        label: settings?.locationLabel || 'JAIPUR, INDIA',
        headline: "LET'S CONNECT.",
        subline: settings?.contactEmail || 'divyanshsoni090@gmail.com',
      };
    default:
      return {
        kind: 'typo',
        code: 'INDEX',
        label: 'PORTFOLIO 2026',
        headline: 'DIVYANSH SONI.',
        subline: 'Explore section.',
      };
  }
}

const ITEM_VARIANTS = [
  'span-lead',     // 01 Home
  'span-mid',      // 02 About
  'span-feature',  // 03 Photography
  'span-mid',      // 04 Social Media
  'span-mid',      // 05 Videography
  'span-compact',  // 06 Tech
  'span-wide',     // 07 Creative Skills
  'span-mid',      // 08 Experience
  'span-end',      // 09 Contact
];

export default function CreativeIndexDrawer({
  isOpen,
  onClose,
  sections = [],
  drawerId = 'creative-index-drawer',
}) {
  const { pathname } = useLocation();
  const settings = useWebsiteSettings();
  const drawerRef = useRef(null);
  const closeBtnRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const [hoveredPath, setHoveredPath] = useState(null);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const photoById = useMemo(() => {
    const map = new Map();
    for (const item of PHOTO_COLLECTION) {
      map.set(item.id, item);
    }
    return map;
  }, []);

  const activePreviewPath = hoveredPath || pathname || '/';
  const preview = useMemo(
    () => getPreviewDescriptor(activePreviewPath, photoById, settings),
    [activePreviewPath, photoById, settings]
  );

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCloseRef.current?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    closeBtnRef.current?.focus();

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      setHoveredPath(null);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const drawerEl = drawerRef.current;
    if (!drawerEl) return undefined;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.ci-drawer__item', {
        y: 16,
        opacity: 0,
        duration: 0.5,
        stagger: 0.035,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, drawerRef);

    return () => ctx.revert();
  }, [isOpen]);

  if (!isOpen) return null;

  const drawerContent = (
    <div
      ref={drawerRef}
      id={drawerId}
      className="ci-drawer"
      role="dialog"
      aria-modal="true"
      aria-label="Creative Index site navigation"
    >
      <header className="ci-drawer__topbar">
        <div className="ci-drawer__brand">
          <span className="ci-drawer__lime-dot" aria-hidden="true" />
          <span className="ci-drawer__brand-label">INDEX // CREATIVE PORTFOLIO</span>
        </div>

        <button
          ref={closeBtnRef}
          type="button"
          className="ci-drawer__close"
          onClick={onClose}
          aria-label="Close navigation menu"
        >
          <span aria-hidden="true">✕</span>
        </button>
      </header>

      <div className="ci-drawer__workspace">
        <nav
          className="ci-drawer__index-grid"
          aria-label="Primary portfolio pages"
          onMouseLeave={() => setHoveredPath(null)}
        >
          {sections.map((section, idx) => {
            const variant = ITEM_VARIANTS[idx] || 'span-mid';
            const num = String(idx + 1).padStart(2, '0');
            return (
              <NavLink
                key={section.path}
                to={section.path}
                end={section.path === '/'}
                onClick={onClose}
                onMouseEnter={() => setHoveredPath(section.path)}
                onFocus={() => setHoveredPath(section.path)}
                className={({ isActive }) =>
                  `ci-drawer__item ci-drawer__item--${variant} ${isActive ? 'is-active' : ''}`
                }
              >
                <span className="ci-drawer__bg-num" aria-hidden="true">
                  {num}
                </span>

                <span className="ci-drawer__item-inner">
                  <span className="ci-drawer__item-meta">
                    <span className="ci-drawer__item-num">{num}</span>
                    <span className="ci-drawer__indicator" aria-hidden="true" />
                  </span>

                  <span className="ci-drawer__item-label">{section.name}</span>
                </span>

                <span className="ci-drawer__arrow" aria-hidden="true">
                  ↗
                </span>
              </NavLink>
            );
          })}
        </nav>

        <aside className="ci-drawer__preview" aria-label="Destination preview">
          <div className="ci-drawer__preview-head">
            <span className="ci-drawer__preview-code">{preview.code}</span>
            <span className="ci-drawer__preview-tag">{preview.label}</span>
          </div>

          <div key={activePreviewPath} className="ci-drawer__preview-stage">
            {preview.kind === 'image' && (
              <div className="ci-drawer__preview-photo">
                <img src={preview.src} alt={preview.alt} />
              </div>
            )}

            {preview.kind === 'home' && (
              <div className="ci-drawer__preview-graphic" aria-hidden="true">
                <svg viewBox="0 0 220 220" className="ci-drawer__torus-svg">
                  <circle cx="110" cy="110" r="68" />
                  <ellipse cx="110" cy="110" rx="86" ry="38" transform="rotate(-24 110 110)" />
                  <ellipse cx="110" cy="110" rx="86" ry="38" transform="rotate(34 110 110)" />
                  <circle className="ci-drawer__torus-accent" cx="152" cy="70" r="4" />
                </svg>
              </div>
            )}

            {preview.kind === 'tech' && (
              <div className="ci-drawer__preview-blueprint" aria-hidden="true">
                <div className="ci-drawer__bp-grid" />
                <div className="ci-drawer__bp-lines">
                  <span>01 // FRAUDGUARD_ML</span>
                  <span>02 // CSV_DIAGNOSTICS</span>
                  <span>03 // SHAP_EXPLAINABILITY</span>
                  <span>04 // DETECTA_SIH_2025</span>
                </div>
              </div>
            )}

            {preview.kind === 'typo' && (
              <div className="ci-drawer__preview-typo" aria-hidden="true">
                <span className="ci-drawer__typo-mark">{preview.code.split(' ')[0]}</span>
              </div>
            )}

            <div className="ci-drawer__preview-caption">
              <strong className="ci-drawer__preview-title">{preview.headline}</strong>
              <p className="ci-drawer__preview-sub">{preview.subline}</p>
            </div>
          </div>
        </aside>
      </div>

      <footer className="ci-drawer__footer">
        <span>PHOTOGRAPHY / DIGITAL / TECHNOLOGY — JAIPUR, INDIA</span>
        <span className="ci-drawer__footer-hint">ESC TO CLOSE · HOVER ITEMS TO PREVIEW</span>
      </footer>
    </div>
  );

  if (typeof document === 'undefined') {
    return drawerContent;
  }

  return createPortal(drawerContent, document.body);
}
