import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import {
  FEATURED_PHOTO_ID,
  getCategoryCounts,
  PHOTO_CATEGORIES,
  PHOTO_COLLECTION,
} from '../data/photographyCatalog';
import CreativeIndexDrawer from '../components/CreativeIndexDrawer';
import PhotoLightbox from '../components/PhotoLightbox';
import './PhotographyPage.css';

function getGalleryCardLayout(photo, index) {
  const ratio = photo.width && photo.height ? photo.width / photo.height : 1;
  const isLandscape = ratio >= 1.2;

  if (isLandscape) {
    if (index % 5 === 0) return 'is-lead';
    if (index % 5 === 3) return 'is-wide';
    return 'is-medium';
  }

  if (index % 4 === 1) return 'is-tall';
  return 'is-compact';
}

const ARCHIVE_CATEGORY_CARDS = [
  { id: 'events', index: '01', previewId: 'concert-DSC_9745', objectPosition: 'center 42%' },
  { id: 'people', index: '02', previewId: 'portrait-IMG_0181', objectPosition: 'center 22%' },
  { id: 'commercial', index: '03', previewId: 'travel-_MG_6527', objectPosition: 'center 45%' },
  { id: 'nature-travel', index: '04', previewId: 'travel-_MG_6653', objectPosition: 'center 42%' },
];

export default function PhotographyPage({ sections = [] }) {
  const pageRef = useRef(null);
  const galleryRef = useRef(null);
  const hasFilteredOnceRef = useRef(false);

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSubcategory, setSelectedSubcategory] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [lightboxState, setLightboxState] = useState(null);

  const counts = useMemo(() => getCategoryCounts(), []);

  const featuredPhoto = useMemo(
    () => PHOTO_COLLECTION.find((item) => item.id === FEATURED_PHOTO_ID) || PHOTO_COLLECTION[0],
    []
  );

  const archiveCards = useMemo(() => {
    const byId = new Map(PHOTO_COLLECTION.map((item) => [item.id, item]));
    const catById = new Map(PHOTO_CATEGORIES.map((cat) => [cat.id, cat]));

    return ARCHIVE_CATEGORY_CARDS.map((card) => {
      const cat = catById.get(card.id);
      if (!cat) return null;
      return {
        ...card,
        label: cat.label,
        count: counts.byCategory[cat.id] || 0,
        previewPhoto: byId.get(card.previewId) || null,
      };
    }).filter(Boolean);
  }, [counts.byCategory]);

  const activeCategoryObj = useMemo(
    () => PHOTO_CATEGORIES.find((cat) => cat.id === selectedCategory) || null,
    [selectedCategory]
  );

  const populatedSubcategoryShortcuts = useMemo(() => {
    const shortcuts = [];
    for (const category of PHOTO_CATEGORIES) {
      for (const sub of category.subcategories) {
        const count = counts.bySubcategory[`${category.id}:${sub.id}`] || 0;
        if (count > 0) {
          shortcuts.push({
            categoryId: category.id,
            subcategoryId: sub.id,
            label: sub.label,
            count,
          });
        }
      }
    }
    return shortcuts;
  }, [counts.bySubcategory]);

  const filteredPhotos = useMemo(() => {
    if (selectedCategory === 'all') {
      return PHOTO_COLLECTION;
    }
    if (selectedSubcategory) {
      return PHOTO_COLLECTION.filter(
        (photo) => photo.category === selectedCategory && photo.subcategory === selectedSubcategory
      );
    }
    return PHOTO_COLLECTION.filter((photo) => photo.category === selectedCategory);
  }, [selectedCategory, selectedSubcategory]);

  const activeViewLabel = useMemo(() => {
    if (selectedCategory === 'all') {
      return 'ALL FRAMES';
    }
    if (selectedSubcategory && activeCategoryObj) {
      const sub = activeCategoryObj.subcategories.find((s) => s.id === selectedSubcategory);
      return `${activeCategoryObj.label} // ${sub ? sub.label.toUpperCase() : selectedSubcategory.toUpperCase()}`;
    }
    return activeCategoryObj?.label || 'ARCHIVE';
  }, [activeCategoryObj, selectedCategory, selectedSubcategory]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const pageEl = pageRef.current;
    if (!pageEl) return undefined;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.pg-reveal', {
        y: 22,
        opacity: 0,
        duration: 0.85,
        stagger: 0.075,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!hasFilteredOnceRef.current) {
      hasFilteredOnceRef.current = true;
      return undefined;
    }

    const galleryEl = galleryRef.current;
    if (!galleryEl) return undefined;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) return undefined;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.pg-card',
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: { amount: 0.28, from: 'start' },
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        }
      );
    }, galleryRef);

    return () => ctx.revert();
  }, [selectedCategory, selectedSubcategory]);

  const handleSelectCategory = (categoryId) => {
    setSelectedCategory(categoryId);
    setSelectedSubcategory(null);
  };

  const handleSelectSubcategory = (subcategoryId) => {
    setSelectedSubcategory(subcategoryId);
  };

  const handleQuickJumpSubcategory = (categoryId, subcategoryId) => {
    setSelectedCategory(categoryId);
    setSelectedSubcategory(subcategoryId);
  };

  const handleOpenGalleryPhoto = (index) => {
    setLightboxState({ items: filteredPhotos, index });
  };

  const handleOpenFeatured = () => {
    if (!featuredPhoto) return;
    const indexInAll = PHOTO_COLLECTION.findIndex((item) => item.id === featuredPhoto.id);
    setLightboxState({
      items: PHOTO_COLLECTION,
      index: indexInAll >= 0 ? indexInAll : 0,
    });
  };

  const handleCloseLightbox = useCallback(() => {
    setLightboxState(null);
  }, []);

  const handleNavigateLightbox = useCallback((direction) => {
    setLightboxState((prev) => {
      if (!prev || prev.items.length === 0) return prev;
      const total = prev.items.length;
      const nextIndex = (prev.index + direction + total) % total;
      return { ...prev, index: nextIndex };
    });
  }, []);

  return (
    <div ref={pageRef} className="pg-page">
      <header className="pg-topbar pg-reveal">
        <div className="pg-topbar__left">
          <Link to="/" className="pg-wordmark">
            DIVYANSH SONI
          </Link>
          <Link to="/" className="pg-home-pill">
            <span aria-hidden="true">←</span>
            <span>HOME</span>
          </Link>
        </div>

        <div className="pg-topbar__right">
          <span className="pg-year">PORTFOLIO / 2026</span>
          <button
            type="button"
            className="pg-menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="photo-nav-drawer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            <span className="pg-menu-icon" aria-hidden="true">
              <span />
              <span />
            </span>
          </button>
        </div>
      </header>

      <main className="pg-container">
        {/* HERO — THE VISUAL PLAYGROUND */}
        <section className="pg-hero" aria-labelledby="pg-hero-heading">
          <div className="pg-hero__meta-row pg-reveal">
            <div className="pg-hero__eyebrow">
              <span className="pg-acid-dot" aria-hidden="true" />
              <span>VISUAL PLAYGROUND / PHOTOGRAPHY ARCHIVE</span>
            </div>
            <span className="pg-hero__counter">
              ARCHIVE INDEX // {String(counts.total).padStart(2, '0')} FRAMES
            </span>
          </div>

          <div className="pg-hero__stage">
            <div className="pg-hero__type-col">
              <h1 id="pg-hero-heading" className="pg-hero__headline pg-reveal">
                <span className="pg-hero__line pg-hero__line--1">I DON&apos;T JUST</span>
                <span className="pg-hero__line pg-hero__line--2">TAKE PICTURES.</span>
                <span className="pg-hero__line pg-hero__line--3">
                  I FRAME <em className="pg-hero__feelings">FEELINGS</em>
                  <span className="pg-hero__lime-dot">.</span>
                </span>
              </h1>

              <div className="pg-hero__copy-row pg-reveal">
                <p className="pg-hero__intro">
                  Unscripted light, live stage chaos, quiet portraits and visual storytelling—raw
                  moments caught in real time across Jaipur and beyond.
                </p>

                <a href="#playground-deck" className="pg-hero__scroll-cta">
                  <span className="pg-hero__scroll-pill">SCROLL TO EXPLORE ↓</span>
                </a>
              </div>
            </div>

            {featuredPhoto && (
              <button
                type="button"
                className="pg-hero__featured pg-reveal"
                onClick={handleOpenFeatured}
                aria-label={`Open featured photograph: ${featuredPhoto.title}`}
              >
                <div className="pg-hero__featured-tagrow">
                  <span className="pg-lime-tag">FEATURED FRAME</span>
                  <span className="pg-mono-stamp">
                    {(featuredPhoto.series || featuredPhoto.subcategoryLabel).toUpperCase()}
                  </span>
                </div>

                <div
                  className="pg-hero__featured-frame"
                  style={
                    featuredPhoto.width && featuredPhoto.height
                      ? { aspectRatio: `${featuredPhoto.width} / ${featuredPhoto.height}` }
                      : undefined
                  }
                >
                  <img
                    src={featuredPhoto.src}
                    alt={featuredPhoto.title}
                    loading="eager"
                    decoding="async"
                    className="pg-hero__featured-img"
                  />
                </div>

                <div className="pg-hero__featured-foot">
                  <span className="pg-hero__featured-title">{featuredPhoto.title}</span>
                  <span className="pg-hero__featured-open">OPEN FRAME ↗</span>
                </div>
              </button>
            )}
          </div>
        </section>

        {/* CATEGORY SELECTION — THE ARCHIVE INDEX */}
        <section
          id="playground-deck"
          className="pg-deck pg-reveal"
          aria-labelledby="archive-index-heading"
        >
          <div className="pg-deck__top">
            <div className="pg-deck__heading-group">
              <span className="pg-deck__label">PHOTOGRAPHY / ARCHIVE</span>
              <h2 id="archive-index-heading" className="pg-deck__title">
                Explore by <em className="pg-deck__title-accent">Perspective</em>.
              </h2>
            </div>

            <div className="pg-deck__controls-meta">
              <button
                type="button"
                className={`pg-deck__all-link ${selectedCategory === 'all' ? 'is-active' : ''}`}
                onClick={() => handleSelectCategory('all')}
                aria-pressed={selectedCategory === 'all'}
              >
                <span>VIEW ALL FRAMES</span>
                <span className="pg-deck__all-count">
                  [{String(counts.total).padStart(2, '0')}]
                </span>
              </button>

              <span className="pg-deck__active-readout">
                SHOWING: <strong>{activeViewLabel}</strong> [
                {String(filteredPhotos.length).padStart(2, '0')}]
              </span>
            </div>
          </div>

          <div className="pg-archive-grid" role="tablist" aria-label="Photography categories">
            {archiveCards.map((card) => {
              const isActive = selectedCategory === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`pg-archive-card ${isActive ? 'is-active' : ''} ${
                    card.count === 0 ? 'is-empty' : ''
                  }`}
                  onClick={() => handleSelectCategory(card.id)}
                >
                  {card.previewPhoto && (
                    <img
                      src={card.previewPhoto.src}
                      alt={`${card.label} category preview`}
                      loading="lazy"
                      decoding="async"
                      style={{ objectPosition: card.objectPosition }}
                      className="pg-archive-card__img"
                    />
                  )}
                  <span className="pg-archive-card__scrim" aria-hidden="true" />

                  <span className="pg-archive-card__overlay">
                    <span className="pg-archive-card__row pg-archive-card__row--top">
                      <span className="pg-archive-card__num">{card.index}</span>
                      <span className="pg-archive-card__count">
                        {String(card.count).padStart(2, '0')} FRAMES
                      </span>
                    </span>

                    <span className="pg-archive-card__row pg-archive-card__row--bottom">
                      <span className="pg-archive-card__name">{card.label}</span>
                      <span className="pg-archive-card__arrow" aria-hidden="true">
                        ↗
                      </span>
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {activeCategoryObj ? (
            <div
              className="pg-deck__subbar"
              role="group"
              aria-label={`${activeCategoryObj.label} subcategories`}
            >
              {(counts.byCategory[activeCategoryObj.id] || 0) > 0 && (
                <button
                  type="button"
                  className={`pg-deck__subtab ${selectedSubcategory === null ? 'is-active' : ''}`}
                  onClick={() => handleSelectSubcategory(null)}
                >
                  <span>ALL {activeCategoryObj.label}</span>
                  <span className="pg-deck__subcount">
                    {String(counts.byCategory[activeCategoryObj.id]).padStart(2, '0')}
                  </span>
                </button>
              )}

              {activeCategoryObj.subcategories.map((sub) => {
                const subCount = counts.bySubcategory[`${activeCategoryObj.id}:${sub.id}`] || 0;
                const isSubActive = selectedSubcategory === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    className={`pg-deck__subtab ${isSubActive ? 'is-active' : ''} ${
                      subCount === 0 ? 'is-empty' : ''
                    }`}
                    onClick={() => handleSelectSubcategory(sub.id)}
                  >
                    <span>{sub.label}</span>
                    <span className="pg-deck__subcount">
                      {String(subCount).padStart(2, '0')}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            populatedSubcategoryShortcuts.length > 0 && (
              <div className="pg-deck__subbar" aria-label="Active collection shortcuts">
                <span className="pg-deck__subbar-hint">ACTIVE DROPS //</span>
                {populatedSubcategoryShortcuts.map((item) => (
                  <button
                    key={`${item.categoryId}:${item.subcategoryId}`}
                    type="button"
                    className="pg-deck__subtab pg-deck__subtab--shortcut"
                    onClick={() => handleQuickJumpSubcategory(item.categoryId, item.subcategoryId)}
                  >
                    <span>{item.label}</span>
                    <span className="pg-deck__subcount">
                      {String(item.count).padStart(2, '0')}
                    </span>
                  </button>
                ))}
              </div>
            )
          )}
        </section>

        {/* EXPERIMENTAL EDITORIAL GALLERY */}
        <section
          ref={galleryRef}
          className="pg-gallery-section"
          aria-label="Photography gallery"
        >
          {filteredPhotos.length > 0 ? (
            <div className="pg-gallery">
              {filteredPhotos.map((photo, index) => {
                const layoutVariant = getGalleryCardLayout(photo, index);
                return (
                  <button
                    key={photo.id}
                    type="button"
                    className={`pg-card ${layoutVariant}`}
                    onClick={() => handleOpenGalleryPhoto(index)}
                    aria-label={`View ${photo.title} (${photo.subcategoryLabel})`}
                  >
                    <div className="pg-card__topmeta">
                      <span className="pg-card__index">
                        NO.{String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="pg-card__cat">
                        {photo.subcategoryLabel.toUpperCase()}
                      </span>
                    </div>

                    <div
                      className="pg-card__frame"
                      style={
                        photo.width && photo.height
                          ? { aspectRatio: `${photo.width} / ${photo.height}` }
                          : undefined
                      }
                    >
                      <img
                        src={photo.src}
                        alt={photo.title}
                        loading="lazy"
                        decoding="async"
                        width={photo.width || undefined}
                        height={photo.height || undefined}
                        className="pg-card__img"
                      />
                      <span className="pg-card__hover-pill" aria-hidden="true">
                        VIEW ↗
                      </span>
                    </div>

                    <div className="pg-card__caption">
                      <span className="pg-card__title">{photo.title}</span>
                      <span className="pg-card__series">
                        {photo.series || photo.categoryLabel}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="pg-empty">
              <p className="pg-empty__eyebrow">
                {activeCategoryObj?.label}
                {selectedSubcategory
                  ? ` // ${
                      activeCategoryObj?.subcategories.find((s) => s.id === selectedSubcategory)
                        ?.label
                    }`
                  : ''}
              </p>
              <h2 className="pg-empty__title">THIS ROLL IS STILL DEVELOPING.</h2>
              <p className="pg-empty__copy">
                No curated frames live in this folder yet—new work lands here automatically as it
                gets selected.
              </p>
              <button
                type="button"
                className="pg-empty__reset"
                onClick={() => handleSelectCategory('all')}
              >
                BACK TO ALL {counts.total} FRAMES ↗
              </button>
            </div>
          )}
        </section>

        {/* CLOSING SECTION */}
        <section className="pg-closing pg-reveal" aria-labelledby="pg-closing-heading">
          <p className="pg-closing__eyebrow">END OF ROLL // {counts.total} FRAMES</p>

          <h2 id="pg-closing-heading" className="pg-closing__title">
            <span className="pg-closing__line1">THAT&apos;S A WRAP.</span>
            <span className="pg-closing__line2">
              SEE YOU IN THE <em className="pg-closing__accent">NEXT FRAME</em>
              <span className="pg-hero__lime-dot">.</span>
            </span>
          </h2>

          <div className="pg-closing__actions">
            <Link to="/contact" className="pg-closing__cta pg-closing__cta--primary">
              <span>BOOK A SHOOT / CONNECT</span>
              <span aria-hidden="true">↗</span>
            </Link>
            <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="pg-closing__cta pg-closing__cta--secondary">
              <span>BACK TO TOP</span>
              <span aria-hidden="true">↑</span>
            </a>
          </div>
        </section>
      </main>

      <footer className="pg-footer">
        <Link to="/" className="pg-footer__home">
          ← RETURN TO HOME
        </Link>
        <span className="pg-footer__loc">JAIPUR, INDIA — THE VISUAL PLAYGROUND 2026</span>
      </footer>

      <CreativeIndexDrawer
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
        sections={sections}
        drawerId="photo-nav-drawer"
      />

      <PhotoLightbox
        photos={lightboxState?.items || []}
        activeIndex={lightboxState ? lightboxState.index : null}
        onClose={handleCloseLightbox}
        onNavigate={handleNavigateLightbox}
      />
    </div>
  );
}
