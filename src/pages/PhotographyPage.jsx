import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { fetchPublicPhotos } from '../api/publicApi';
import { usePublicResource } from '../hooks/usePublicResource';
import { useWebsiteSettings } from '../hooks/useWebsiteSettings';
import {
  computeCategoryCounts,
  FEATURED_PHOTO_ID,
  MAIN_ARCHIVE_CATEGORIES,
  mapDbPhotoToCatalogItem,
  matchesMainCategory,
  PHOTO_COLLECTION,
} from '../data/photographyCatalog';
import CreativeIndexDrawer from '../components/CreativeIndexDrawer';
import PhotoLightbox from '../components/PhotoLightbox';
import { trackCategoryView } from '../utils/analyticsTracker';
import './PhotographyPage.css';

const transformPublicPhotos = (res) =>
  Array.isArray(res?.photos) ? res.photos.map(mapDbPhotoToCatalogItem) : null;

function getViewportColumnCount() {
  if (typeof window === 'undefined') return 3;
  if (window.innerWidth <= 600) return 1;
  if (window.innerWidth <= 1023) return 2;
  return 3;
}

function distributeMasonryColumns(items, maxColumns) {
  const colCount = Math.max(1, Math.min(maxColumns, items.length || 1));
  const columns = Array.from({ length: colCount }, () => []);
  const heights = new Array(colCount).fill(0);

  items.forEach((photo, index) => {
    let targetCol = 0;
    for (let i = 1; i < colCount; i += 1) {
      if (heights[i] < heights[targetCol]) {
        targetCol = i;
      }
    }
    const aspectRatio = photo.width && photo.height ? photo.height / photo.width : 1;
    columns[targetCol].push({ photo, index });
    // Estimate visual column weight (normalized photo height + caption/metadata allowance)
    heights[targetCol] += aspectRatio + 0.32;
  });

  return columns;
}

const ARCHIVE_CATEGORY_CARDS = MAIN_ARCHIVE_CATEGORIES;

export default function PhotographyPage({ sections = [] }) {
  const pageRef = useRef(null);
  const galleryRef = useRef(null);
  const hasFilteredOnceRef = useRef(false);

  const settings = useWebsiteSettings();
  const photos = usePublicResource(fetchPublicPhotos, PHOTO_COLLECTION, transformPublicPhotos);

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedSubcategory, setSelectedSubcategory] = useState(null);
  const [maxColumns, setMaxColumns] = useState(getViewportColumnCount);
  const [menuOpen, setMenuOpen] = useState(false);
  const [lightboxState, setLightboxState] = useState(null);

  const counts = useMemo(() => computeCategoryCounts(photos), [photos]);

  useEffect(() => {
    const handleResize = () => {
      setMaxColumns(getViewportColumnCount());
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const featuredPhoto = useMemo(
    () =>
      photos.find((item) => item.featured) ||
      photos.find((item) => item.id === FEATURED_PHOTO_ID) ||
      photos[0],
    [photos]
  );

  const archiveCards = useMemo(() => {
    const byId = new Map(photos.map((item) => [item.id, item]));

    return ARCHIVE_CATEGORY_CARDS.map((card) => ({
      ...card,
      count: counts.byMainCategory[card.id] || 0,
      previewPhoto: card.previewId ? byId.get(card.previewId) || null : null,
    }));
  }, [counts.byMainCategory, photos]);

  const activeCategoryObj = useMemo(
    () => MAIN_ARCHIVE_CATEGORIES.find((cat) => cat.id === selectedCategory) || null,
    [selectedCategory]
  );

  const sourceCategoryForSubtabs = useMemo(() => {
    if (selectedCategory === 'commercial') return 'commercial';
    if (selectedCategory === 'portraits') return 'people';
    return null;
  }, [selectedCategory]);

  const populatedQuickShortcuts = useMemo(
    () =>
      MAIN_ARCHIVE_CATEGORIES.map((cat) => ({
        id: cat.id,
        label: cat.displayName,
        count: counts.byMainCategory[cat.id] || 0,
      })).filter((item) => item.count > 0),
    [counts.byMainCategory]
  );

  const filteredPhotos = useMemo(() => {
    if (selectedCategory === 'all') {
      return photos;
    }

    let list = photos.filter((photo) => matchesMainCategory(photo, selectedCategory));

    if (selectedSubcategory && sourceCategoryForSubtabs) {
      list = list.filter(
        (photo) =>
          photo.category === sourceCategoryForSubtabs &&
          photo.subcategory === selectedSubcategory
      );
    }

    return list;
  }, [photos, selectedCategory, selectedSubcategory, sourceCategoryForSubtabs]);

  const masonryColumns = useMemo(
    () => distributeMasonryColumns(filteredPhotos, maxColumns),
    [filteredPhotos, maxColumns]
  );

  const activeViewLabel = useMemo(() => {
    if (selectedCategory === 'all') {
      return 'ALL FRAMES';
    }
    if (selectedSubcategory && activeCategoryObj?.subcategories) {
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

  const trackCategorySelection = (categoryId, subcategoryId = null) => {
    if (!categoryId || categoryId === 'all') return;
    const cat = MAIN_ARCHIVE_CATEGORIES.find((item) => item.id === categoryId);
    const baseLabel = cat?.displayName || categoryId;
    const sub = subcategoryId && cat?.subcategories?.find((s) => s.id === subcategoryId);
    trackCategoryView({
      path: '/photography',
      category: subcategoryId ? `${categoryId}:${subcategoryId}` : categoryId,
      categoryLabel: sub ? `${baseLabel} · ${sub.label}` : baseLabel,
    });
  };

  const handleSelectCategory = (categoryId) => {
    setSelectedCategory(categoryId);
    setSelectedSubcategory(null);
    trackCategorySelection(categoryId);
  };

  const handleSelectSubcategory = (subcategoryId) => {
    setSelectedSubcategory(subcategoryId);
    trackCategorySelection(selectedCategory, subcategoryId);
  };

  const handleQuickJump = (categoryId) => {
    setSelectedCategory(categoryId);
    setSelectedSubcategory(null);
    trackCategorySelection(categoryId);
  };

  const handleOpenGalleryPhoto = (index) => {
    setLightboxState({ items: filteredPhotos, index });
  };

  const handleOpenFeatured = () => {
    if (!featuredPhoto) return;
    const indexInAll = photos.findIndex((item) => item.id === featuredPhoto.id);
    setLightboxState({
      items: photos,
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
            {settings.brandName}
          </Link>
          <Link to="/" className="pg-home-pill">
            <span aria-hidden="true">←</span>
            <span>HOME</span>
          </Link>
        </div>

        <div className="pg-topbar__right">
          <span className="pg-year">{settings.portfolioYear}</span>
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
                  } ${!card.previewPhoto ? 'is-placeholder' : ''}`}
                  onClick={() => handleSelectCategory(card.id)}
                >
                  {card.previewPhoto ? (
                    <img
                      src={card.previewPhoto.src}
                      alt={`${card.label} category preview`}
                      loading="lazy"
                      decoding="async"
                      style={{ objectPosition: card.objectPosition }}
                      className="pg-archive-card__img"
                    />
                  ) : (
                    <span className="pg-archive-card__placeholder" aria-hidden="true">
                      <span className="pg-archive-card__placeholder-mark">
                        {card.index} // CURATING ARCHIVE
                      </span>
                    </span>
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

          {activeCategoryObj?.subcategories?.length ? (
            <div
              className="pg-deck__subbar"
              role="group"
              aria-label={`${activeCategoryObj.label} subcategories`}
            >
              {(counts.byMainCategory[activeCategoryObj.id] || 0) > 0 && (
                <button
                  type="button"
                  className={`pg-deck__subtab ${selectedSubcategory === null ? 'is-active' : ''}`}
                  onClick={() => handleSelectSubcategory(null)}
                >
                  <span>ALL {activeCategoryObj.label}</span>
                  <span className="pg-deck__subcount">
                    {String(counts.byMainCategory[activeCategoryObj.id]).padStart(2, '0')}
                  </span>
                </button>
              )}

              {activeCategoryObj.subcategories.map((sub) => {
                const subCount =
                  counts.bySubcategory[`${sourceCategoryForSubtabs}:${sub.id}`] || 0;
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
            selectedCategory === 'all' &&
            populatedQuickShortcuts.length > 0 && (
              <div className="pg-deck__subbar" aria-label="Active collection shortcuts">
                <span className="pg-deck__subbar-hint">ACTIVE COLLECTIONS //</span>
                {populatedQuickShortcuts.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="pg-deck__subtab pg-deck__subtab--shortcut"
                    onClick={() => handleQuickJump(item.id)}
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

        {/* CURATED EDITORIAL MASONRY GALLERY */}
        <section
          ref={galleryRef}
          className="pg-gallery-section"
          aria-label="Photography gallery"
        >

          {filteredPhotos.length > 0 ? (
            <div
              className={`pg-masonry ${
                filteredPhotos.length === 1 ? 'is-single' : ''
              }`}
            >
              {masonryColumns.map((columnItems, colIndex) => (
                <div key={`col-${colIndex}`} className="pg-masonry__col">
                  {columnItems.map(({ photo, index }) => (
                    <button
                      key={photo.id}
                      type="button"
                      className="pg-card"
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
                        {photo.subjectCaption && (
                          <div className="pg-card__artist-row">
                            <span className="pg-card__artist-dot" aria-hidden="true" />
                            <span className="pg-card__artist">{photo.subjectCaption}</span>
                          </div>
                        )}
                        <div className="pg-card__meta-row">
                          <span className="pg-card__title">{photo.title}</span>
                          <span className="pg-card__series">
                            {photo.series || photo.categoryLabel}
                          </span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          ) : (
            <div className="pg-empty">
              <p className="pg-empty__eyebrow">{activeViewLabel}</p>
              <h2 className="pg-empty__title">THIS ROLL IS STILL DEVELOPING.</h2>
              <p className="pg-empty__copy">
                No curated frames live in this collection yet—new work lands here as selections are
                finalized.
              </p>
              <div className="pg-empty__actions">
                <button
                  type="button"
                  className="pg-empty__reset"
                  onClick={() => handleSelectCategory('all')}
                >
                  VIEW ALL {counts.total} FRAMES ↗
                </button>
              </div>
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
