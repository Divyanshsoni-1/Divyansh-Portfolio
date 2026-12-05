import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import CreativeIndexDrawer from '../components/CreativeIndexDrawer';
import heroPortrait from '../assets/hero-portrait.webp.jpg';
import './AboutPage.css';

gsap.registerPlugin(ScrollTrigger);

const INTEREST_PILLARS = [
  {
    index: '01',
    id: 'photography',
    tag: 'VISUAL LENS',
    title: 'Photography & Visual Storytelling',
    copy: 'I like paying attention to light, quiet expressions and moments that pass too fast if nobody frames them properly.',
    note: 'finding narrative inside a single still',
    route: '/photography',
    linkLabel: 'OPEN ARCHIVE',
    variant: 'wide',
  },
  {
    index: '02',
    id: 'social-media',
    tag: 'SHARED VOICE',
    title: 'Social Media & Content',
    copy: 'Thinking about how visuals land on a screen—turning scattered ideas into posts, reels and conversations people actually respond to.',
    note: 'communicating clearly, not louder',
    route: '/social-media',
    linkLabel: 'SOCIAL WORK',
    variant: 'tall',
  },
  {
    index: '03',
    id: 'technology',
    tag: 'BUILDING THINGS',
    title: 'Technology & Development',
    copy: 'Studying computer science gives me a structured way to experiment—turning loose curiosity into data tools, models and working code.',
    note: 'logic that supports the creative side',
    route: '/tech',
    linkLabel: 'TECH PROJECTS',
    variant: 'offset',
  },
  {
    index: '04',
    id: 'events',
    tag: 'IN THE ROOM',
    title: 'Events, Experiences & Exploring',
    copy: 'Concerts, campus happenings and new environments keep things fresh—being present where energy is live teaches timing you cannot fake.',
    note: 'learning from motion & people',
    route: '/experience',
    linkLabel: 'EXPERIENCE',
    variant: 'banner',
  },
];

const BEYOND_STATEMENTS = [
  {
    index: 'A',
    headline: 'CURIOSITY OVER COMFORT',
    detail: 'I enjoy stepping into unfamiliar rooms—whether that means testing a new framework or figuring out a chaotic lighting setup.',
  },
  {
    index: 'B',
    headline: 'DETAILS MATTER TO ME',
    detail: 'Small shifts in framing, spacing, timing or clarity change how something feels long before anyone explains why.',
  },
  {
    index: 'C',
    headline: 'PROCESS IS PART OF THE FUN',
    detail: 'Some of my best ideas start halfway through trying something out rather than waiting for a perfect plan on paper.',
  },
];

const NEXT_MOMENTUM = [
  { step: '01', label: 'LEARNING', detail: 'Deepening AI, data science and creative craft.' },
  { step: '02', label: 'EXPERIMENTING', detail: 'Testing formats that mix visuals, stories and code.' },
  { step: '03', label: 'BUILDING', detail: 'Turning small curiosities into real, shipped work.' },
];

export default function AboutPage({ sections = [] }) {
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
      gsap.from('.ab-reveal', {
        y: 20,
        opacity: 0,
        duration: 0.82,
        stagger: 0.075,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      const scrollBlocks = gsap.utils.toArray('.ab-scroll');
      scrollBlocks.forEach((block) => {
        gsap.from(block, {
          y: 22,
          opacity: 0,
          duration: 0.78,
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
    <div ref={pageRef} className="ab-page">
      <header className="ab-topbar ab-reveal">
        <div className="ab-topbar__left">
          <Link to="/" className="ab-wordmark">
            DIVYANSH SONI
          </Link>
          <Link to="/" className="ab-home-pill">
            <span aria-hidden="true">←</span>
            <span>HOME</span>
          </Link>
        </div>

        <div className="ab-topbar__right">
          <span className="ab-year">PORTFOLIO / 2026</span>
          <button
            type="button"
            className="ab-menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="about-nav-drawer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            <span className="ab-menu-icon" aria-hidden="true">
              <span />
              <span />
            </span>
          </button>
        </div>
      </header>

      <main className="ab-container">
        {/* 1. INTRODUCTION — WHO AM I? */}
        <section className="ab-hero" aria-labelledby="ab-hero-heading">
          <div className="ab-hero__meta-strip ab-reveal">
            <div className="ab-hero__eyebrow">
              <span className="ab-dot-pulse" aria-hidden="true" />
              <span>ABOUT ME // DIVYANSH SONI</span>
            </div>
            <span className="ab-hero__tag">CREATIVE · SOCIAL · TECH</span>
          </div>

          <div className="ab-hero__grid">
            <div className="ab-hero__copy">
              <h1 id="ab-hero-heading" className="ab-hero__headline ab-reveal">
                <span>HI, I&apos;M</span>
                <span className="ab-hero__name-line">
                  DIVYANSH <em className="ab-serif-accent">SONI</em>
                  <span className="ab-lime">.</span>
                </span>
              </h1>

              <p className="ab-hero__lead ab-reveal">
                I&apos;m a creative person exploring photography, social media, technology and new
                ways of telling stories—usually happiest when an idea involves both a lens and a
                screen.
              </p>

              <div className="ab-hero__annotations ab-reveal">
                <span className="ab-pill ab-pill--filled">PHOTOGRAPHY &amp; VISUALS</span>
                <span className="ab-pill">SOCIAL MEDIA</span>
                <span className="ab-pill ab-pill--lav">TECH &amp; AI</span>
                <span className="ab-pill">EXPLORING NEW THINGS</span>
              </div>
            </div>

            <figure className="ab-portrait ab-reveal">
              <span className="ab-portrait__note" aria-hidden="true">
                yes, this is actually me ↘
              </span>

              <div className="ab-portrait__card">
                <span className="ab-tape" aria-hidden="true" />
                <div className="ab-portrait__topmeta">
                  <span className="ab-lime-badge">FRAME // 00</span>
                  <span className="ab-mono-sub">JAIPUR ARCHIVE</span>
                </div>
                <div className="ab-portrait__frame">
                  <img
                    src={heroPortrait}
                    alt="Personal portrait of Divyansh Soni sitting at a cafe table"
                    loading="eager"
                    decoding="async"
                  />
                </div>
                <figcaption className="ab-portrait__caption">
                  <span>DIVYANSH SONI — VISUALS &amp; CODE</span>
                  <span className="ab-coords">26.9124° N, 75.7873° E</span>
                </figcaption>
              </div>
            </figure>
          </div>
        </section>

        {/* 2. A LITTLE ABOUT ME */}
        <section className="ab-section ab-scroll" aria-labelledby="ab-story-heading">
          <div className="ab-story">
            <div className="ab-story__left">
              <span className="ab-eyebrow">01 // A LITTLE ABOUT ME</span>
              <h2 id="ab-story-heading" className="ab-section-title">
                Somewhere between a camera roll and a{' '}
                <em className="ab-serif-accent">terminal</em> window.
              </h2>
              <p className="ab-handwritten ab-story__margin">
                not trying to fit everything into a single label anytime soon.
              </p>
            </div>

            <div className="ab-story__prose">
              <p>
                Originally from Udaipur, Rajasthan, I&apos;m currently based in Jaipur while
                pursuing my B.Tech in Computer Science (AI &amp; Data Science) at JECRC University.
              </p>
              <p>
                Somewhere along the way, studying technology sat naturally beside photography,
                visual storytelling, content creation and social media. One side keeps me curious
                about how systems work; the other keeps me paying attention to people, light and
                stories worth sharing.
              </p>
            </div>
          </div>
        </section>

        {/* 3. NOT JUST ONE THING */}
        <section className="ab-section ab-scroll" aria-labelledby="ab-interests-heading">
          <div className="ab-head-split">
            <div>
              <span className="ab-eyebrow">02 // NOT JUST ONE THING</span>
              <h2 id="ab-interests-heading" className="ab-section-title">
                A few things that keep me <em className="ab-serif-accent">moving</em>.
              </h2>
            </div>
            <p className="ab-handwritten ab-head-split__aside">
              four directions that constantly overlap ↙
            </p>
          </div>

          <div className="ab-interests-grid">
            {INTEREST_PILLARS.map((item) => (
              <article key={item.id} className={`ab-interest ab-interest--${item.variant}`}>
                <div className="ab-interest__top">
                  <span className="ab-interest__num">{item.index}</span>
                  <span className="ab-interest__tag">{item.tag}</span>
                </div>

                <h3 className="ab-interest__title">{item.title}</h3>
                <p className="ab-interest__copy">{item.copy}</p>

                <div className="ab-interest__foot">
                  <span className="ab-handwritten ab-interest__note">{item.note}</span>
                  <Link to={item.route} className="ab-interest__link">
                    <span>{item.linkLabel}</span>
                    <span aria-hidden="true">↗</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>

          {/* Campus / Community Involvement Highlight */}
          <aside className="ab-club-highlight" aria-label="Campus photography club involvement">
            <div className="ab-club-highlight__lead">
              <div className="ab-club-highlight__badges">
                <span className="ab-lime-badge">CAMPUS INVOLVEMENT</span>
                <span className="ab-mono-sub">JAIPUR, RAJASTHAN</span>
              </div>
              <h3 className="ab-club-highlight__org">
                Official Photography Club of{' '}
                <em className="ab-serif-accent">JECRC University</em>
              </h3>
            </div>

            <div className="ab-club-highlight__meta">
              <div className="ab-club-highlight__stat">
                <span className="ab-club-highlight__label">ROLE</span>
                <strong className="ab-club-highlight__val">Core Team Member</strong>
              </div>
              <Link to="/experience" className="ab-interest__link">
                <span>VIEW IN EXPERIENCE</span>
                <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </aside>
        </section>

        {/* 4. BEYOND THE WORK (Pure typography & graphic composition—zero fake memories/portfolio swaps) */}
        <section className="ab-section ab-scroll" aria-labelledby="ab-beyond-heading">
          <div className="ab-beyond">
            <div className="ab-beyond__poster">
              <span className="ab-eyebrow">03 // BEYOND THE WORK</span>
              <h2 id="ab-beyond-heading" className="ab-beyond__big-type">
                <span>CURIOUS</span>
                <span className="ab-beyond__outline">FIRST.</span>
                <span>
                  <em className="ab-serif-accent">ALWAYS</em> OBSERVING
                  <span className="ab-lime">.</span>
                </span>
              </h2>
              <p className="ab-beyond__caption">
                Outside finished projects and curated feeds, most of my energy goes into watching
                how people interact, experimenting without overthinking, and staying open to what
                comes next.
              </p>
            </div>

            <div className="ab-beyond__cards">
              {BEYOND_STATEMENTS.map((card, idx) => (
                <article
                  key={card.index}
                  className={`ab-beyond-card ab-beyond-card--${idx + 1}`}
                >
                  <span className="ab-beyond-card__letter">{card.index}</span>
                  <div className="ab-beyond-card__content">
                    <h3>{card.headline}</h3>
                    <p>{card.detail}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 5. WHAT'S NEXT? */}
        <section className="ab-section ab-scroll" aria-labelledby="ab-next-heading">
          <div className="ab-next">
            <div className="ab-next__lead">
              <span className="ab-eyebrow">04 // WHAT&apos;S NEXT?</span>
              <h2 id="ab-next-heading" className="ab-section-title">
                Trying more, <em className="ab-serif-accent">learning</em> deeper, building better.
              </h2>
              <p className="ab-next__copy">
                Right now I&apos;m focused on sharpening both sides of what I do—exploring new
                creative angles behind the camera and on social platforms, while pushing deeper into
                software development, AI and real-world projects.
              </p>
            </div>

            <ol className="ab-next__track">
              {NEXT_MOMENTUM.map((item) => (
                <li key={item.step} className="ab-next__step">
                  <span className="ab-next__step-num">{item.step}</span>
                  <div className="ab-next__step-body">
                    <strong>{item.label}</strong>
                    <p>{item.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 6. CLOSING */}
        <section className="ab-closing ab-scroll" aria-labelledby="ab-closing-heading">
          <p className="ab-eyebrow">05 // SIGNING OFF FOR NOW</p>

          <h2 id="ab-closing-heading" className="ab-closing__headline">
            <span>STILL LEARNING.</span>
            <span>STILL CREATING.</span>
            <span>
              STILL <em className="ab-serif-accent">BECOMING</em>
              <span className="ab-lime">.</span>
            </span>
          </h2>

          <div className="ab-closing__actions">
            <Link to="/contact" className="ab-cta ab-cta--primary">
              <span>SAY HELLO</span>
              <span aria-hidden="true">↗</span>
            </Link>
            <Link to="/photography" className="ab-cta ab-cta--secondary">
              <span>EXPLORE PHOTOGRAPHY</span>
              <span aria-hidden="true">↗</span>
            </Link>
            <Link to="/tech" className="ab-cta ab-cta--secondary">
              <span>VIEW TECH WORK</span>
              <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </section>
      </main>

      <footer className="ab-footer">
        <Link to="/" className="ab-footer__home">
          ← RETURN TO HOME
        </Link>
        <span className="ab-footer__loc">JAIPUR, INDIA — PORTFOLIO 2026</span>
      </footer>

      <CreativeIndexDrawer
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
        sections={sections}
        drawerId="about-nav-drawer"
      />
    </div>
  );
}
