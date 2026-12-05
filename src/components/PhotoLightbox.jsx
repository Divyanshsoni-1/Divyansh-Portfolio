import { useEffect, useRef } from 'react';
import './PhotoLightbox.css';

export default function PhotoLightbox({ photos, activeIndex, onClose, onNavigate }) {
  const touchStartX = useRef(null);
  const isOpen = activeIndex !== null && activeIndex >= 0 && activeIndex < photos.length;
  const currentPhoto = isOpen ? photos[activeIndex] : null;

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowLeft') {
        onNavigate(-1);
      } else if (event.key === 'ArrowRight') {
        onNavigate(1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, onNavigate]);

  if (!currentPhoto) return null;

  const handleTouchStart = (event) => {
    if (event.touches.length === 1) {
      touchStartX.current = event.touches[0].clientX;
    }
  };

  const handleTouchEnd = (event) => {
    if (touchStartX.current === null || event.changedTouches.length === 0) return;
    const deltaX = event.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(deltaX) > 45) {
      onNavigate(deltaX > 0 ? -1 : 1);
    }
  };

  return (
    <div
      className="photo-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`Viewing ${currentPhoto.title}`}
      onClick={onClose}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <header className="photo-lightbox__topbar" onClick={(e) => e.stopPropagation()}>
        <div className="photo-lightbox__counter">
          <span>{String(activeIndex + 1).padStart(2, '0')}</span>
          <span className="photo-lightbox__divider">/</span>
          <span>{String(photos.length).padStart(2, '0')}</span>
        </div>

        <button
          type="button"
          className="photo-lightbox__close"
          onClick={onClose}
          aria-label="Close photograph viewer"
        >
          <span>CLOSE</span>
          <span aria-hidden="true">✕</span>
        </button>
      </header>

      <div className="photo-lightbox__stage" onClick={(e) => e.stopPropagation()}>
        {photos.length > 1 && (
          <button
            type="button"
            className="photo-lightbox__nav photo-lightbox__nav--prev"
            onClick={() => onNavigate(-1)}
            aria-label="Previous photograph"
          >
            ←
          </button>
        )}

        <figure className="photo-lightbox__figure">
          <img
            key={currentPhoto.id}
            src={currentPhoto.src}
            alt={currentPhoto.title}
            className="photo-lightbox__image"
          />
          <figcaption className="photo-lightbox__caption">
            <div className="photo-lightbox__caption-main">
              <strong className="photo-lightbox__title">{currentPhoto.title}</strong>
              <span className="photo-lightbox__series">{currentPhoto.series}</span>
            </div>
            <div className="photo-lightbox__caption-meta">
              <span>{currentPhoto.categoryLabel} · {currentPhoto.subcategoryLabel}</span>
            </div>
          </figcaption>
        </figure>

        {photos.length > 1 && (
          <button
            type="button"
            className="photo-lightbox__nav photo-lightbox__nav--next"
            onClick={() => onNavigate(1)}
            aria-label="Next photograph"
          >
            →
          </button>
        )}
      </div>

      {photos.length > 1 && (
        <div className="photo-lightbox__mobile-controls" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            className="photo-lightbox__mobile-btn"
            onClick={() => onNavigate(-1)}
            aria-label="Previous photograph"
          >
            ← PREV
          </button>
          <button
            type="button"
            className="photo-lightbox__mobile-btn"
            onClick={() => onNavigate(1)}
            aria-label="Next photograph"
          >
            NEXT →
          </button>
        </div>
      )}
    </div>
  );
}
