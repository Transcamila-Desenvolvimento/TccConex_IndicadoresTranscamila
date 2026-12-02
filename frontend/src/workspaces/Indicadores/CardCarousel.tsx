import React, { useEffect, useRef, useState } from 'react';

function readStops(el: HTMLDivElement) {
  const card = el.querySelector<HTMLElement>('.meta-fat-ref-card');
  const styles = window.getComputedStyle(el.firstElementChild ?? el);
  const gap = Number.parseFloat(styles.columnGap || styles.gap) || 0;
  const stride = (card?.offsetWidth ?? el.clientWidth) + gap;
  const visible = Math.max(1, Math.floor((el.clientWidth + gap) / Math.max(stride, 1)));
  const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
  const pageSize = Math.max(stride * visible, 1);
  const stops = [0];
  if (maxScroll > 2) {
    for (let next = pageSize; next < maxScroll - 2; next += pageSize) stops.push(next);
    stops.push(maxScroll);
  }
  let page = 0;
  let nearest = Number.POSITIVE_INFINITY;
  stops.forEach((stop, index) => {
    const distance = Math.abs(el.scrollLeft - stop);
    if (distance < nearest) {
      nearest = distance;
      page = index;
    }
  });
  return { stops, page };
}

const IndicadorCardCarousel: React.FC<{ children: React.ReactNode; resetKey?: React.Key }> = ({
  children,
  resetKey,
}) => {
  const cardsRef = useRef<HTMLDivElement>(null);
  const [cardEdges, setCardEdges] = useState({ prev: false, next: false });
  const [cardPager, setCardPager] = useState({ page: 0, pages: 1 });

  const measureCards = () => {
    const el = cardsRef.current;
    if (!el) return;
    const { stops, page } = readStops(el);
    setCardEdges({
      prev: el.scrollLeft > 4,
      next: el.scrollLeft + el.clientWidth < el.scrollWidth - 4,
    });
    setCardPager({ page, pages: stops.length });
  };

  useEffect(() => {
    const el = cardsRef.current;
    if (!el) return;
    el.scrollLeft = 0;
    measureCards();
    const observer = new ResizeObserver(() => measureCards());
    observer.observe(el);
    return () => observer.disconnect();
  }, [resetKey]);

  const scrollToCardPage = (page: number) => {
    const el = cardsRef.current;
    if (!el) return;
    const { stops } = readStops(el);
    const target = stops[Math.min(Math.max(page, 0), stops.length - 1)];
    if (target == null) return;
    el.scrollTo({ left: target, behavior: 'smooth' });
  };

  const scrollCards = (direction: -1 | 1) => {
    const el = cardsRef.current;
    if (!el) return;
    const { page } = readStops(el);
    scrollToCardPage(page + direction);
  };

  return (
    <div className="meta-fat-carousel">
      <button
        type="button"
        className="meta-fat-carousel-arrow meta-fat-carousel-arrow--prev"
        aria-label="Cards anteriores"
        disabled={!cardEdges.prev}
        onClick={() => scrollCards(-1)}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M10 3.5 5.5 8 10 12.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div className="meta-fat-carousel-viewport" ref={cardsRef} onScroll={measureCards}>
        <div className="meta-fat-ref-grid">{children}</div>
      </div>
      {cardPager.pages > 1 && (
        <div className="meta-fat-carousel-dots">
          {Array.from({ length: cardPager.pages }, (_, index) => (
            <button
              key={index}
              type="button"
              className={index === cardPager.page ? 'is-active' : undefined}
              aria-label={`Página ${index + 1} de ${cardPager.pages}`}
              aria-current={index === cardPager.page ? 'true' : undefined}
              onClick={() => scrollToCardPage(index)}
            />
          ))}
        </div>
      )}
      <button
        type="button"
        className="meta-fat-carousel-arrow meta-fat-carousel-arrow--next"
        aria-label="Próximos cards"
        disabled={!cardEdges.next}
        onClick={() => scrollCards(1)}
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
          <path d="M6 3.5 10.5 8 6 12.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </div>
  );
};

export default IndicadorCardCarousel;
