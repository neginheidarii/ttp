import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CloseIcon } from './Icons.jsx';
import { usePrefersReducedMotion } from '../lib/hooks.js';

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

// A full-screen gallery view of one story: a spot-lit slideshow beside a museum placard.
// items is a list of stories so visitors can step between neighbours; index picks the open one.
export default function StoryModal({ items, index, onClose, onStep }) {
  const panelRef = useRef(null);
  const placardRef = useRef(null);
  const reduced = usePrefersReducedMotion();
  const [slide, setSlide] = useState(0);
  const story = items?.[index];
  const open = Boolean(story);
  const photos = story?.photos ?? [];

  useEffect(() => {
    setSlide(0);
    placardRef.current?.scrollTo(0, 0);
  }, [story]);

  useEffect(() => {
    if (!open || reduced || photos.length < 2) return undefined;
    const timer = setTimeout(() => setSlide((s) => (s + 1) % photos.length), 5500);
    return () => clearTimeout(timer);
  }, [open, reduced, photos.length, slide]);

  useEffect(() => {
    if (!open) return undefined;
    const opener = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const frame = requestAnimationFrame(() => panelRef.current?.querySelector('.smodal__close')?.focus());
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const n = panelRef.current?.querySelectorAll('.smodal__canvas img').length || 0;
        if (n > 1) setSlide((s) => (s + (e.key === 'ArrowRight' ? 1 : -1) + n) % n);
        return;
      }
      if (e.key !== 'Tab') return;
      const nodes = Array.from(panelRef.current?.querySelectorAll(FOCUSABLE) ?? []);
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      opener?.focus?.();
    };
  }, [open, onClose]);

  if (!story) return null;
  const photo = photos[slide] ?? photos[0];
  const prev = items[index - 1];
  const next = items[index + 1];

  return createPortal(
    <div
      className="smodal"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div ref={panelRef} className="smodal__panel" role="dialog" aria-modal="true" aria-labelledby="smodal-title">
        <button type="button" className="smodal__close" aria-label="Close" onClick={onClose}>
          <CloseIcon />
        </button>

        <div className="smodal__stage">
          <div className="smodal__frame">
            <span className="smodal__lamp" aria-hidden="true" />
            <div className="smodal__canvas">
              {photos.map((p, i) => (
                <img
                  key={p.src}
                  src={p.src}
                  alt={i === slide ? p.alt : ''}
                  className={i === slide ? 'is-on' : undefined}
                />
              ))}
            </div>
          </div>
          {photo && (
            <p className="smodal__caption" aria-live="polite">
              {photo.caption || photo.alt}
            </p>
          )}
          {photos.length > 1 && (
            <div className="smodal__thumbs" role="group" aria-label="Photos">
              {photos.map((p, i) => (
                <button
                  key={p.src}
                  type="button"
                  className={i === slide ? 'is-on' : undefined}
                  aria-label={`Show photo ${i + 1} of ${photos.length}`}
                  aria-current={i === slide ? 'true' : undefined}
                  onClick={() => setSlide(i)}
                >
                  <img src={p.src} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <article ref={placardRef} key={story.title} className="smodal__placard">
          <p className="gallery-kicker">{story.kicker}</p>
          <h2 id="smodal-title" className="smodal__title">
            {story.title}
          </h2>
          {story.subtitle && <p className="smodal__subtitle">{story.subtitle}</p>}
          {story.meta && <p className="smodal__meta">{story.meta}</p>}
          <div className="smodal__text">
            {story.paragraphs.map((text, i) => (
              <p key={text.slice(0, 32)} style={{ '--i': i }}>
                {text}
              </p>
            ))}
          </div>
          {story.highlights && (
            <dl className="smodal__highlights">
              {story.highlights.map((h) => (
                <div key={h.title}>
                  <dt>{h.title}</dt>
                  <dd>{h.text}</dd>
                </div>
              ))}
            </dl>
          )}
          {items.length > 1 && (
            <nav className="smodal__steps" aria-label="More installations">
              <button type="button" disabled={!prev} onClick={() => onStep(-1)}>
                <small>Previous</small>
                {prev ? prev.title : '—'}
              </button>
              <span aria-hidden="true">
                {index + 1} / {items.length}
              </span>
              <button type="button" disabled={!next} onClick={() => onStep(1)}>
                <small>Next</small>
                {next ? next.title : '—'}
              </button>
            </nav>
          )}
        </article>
      </div>
    </div>,
    document.body
  );
}
