import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Film, Pause, Play, Video, X } from 'lucide-react';
import { fetchPublicPhotos, fetchPublicVideos } from '../api/publicApi';
import { usePublicResource } from '../hooks/usePublicResource';
import { useWebsiteSettings } from '../hooks/useWebsiteSettings';
import { mapDbPhotoToCatalogItem, PHOTO_COLLECTION } from '../data/photographyCatalog';
import CreativeIndexDrawer from '../components/CreativeIndexDrawer';
import './VideographyPage.css';

const transformPublicVideos = (res) => (Array.isArray(res?.videos) ? res.videos : null);
const transformVideoStills = (res) =>
  Array.isArray(res?.photos) ? res.photos.map(mapDbPhotoToCatalogItem) : null;

gsap.registerPlugin(ScrollTrigger);

function InstagramMark({ size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

const CREATIVE_CATEGORIES = [
  {
    index: '01',
    formatTag: 'STAGE & CROWD',
    title: 'Concert & Live Event Coverage',
    description:
      'Atmospheric performance cuts, crowd energy and fast stage-light transitions captured with live rhythm.',
  },
  {
    index: '02',
    formatTag: 'RECAP FILM',
    title: 'Event Highlights',
    description:
      'Concise visual recaps distilling an entire festival, gathering or campus milestone into a tight narrative.',
  },
  {
    index: '03',
    formatTag: '9:16 VERTICAL',
    title: 'Social Media Reels',
    description:
      'Vertical edits shaped around visual hooks, pacing and sound-driven cuts tailored for social platforms.',
  },
  {
    index: '04',
    formatTag: 'UNSCRIPTED',
    title: 'Behind-the-Scenes Content',
    description:
      'Candid production moments, rehearsals and preparation sequences showing the human effort behind the work.',
  },
  {
    index: '05',
    formatTag: 'IDENTITY',
    title: 'Brand & Promotional Videos',
    description:
      'Purpose-led motion pieces focused on clarity, mood and authentic visual communication.',
  },
  {
    index: '06',
    formatTag: 'NARRATIVE',
    title: 'Short-form Visual Stories',
    description:
      'Observational sequences combining natural light, framing and quiet detail into compact stories.',
  },
];

// Media-ready video slots: no video files exist inside public/ or src/assets/ yet.
// Populate `videoSrc` (for example `/portfolio-assets/videos/your-clip.mp4`) and `posterSrc` when clips are added.
const VIDEO_SHOWCASE_SLOTS = [
  {
    id: 'slot-featured-event',
    slotLabel: 'MEDIA SLOT 01 — FEATURED',
    category: 'Concert & Live Event Coverage',
    title: 'Featured Concert & Live Stage Reel',
    description:
      'Placeholder slot reserved for full-width 16:9 live performance coverage or lead showreel.',
    aspectRatio: '16 / 9',
    ratioLabel: '16:9 WIDESCREEN',
    featured: true,
    videoSrc: '/portfolio-assets/videos/concertAp.mp4',
    posterSrc: null,
  },
  {
    id: 'slot-vertical-reel',
    slotLabel: 'MEDIA SLOT 02 — VERTICAL REEL',
    category: 'Social Media Reels',
    title: 'Vertical Short-Form Edit',
    description:
      'Placeholder slot designed for native 9:16 vertical cuts without stretching or cropping.',
    aspectRatio: '9 / 16',
    ratioLabel: '9:16 VERTICAL',
    featured: false,
    videoSrc: null,
    posterSrc: null,
  },
  {
    id: 'slot-event-highlights',
    slotLabel: 'MEDIA SLOT 03 — HIGHLIGHTS',
    category: 'Event Highlights',
    title: 'Event Recap & Atmosphere Cut',
    description:
      'Placeholder slot reserved for event highlight edits and audience atmosphere sequences.',
    aspectRatio: '16 / 9',
    ratioLabel: '16:9 LANDSCAPE',
    featured: false,
    videoSrc: null,
    posterSrc: null,
  },
  {
    id: 'slot-bts-story',
    slotLabel: 'MEDIA SLOT 04 — BTS STORY',
    category: 'Behind-the-Scenes Content',
    title: 'Behind-the-Scenes & Visual Story',
    description:
      'Placeholder slot for candid rehearsal frames, crew setup or short-form narrative cuts.',
    aspectRatio: '16 / 9',
    ratioLabel: '16:9 LANDSCAPE',
    featured: false,
    videoSrc: null,
    posterSrc: null,
  },
];

const CREATIVE_PROCESS = [
  {
    step: '01',
    title: 'Understanding the Moment',
    detail: 'Observing the setting, atmosphere and people before rolling the first frame.',
  },
  {
    step: '02',
    title: 'Planning the Coverage',
    detail: 'Mapping key angles, pacing notes and visual priorities around the story.',
  },
  {
    step: '03',
    title: 'Capturing Visuals',
    detail: 'Working flexibly with available light, stage movement and candid reactions.',
  },
  {
    step: '04',
    title: 'Editing & Refinement',
    detail: 'Structuring sequence flow, rhythm and tonal consistency in post-production.',
  },
  {
    step: '05',
    title: 'Final Delivery',
    detail: 'Exporting clean master ratios formatted cleanly for web and social screens.',
  },
];

function VideoLightboxModal({ item, onClose }) {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!item) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [item, onClose]);

  const handleTogglePlay = async () => {
    const videoEl = videoRef.current;
    if (!item?.videoSrc || !videoEl) {
      setIsPlaying((prev) => !prev);
      return;
    }

    if (videoEl.paused) {
      try {
        await videoEl.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      videoEl.pause();
      setIsPlaying(false);
    }
  };

  if (!item) return null;

  return (
    <div
      className="video-modal"
      role="dialog"
      aria-modal="true"
      aria-label={`Video preview: ${item.title}`}
      onClick={onClose}
    >
      <header className="video-modal__topbar" onClick={(event) => event.stopPropagation()}>
        <div className="video-modal__meta">
          <span className="video-modal__tag">{item.slotLabel}</span>
          <span className="video-modal__sep" aria-hidden="true">/</span>
          <span className="video-modal__ratio">{item.ratioLabel}</span>
        </div>

        <button
          type="button"
          className="video-modal__close"
          onClick={onClose}
          aria-label="Close video modal"
        >
          <span>CLOSE</span>
          <X size={15} aria-hidden="true" />
        </button>
      </header>

      <div className="video-modal__stage" onClick={(event) => event.stopPropagation()}>
        <div
          className={`video-modal__frame ${
            item.aspectRatio === '9 / 16' ? 'video-modal__frame--vertical' : ''
          }`}
          style={{ aspectRatio: item.aspectRatio }}
        >
          {item.videoSrc ? (
            <video
              ref={videoRef}
              src={item.videoSrc}
              poster={item.posterSrc || undefined}
              playsInline
              controls
              preload="metadata"
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setIsPlaying(false)}
              className="video-modal__video"
            />
          ) : (
            <div className={`video-modal__placeholder ${isPlaying ? 'is-playing' : ''}`}>
              <Video size={28} strokeWidth={1.5} className="video-modal__placeholder-icon" aria-hidden="true" />
              <p className="video-modal__placeholder-state">
                {isPlaying ? 'PREVIEW TIMECODE RUNNING' : 'MEDIA-READY PLACEHOLDER SLOT'}
              </p>
              <p className="video-modal__placeholder-copy">
                No video file is bundled in this slot yet. Place your exported clip in{' '}
                <code>public/portfolio-assets/videos/</code> and set <code>videoSrc</code> in{' '}
                <code>VideographyPage.jsx</code>.
              </p>
            </div>
          )}
        </div>

        <div className="video-modal__controls-bar">
          <div className="video-modal__info">
            <h3 className="video-modal__title">{item.title}</h3>
            <p className="video-modal__desc">{item.category}</p>
          </div>

          <div className="video-modal__actions">
            <button
              type="button"
              className="video-modal__control-btn"
              onClick={handleTogglePlay}
              aria-label={isPlaying ? 'Pause video' : 'Play video'}
            >
              {isPlaying ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
              <span>{isPlaying ? 'PAUSE' : 'PLAY'}</span>
            </button>

            <button
              type="button"
              className="video-modal__control-btn video-modal__control-btn--ghost"
              onClick={onClose}
            >
              <X size={15} aria-hidden="true" />
              <span>CLOSE</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function VideographyPage({ sections = [] }) {
  const pageRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeVideo, setActiveVideo] = useState(null);
  const settings = useWebsiteSettings();
  const showcaseSlots = usePublicResource(
    fetchPublicVideos,
    VIDEO_SHOWCASE_SLOTS,
    transformPublicVideos
  );
  const publicPhotos = usePublicResource(fetchPublicPhotos, PHOTO_COLLECTION, transformVideoStills);

  const heroStagePhoto = useMemo(
    () =>
      publicPhotos.find((photo) => photo.id === 'concert-IMG_5745') ||
      publicPhotos.find((photo) => photo.id === 'concert-IMG_5535') ||
      publicPhotos[0],
    [publicPhotos]
  );

  const bridgePhotos = useMemo(() => {
    const picked = ['concert-IMG_5728', 'travel-_MG_6451']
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
      gsap.from('.video-page__hero-reveal', {
        y: 18,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      const scrollSections = gsap.utils.toArray('.video-page__scroll-reveal');
      scrollSections.forEach((section) => {
        gsap.from(section, {
          y: 22,
          opacity: 0,
          duration: 0.8,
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

  const handleCloseModal = useCallback(() => {
    setActiveVideo(null);
  }, []);

  return (
    <div ref={pageRef} className="video-page">
      <header className="video-page__topbar video-page__hero-reveal">
        <div className="video-page__topbar-left">
          <Link to="/" className="video-page__wordmark">
            DIVYANSH SONI
          </Link>
          <Link to="/" className="video-page__home-link">
            <span aria-hidden="true">←</span>
            <span>HOME</span>
          </Link>
        </div>

        <div className="video-page__topbar-right">
          <span className="video-page__year">PORTFOLIO / 2026</span>
          <button
            type="button"
            className="video-page__menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="video-nav-drawer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            <span className="video-page__menu-icon" aria-hidden="true">
              <span />
              <span />
            </span>
          </button>
        </div>
      </header>

      <main className="video-page__container">
        {/* SECTION 01 — Cinematic Hero */}
        <section className="video-page__hero" aria-labelledby="video-heading">
          <div className="video-page__hero-header">
            <p className="video-page__eyebrow video-page__hero-reveal">
              VIDEOGRAPHY &amp; VIDEO CONTENT
            </p>

            <h1 id="video-heading" className="video-page__heading video-page__hero-reveal">
              Stories in <em className="video-page__serif-accent">motion</em>.
              <span className="video-page__heading-break">
                Moments that <em className="video-page__serif-accent">stay</em>
                <span className="video-page__dot">.</span>
              </span>
            </h1>

            <div className="video-page__hero-bottom video-page__hero-reveal">
              <p className="video-page__subtitle">
                Capturing events, experiences and visual stories through engaging video content.
              </p>

              <div className="video-page__hero-actions">
                <a
                  href="#selected-visual-stories"
                  className="video-page__btn video-page__btn--primary"
                >
                  <span>EXPLORE MY WORK</span>
                  <span aria-hidden="true">↓</span>
                </a>
                <Link
                  to="/contact"
                  className="video-page__btn video-page__btn--secondary"
                >
                  <span>GET IN TOUCH</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>

          <figure className="video-page__cinema-frame video-page__hero-reveal">
            {heroStagePhoto && (
              <img
                src={heroStagePhoto.src}
                alt={`Atmospheric live concert stage capture — ${heroStagePhoto.title}`}
                className="video-page__cinema-img"
                loading="eager"
                decoding="async"
              />
            )}
            <div className="video-page__cinema-vignette" aria-hidden="true" />
            <figcaption className="video-page__cinema-caption">
              <span>
                <Film size={13} aria-hidden="true" />
                <span>LIVE EVENT ATMOSPHERE — ARCHIVE VISUAL</span>
              </span>
              <span>JAIPUR, INDIA</span>
            </figcaption>
          </figure>
        </section>

        {/* SECTION 02 — What I Create */}
        <section
          className="video-page__section video-page__scroll-reveal"
          aria-labelledby="create-heading"
        >
          <div className="video-page__create-header">
            <div className="video-page__section-header">
              <span className="video-page__section-index">01 / WHAT I CREATE</span>
              <h2 id="create-heading" className="video-page__section-title">
                More than just <em className="video-page__serif-accent">moving</em> frames.
              </h2>
            </div>

            <p className="video-page__create-subtitle">
              Different formats. Different perspectives. One visual language.
            </p>
          </div>

          <div className="video-page__categories-grid">
            {CREATIVE_CATEGORIES.map((item) => (
              <article key={item.index} className="video-page__category">
                <div className="video-page__category-top">
                  <span className="video-page__category-num">{item.index}</span>
                  <span className="video-page__category-tag">{item.formatTag}</span>
                </div>
                <h3 className="video-page__category-title">{item.title}</h3>
                <p className="video-page__category-desc">{item.description}</p>
              </article>
            ))}
          </div>
        </section>

        {/* SECTION 03 — Selected Video Work */}
        <section
          id="selected-visual-stories"
          className="video-page__section video-page__section--work video-page__scroll-reveal"
          aria-labelledby="selected-stories-heading"
        >
          <div className="video-page__section-top-split">
            <div className="video-page__section-header">
              <span className="video-page__section-index">02 / SELECTED VIDEO WORK</span>
              <h2 id="selected-stories-heading" className="video-page__section-title">
                Selected Visual <em className="video-page__serif-accent">Stories</em>.
              </h2>
            </div>

            <p className="video-page__media-notice">
              Media-ready reel layout — no video clips are currently stored in the project folder,
              so each frame below is clearly labeled as a placeholder slot ready for exported footage.
            </p>
          </div>

          <div className="video-page__showcase-grid">
            {showcaseSlots.map((slot) => (
              <button
                key={slot.id}
                type="button"
                className={`video-page__slot ${
                  slot.featured ? 'video-page__slot--featured' : ''
                } ${slot.aspectRatio === '9 / 16' ? 'video-page__slot--vertical' : ''}`}
                onClick={() => setActiveVideo(slot)}
                aria-label={`Open video player modal for ${slot.title}`}
              >
                <div
                  className="video-page__slot-frame"
                  style={{ aspectRatio: slot.aspectRatio }}
                >
                  {slot.posterSrc ? (
                    <img
                      src={slot.posterSrc}
                      alt={slot.title}
                      className="video-page__slot-poster"
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <div className="video-page__slot-placeholder">
                      <div className="video-page__slot-placeholder-top">
                        <span>{slot.slotLabel}</span>
                        <span>{slot.ratioLabel}</span>
                      </div>
                      <span className="video-page__slot-badge">
                        {slot.videoSrc ? 'VIDEO READY — PLAY' : 'PLACEHOLDER SLOT'}
                      </span>
                    </div>
                  )}

                  <span className="video-page__play-btn" aria-hidden="true">
                    <Play size={18} fill="currentColor" />
                  </span>
                </div>

                <div className="video-page__slot-body">
                  <span className="video-page__slot-category">{slot.category}</span>
                  <h3 className="video-page__slot-title">{slot.title}</h3>
                  <p className="video-page__slot-desc">{slot.description}</p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* SECTION 04 — Photography Meets Motion */}
        <section
          className="video-page__section video-page__scroll-reveal"
          aria-labelledby="bridge-heading"
        >
          <div className="video-page__bridge-grid">
            <div className="video-page__bridge-copy">
              <span className="video-page__section-index">03 / PHOTOGRAPHY MEETS MOTION</span>
              <h2 id="bridge-heading" className="video-page__section-title">
                One eye. Different ways of telling{' '}
                <em className="video-page__serif-accent">stories</em>.
              </h2>
              <p className="video-page__bridge-text">
                From a single frame to a moving sequence, my approach is rooted in observing moments,
                understanding composition and capturing visual stories.
              </p>

              <Link to="/photography" className="video-page__btn video-page__btn--secondary">
                <span>EXPLORE PHOTOGRAPHY</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </div>

            {bridgePhotos.length > 0 && (
              <div className="video-page__bridge-diptych" aria-label="Photography archive stills">
                {bridgePhotos.map((photo, index) => (
                  <Link
                    key={photo.id}
                    to="/photography"
                    className={`video-page__bridge-still ${
                      index === 1 ? 'video-page__bridge-still--offset' : ''
                    }`}
                    aria-label={`View ${photo.title} in Photography archive`}
                  >
                    <img
                      src={photo.src}
                      alt={photo.title}
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="video-page__bridge-caption">
                      <span>{photo.subcategoryLabel}</span>
                      <strong>{photo.title}</strong>
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* SECTION 05 — My Creative Process */}
        <section
          className="video-page__section video-page__scroll-reveal"
          aria-labelledby="process-heading"
        >
          <div className="video-page__section-header">
            <span className="video-page__section-index">04 / MY CREATIVE PROCESS</span>
            <h2 id="process-heading" className="video-page__section-title">
              From the first moment to the <em className="video-page__serif-accent">final</em> frame.
            </h2>
          </div>

          <ol className="video-page__process-list">
            {CREATIVE_PROCESS.map((item) => (
              <li key={item.step} className="video-page__process-row">
                <span className="video-page__process-step">{item.step}</span>
                <h3 className="video-page__process-title">{item.title}</h3>
                <p className="video-page__process-detail">{item.detail}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* SECTION 06 — Instagram Profile Integration */}
        <section
          className="video-page__section video-page__scroll-reveal"
          aria-labelledby="instagram-heading"
        >
          <div className="video-page__instagram-panel">
            <div className="video-page__instagram-lead">
              <div className="video-page__instagram-badge">
                <InstagramMark size={18} />
                <span>PHOTOGRAPHY &amp; VIDEOGRAPHY PROFILE</span>
              </div>

              <h2 id="instagram-heading" className="video-page__section-title">
                Follow the <em className="video-page__serif-accent">visual</em> journey.
              </h2>

              <p className="video-page__instagram-copy">
                Discover more photography, video work, creative moments and behind-the-scenes
                content.
              </p>
            </div>

            <div className="video-page__instagram-action-col">
              <span className="video-page__instagram-handle">{settings.capturesHandle}</span>
              <a
                href={settings.capturesUrl || 'https://www.instagram.com/divzz_captures/'}
                target="_blank"
                rel="noopener noreferrer"
                className="video-page__instagram-link"
              >
                <InstagramMark size={17} />
                <span>EXPLORE ON INSTAGRAM</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>

        {/* SECTION 07 — Closing CTA */}
        <section
          className="video-page__cta-section video-page__scroll-reveal"
          aria-labelledby="video-cta-heading"
        >
          <p className="video-page__section-index">05 / NEXT PROJECT</p>
          <h2 id="video-cta-heading" className="video-page__cta-title">
            Have a story worth <em className="video-page__serif-accent">capturing</em>?
          </h2>
          <p className="video-page__cta-copy">
            Let&apos;s turn your next idea, event or experience into something worth remembering.
          </p>

          <div className="video-page__cta-actions">
            <Link to="/contact" className="video-page__btn video-page__btn--primary">
              <span>LET&apos;S CREATE SOMETHING TOGETHER</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
            <Link to="/photography" className="video-page__btn video-page__btn--secondary">
              <span>EXPLORE PHOTOGRAPHY</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="video-page__footer">
        <Link to="/" className="video-page__footer-home">
          ← RETURN TO HOME
        </Link>
        <span className="video-page__footer-loc">JAIPUR, INDIA — PORTFOLIO 2026</span>
      </footer>

      <CreativeIndexDrawer
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
        sections={sections}
        drawerId="video-nav-drawer"
      />

      <VideoLightboxModal
        key={activeVideo?.id || 'closed'}
        item={activeVideo}
        onClose={handleCloseModal}
      />
    </div>
  );
}
