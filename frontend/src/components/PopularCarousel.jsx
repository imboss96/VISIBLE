import React, { useRef, useState, useEffect } from 'react';
import './popular.css';

const PopularCarousel = ({ items = [] }) => {
  const containerRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateButtons = () => {
    const el = containerRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  };

  useEffect(() => {
    updateButtons();
    const el = containerRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateButtons, { passive: true });
    window.addEventListener('resize', updateButtons);
    return () => {
      el.removeEventListener('scroll', updateButtons);
      window.removeEventListener('resize', updateButtons);
    };
  }, [items]);

  const scrollBy = (dir = 1) => {
    const el = containerRef.current;
    if (!el) return;
    const w = el.clientWidth;
    el.scrollBy({ left: dir * (w * 0.7), behavior: 'smooth' });
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollBy(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollBy(1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      const el = containerRef.current;
      if (el) el.scrollTo({ left: 0, behavior: 'smooth' });
    } else if (e.key === 'End') {
      e.preventDefault();
      const el = containerRef.current;
      if (el) el.scrollTo({ left: el.scrollWidth, behavior: 'smooth' });
    }
  };

  return (
    <div className="popular-carousel" role="region" aria-label="Popular services carousel">
      <button
        className="pc-arrow left"
        onClick={() => scrollBy(-1)}
        aria-label="Previous"
        disabled={!canScrollLeft}
      >◀</button>

      <div
        className="pc-track"
        ref={containerRef}
        tabIndex={0}
        role="listbox"
        aria-label="Popular services"
        onKeyDown={onKeyDown}
      >
        {items.map((it, idx) => (
          <div key={idx} className="pc-item" role="option" tabIndex={0} aria-posinset={idx + 1} aria-setsize={items.length}>
            <div className="pc-thumb"><img src={it.src} alt={it.title} /></div>
            <div className="pc-title">{it.title}</div>
          </div>
        ))}
      </div>

      <button
        className="pc-arrow right"
        onClick={() => scrollBy(1)}
        aria-label="Next"
        disabled={!canScrollRight}
      >▶</button>
    </div>
  );
};

export default PopularCarousel;
