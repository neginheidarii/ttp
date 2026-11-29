import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useSearchParams } from 'react-router-dom';
import StoryModal from '../components/StoryModal.jsx';
import TicketModal from '../components/TicketModal.jsx';
import { CloseIcon } from '../components/Icons.jsx';
import { upcomingEvents } from '../content/events.js';
import { milestones, rooms } from '../content/history.js';
import { site } from '../content/site.js';
import { dateParts, formatTime, money } from '../lib/format.js';
import { useDocumentTitle, useInView, usePrefersReducedMotion } from '../lib/hooks.js';

const clamp = (n, min = 0, max = 1) => Math.min(max, Math.max(min, n));

function priceLabel(event) {
  if (event.free) return 'Free, registration required';
  const lowest = Math.min(...event.tiers.map((t) => t.priceCents));
  return `${event.tiers.length > 1 ? 'From ' : ''}${money(lowest / 100)}`;
}

function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => typeof window !== 'undefined' && window.matchMedia?.(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const onChange = () => setMatches(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

// Calls onFrame with the element on every animation frame while the page scrolls or resizes.
function useScrollFrame(ref, onFrame, enabled = true) {
  const callback = useRef(onFrame);
  callback.current = onFrame;
  useEffect(() => {
    if (!enabled) return undefined;
    let frame = 0;
    const update = () => {
      frame = 0;
      if (ref.current) callback.current(ref.current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
    };
  }, [ref, enabled]);
}

function CountUp({ value, suffix = '' }) {
  const [ref, inView] = useInView({ threshold: 0.6 });
  const reduced = usePrefersReducedMotion();
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!inView) return undefined;
    if (reduced) {
      setShown(value);
      return undefined;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now) => {
      const t = clamp((now - start) / 1400);
      setShown(Math.round(value * (1 - Math.pow(1 - t, 3))));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduced, value]);
  return (
    <span ref={ref} aria-label={`${value}${suffix}`}>
      <span aria-hidden="true">
        {shown}
        {suffix}
      </span>
    </span>
  );
}

function Reveal({ as: Tag = 'div', className = '', delay = 0, children, ...rest }) {
  const [ref, inView] = useInView({ threshold: 0.2 });
  return (
    <Tag
      ref={ref}
      className={`reveal${inView ? ' is-in' : ''} ${className}`}
      style={{ '--delay': `${delay}ms` }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

function StoryButton({ label, onClick }) {
  return (
    <button type="button" className="story-btn" onClick={onClick}>
      {label}
      <span aria-hidden="true">→</span>
    </button>
  );
}

function roomStory(room) {
  return {
    kicker: `Room ${room.number} · ${room.kicker}`,
    title: room.title,
    subtitle: room.tagline,
    meta: `${room.date} · ${room.city}`,
    paragraphs: room.story,
    highlights: room.highlights,
    photos: room.photos ?? room.exhibits.flatMap((ex) => ex.photos),
  };
}

function exhibitStories(room) {
  return room.exhibits.map((ex, i) => ({
    kicker: `${room.number}.${i + 1} · ${room.title}`,
    title: ex.name,
    subtitle: ex.subtitle,
    meta: `${room.date} · ${room.city}`,
    paragraphs: ex.story,
    photos: ex.photos,
  }));
}

function tilt(e) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - 0.5;
  const y = (e.clientY - r.top) / r.height - 0.5;
  el.style.setProperty('--rx', `${(-y * 10).toFixed(2)}deg`);
  el.style.setProperty('--ry', `${(x * 12).toFixed(2)}deg`);
  el.style.setProperty('--gx', `${((x + 0.5) * 100).toFixed(1)}%`);
  el.style.setProperty('--gy', `${((y + 0.5) * 100).toFixed(1)}%`);
}

function untilt(e) {
  const el = e.currentTarget;
  el.style.setProperty('--rx', '0deg');
  el.style.setProperty('--ry', '0deg');
}

// A framed, spot-lit photo that opens in the viewer when clicked.
function Frame({ photo, onOpen, delay = 0, grow = true }) {
  return (
    <button
      type="button"
      className="frame"
      style={{ '--delay': `${delay}ms`, flexGrow: grow ? photo.w / photo.h : undefined }}
      onPointerMove={tilt}
      onPointerLeave={untilt}
      onClick={onOpen}
      aria-label={`View larger: ${photo.alt}`}
    >
      <span className="frame__light" aria-hidden="true" />
      <span className="frame__box">
        <span className="frame__mat">
          <img src={photo.src} alt="" width={photo.w} height={photo.h} loading="lazy" decoding="async" />
        </span>
        <span className="frame__glare" aria-hidden="true" />
      </span>
      {photo.caption && <span className="frame__caption">{photo.caption}</span>}
    </button>
  );
}

function WallRow({ photos, onOpen }) {
  const [ref, inView] = useInView({ threshold: 0.25 });
  return (
    <div ref={ref} className={`wall__row${inView ? ' is-in' : ''}`}>
      {photos.map(({ photo, index }, i) => (
        <Frame key={photo.src} photo={photo} delay={i * 160} onOpen={() => onOpen(index)} />
      ))}
    </div>
  );
}

function Lightbox({ view, onClose, onStep }) {
  const closeRef = useRef(null);
  const open = Boolean(view);
  useEffect(() => {
    if (!open) return undefined;
    const opener = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') onStep(1);
      else if (e.key === 'ArrowLeft') onStep(-1);
      else if (e.key === 'Tab') {
        e.preventDefault();
        closeRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      opener?.focus?.();
    };
  }, [open, onClose, onStep]);

  if (!view) return null;
  const photo = view.photos[view.index];
  const many = view.photos.length > 1;
  return createPortal(
    // Backdrop click is a pointer shortcut; Escape and the close button cover keyboard users.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={view.title}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <button ref={closeRef} type="button" className="lightbox__close" aria-label="Close" onClick={onClose}>
        <CloseIcon />
      </button>
      {many && (
        <button
          type="button"
          className="lightbox__nav lightbox__nav--prev"
          aria-label="Previous photo"
          onClick={() => onStep(-1)}
        >
          ‹
        </button>
      )}
      <figure key={photo.src} className="lightbox__figure">
        <img
          src={photo.src}
          alt={photo.alt}
          width={photo.w}
          height={photo.h}
          style={{ maxWidth: `min(92vw, ${Math.round(photo.w * 1.3)}px)` }}
        />
        <figcaption>
          <span>{view.title}</span>
          {photo.caption || photo.alt}
          {many && (
            <small>
              {view.index + 1} / {view.photos.length}
            </small>
          )}
        </figcaption>
      </figure>
      {many && (
        <button
          type="button"
          className="lightbox__nav lightbox__nav--next"
          aria-label="Next photo"
          onClick={() => onStep(1)}
        >
          ›
        </button>
      )}
    </div>,
    document.body
  );
}

const HERO_LEFT = ['/media/events/soiree-art.jpg', '/media/events/gala2-gallery.jpg', '/media/events/skill-wall.jpg'];
const HERO_RIGHT = ['/media/events/mehr-2.jpg', '/media/events/gala2-stage.jpg', '/media/events/infinity.jpg'];

// A 3D corridor hung with photos. The hero stays pinned while scrolling walks you in and the
// title grows toward you, then the scene fades into the next section. The pointer turns your head.
function GalleryHero() {
  const ref = useRef(null);
  const reduced = usePrefersReducedMotion();
  useScrollFrame(
    ref,
    (el) => {
      const stageH = el.firstElementChild.offsetHeight;
      const span = el.offsetHeight - stageH;
      const walk = span > 0 ? clamp((window.innerHeight - stageH - el.getBoundingClientRect().top) / span) : 0;
      el.style.setProperty('--walk', walk.toFixed(3));
      el.classList.toggle('is-walking', walk > 0.15);
    },
    !reduced
  );
  const look = (e) => {
    if (reduced) return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--lx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    e.currentTarget.style.setProperty('--ly', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };
  const wall = (srcs, side) => (
    <div className={`ghero__wall ghero__wall--${side}`} aria-hidden="true">
      {srcs.map((src) => (
        <span key={src} className="ghero__art">
          <img src={src} alt="" />
        </span>
      ))}
    </div>
  );
  return (
    <section ref={ref} className="ghero" aria-labelledby="events-title">
      <div className="ghero__stage" onPointerMove={look}>
        <div className="ghero__room">
          {wall(HERO_LEFT, 'l')}
          {wall(HERO_RIGHT, 'r')}
          <div className="ghero__floor" aria-hidden="true" />
          <div className="ghero__ceiling" aria-hidden="true" />
          <div className="ghero__back" aria-hidden="true" />
        </div>
        <div className="ghero__copy">
          <p className="gallery-kicker">The TEACH gallery</p>
          <h1 id="events-title" className="ghero__title">
            Step inside
            <br />
            our events
          </h1>
          <p className="ghero__lede">
            Gallery nights, soirées and an immersive exhibition. Walk through every room we have built with our
            community.
          </p>
          <div className="ghero__actions">
            <a href="#journey" className="btn btn--coral btn--lg">
              Enter the gallery
            </a>
            <a href="#upcoming" className="btn btn--ghost-light btn--lg">
              Upcoming events
            </a>
          </div>
        </div>
        <div className="ghero__fade" aria-hidden="true" />
      </div>
    </section>
  );
}

const MILESTONE_POS = [17, 23, 38, 47, 58];
const STEM_TOP = 62;
const LEAVES = [
  { d: 'M50 132 C 50 116, 62 108, 80 108 C 80 124, 68 132, 50 132 Z', side: 'r' },
  { d: 'M50 120 C 50 104, 38 96, 22 96 C 22 112, 34 120, 50 120 Z', side: 'l' },
  { d: 'M50 98 C 50 78, 66 68, 88 68 C 88 88, 72 98, 50 98 Z', side: 'r' },
  { d: 'M50 84 C 50 64, 34 54, 14 54 C 14 74, 30 84, 50 84 Z', side: 'l' },
  { d: 'M50 58 C 50 34, 70 22, 94 22 C 94 46, 74 58, 50 58 Z', side: 'r' },
];
const FIREFLIES = Array.from({ length: 22 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  top: `${(i * 53 + 11) % 100}%`,
  delay: `${(i * 0.7) % 6}s`,
  size: 2 + (i % 3),
}));

// The growth timeline: the stem climbs from our logo, milestones light up, and the plant sprouts.
function Growth() {
  const ref = useRef(null);
  const reduced = usePrefersReducedMotion();
  const [p, setP] = useState(reduced ? 1 : 0);
  useScrollFrame(
    ref,
    (el) => {
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      setP(Math.round(clamp(span > 0 ? -r.top / span : 1) * 400) / 400);
    },
    !reduced
  );
  useEffect(() => {
    if (reduced) setP(1);
  }, [reduced]);

  const stem = clamp(p / 0.62) * STEM_TOP;
  const sprout = clamp((p - 0.6) / 0.25);
  const bloom = p > 0.9;
  const latest = MILESTONE_POS.filter((pos) => stem >= pos - 0.5).length - 1;

  return (
    <section id="journey" className="grow" aria-labelledby="journey-title">
      <div ref={ref} className="grow__track">
        <div className="grow__stage">
          <div className="grow__sky" aria-hidden="true">
            {FIREFLIES.map((f, i) => (
              <span
                key={i}
                style={{ left: f.left, top: f.top, width: f.size, height: f.size, animationDelay: f.delay }}
              />
            ))}
          </div>
          <header className="grow__head">
            <p className="gallery-kicker">Our journey</p>
            <h2 id="journey-title" className="grow__title">
              Watch it grow
            </h2>
            <p className="grow__hint" aria-hidden="true">
              {milestones[Math.max(latest, 0)].date}
            </p>
          </header>

          <div className="grow__plant">
            <div className="grow__line" aria-hidden="true">
              <span style={{ height: `${(stem / STEM_TOP) * 100}%` }} />
            </div>
            <ol className="grow__list">
              {milestones.map((m, i) => {
                const on = stem >= MILESTONE_POS[i] - 0.5;
                return (
                  <li
                    key={m.label}
                    className={`grow__item${on ? ' is-on' : ''}${m.roomId ? ' has-room' : ''}${i === latest ? ' is-latest' : ''}`}
                    style={{ bottom: `${MILESTONE_POS[i]}%` }}
                  >
                    <span className="grow__date">{m.date}</span>
                    <span className="grow__node" aria-hidden="true" />
                    {m.roomId ? (
                      <a className="grow__label" href={`#${m.roomId}`}>
                        {m.label}
                        <span className="grow__visit">Visit the room →</span>
                      </a>
                    ) : (
                      <span className="grow__label">{m.label}</span>
                    )}
                  </li>
                );
              })}
            </ol>

            <svg className="grow__sprout" viewBox="0 0 100 140" aria-hidden="true">
              <path
                className="grow__sprout-stem"
                d="M50 140 V 40"
                pathLength="1"
                style={{ strokeDashoffset: 1 - sprout }}
              />
              {LEAVES.map((leaf, i) => (
                <path
                  key={leaf.d}
                  d={leaf.d}
                  className={`grow__leaf grow__leaf--${leaf.side}${sprout > (i + 1) / (LEAVES.length + 1) ? ' is-on' : ''}`}
                />
              ))}
            </svg>
            <div className={`grow__future${bloom ? ' is-on' : ''}`}>
              <span className="grow__dash" aria-hidden="true" />
              <svg className="grow__bud" viewBox="0 0 60 80" aria-hidden="true">
                <path d="M30 2 C 50 18, 56 40, 30 76 C 4 40, 10 18, 30 2 Z" />
              </svg>
              <p>And still growing, one school at a time</p>
            </div>

            <img className="grow__logo" src="/media/logo-white.png" alt="The TEACH Project" />
          </div>
        </div>
      </div>
    </section>
  );
}

// A gallery hall: photos hung salon-style beside a museum placard.
function GalleryRoom({ room, onOpen, onStory }) {
  const ref = useRef(null);
  const light = (e) => {
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty('--mx', `${e.clientX - r.left}px`);
    ref.current.style.setProperty('--my', `${e.clientY - r.top}px`);
    ref.current.style.setProperty('--lx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
  };
  return (
    <section ref={ref} id={room.id} className="groom" onPointerMove={light} aria-labelledby={`${room.id}-title`}>
      <div className="container groom__inner">
        <Reveal as="header" className="groom__head">
          <span className="groom__num" aria-hidden="true">
            {room.number}
          </span>
          <div>
            <p className="gallery-kicker">
              Room {room.number} · {room.kicker}
            </p>
            <h2 id={`${room.id}-title`} className="groom__title">
              {room.title}
            </h2>
            <p className="groom__when">
              {room.date}
              <span aria-hidden="true">·</span>
              {room.city}
            </p>
          </div>
        </Reveal>

        <div className="groom__body">
          <div className="wall">
            {room.layout.map((row) => (
              <WallRow
                key={row.join('-')}
                photos={row.map((index) => ({ photo: room.photos[index], index }))}
                onOpen={(index) => onOpen(room, index)}
              />
            ))}
          </div>

          <Reveal as="aside" className="placard" delay={150} aria-label={`About the ${room.title}`}>
            <p className="placard__intro">{room.intro}</p>
            <dl className="placard__stats">
              {room.stats.map((s) => (
                <div key={s.label}>
                  <dd>
                    <CountUp value={s.value} suffix={s.suffix} />
                  </dd>
                  <dt>{s.label}</dt>
                </div>
              ))}
            </dl>
            <StoryButton label="Read the full story" onClick={() => onStory([roomStory(room)], 0)} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

// The 2025 exhibition as a corridor: scrolling down walks sideways past each installation.
function Corridor({ room, onOpen, onStory }) {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);
  const reduced = usePrefersReducedMotion();
  const wide = useMediaQuery('(min-width: 901px)');
  const pinned = wide && !reduced;
  const [current, setCurrent] = useState(0);

  const onSwipe = (e) => {
    if (pinned) return;
    const track = e.currentTarget;
    const panelsEls = Array.from(track.querySelectorAll('.exhibit'));
    const mid = track.scrollLeft + track.clientWidth / 2;
    const dist = panelsEls.map((el) => Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid));
    setCurrent(dist.indexOf(Math.min(...dist)));
  };

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!pinned) {
      section.style.height = '';
      track.style.transform = '';
      track.querySelectorAll('.exhibit').forEach((el) => {
        el.style.removeProperty('--o');
        el.style.removeProperty('--a');
        el.classList.remove('is-aside');
      });
      return undefined;
    }
    const stage = section.firstElementChild;
    const size = () => {
      section.style.height = `${track.scrollWidth - window.innerWidth + stage.offsetHeight}px`;
    };
    size();
    window.addEventListener('resize', size);
    return () => window.removeEventListener('resize', size);
  }, [pinned]);

  useScrollFrame(
    sectionRef,
    (section) => {
      const track = trackRef.current;
      const stageH = section.firstElementChild.offsetHeight;
      const span = section.offsetHeight - stageH;
      const pinTop = window.innerHeight - stageH;
      const p = span > 0 ? clamp((pinTop - section.getBoundingClientRect().top) / span) : 0;
      const x = p * (track.scrollWidth - window.innerWidth);
      track.style.transform = `translate3d(${-x}px, 0, 0)`;
      section.style.setProperty('--progress', p.toFixed(3));
      const mid = window.innerWidth / 2;
      let best = 0;
      let bestDist = Infinity;
      track.querySelectorAll('.exhibit').forEach((el, i) => {
        const center = el.offsetLeft - x + el.offsetWidth / 2;
        const o = clamp((center - mid) / window.innerWidth, -1.2, 1.2);
        el.style.setProperty('--o', o.toFixed(3));
        el.style.setProperty('--a', Math.abs(o).toFixed(3));
        el.classList.toggle('is-aside', Math.abs(o) > 0.32);
        if (Math.abs(o) < bestDist) {
          bestDist = Math.abs(o);
          best = i;
        }
      });
      setCurrent(best);
    },
    pinned
  );

  const goTo = (i) => {
    const track = trackRef.current;
    const el = track.querySelectorAll('.exhibit')[i];
    if (!pinned) {
      track.scrollTo({ left: el.offsetLeft - 20, behavior: reduced ? 'auto' : 'smooth' });
      return;
    }
    const section = sectionRef.current;
    const stageH = section.firstElementChild.offsetHeight;
    const maxX = track.scrollWidth - window.innerWidth;
    const x = clamp(el.offsetLeft + el.offsetWidth / 2 - window.innerWidth / 2, 0, maxX);
    const pinStart = section.getBoundingClientRect().top + window.scrollY - (window.innerHeight - stageH);
    const top = pinStart + (x / maxX) * (section.offsetHeight - stageH);
    window.scrollTo({ top, behavior: 'smooth' });
  };

  return (
    <section
      ref={sectionRef}
      id={room.id}
      className={`corridor${pinned ? ' is-pinned' : ''}`}
      aria-labelledby={`${room.id}-title`}
    >
      <div className="corridor__stage">
        <div ref={trackRef} className="corridor__track" onScroll={onSwipe}>
          <article className="exhibit exhibit--intro">
            <span className="groom__num" aria-hidden="true">
              {room.number}
            </span>
            <p className="gallery-kicker">
              Room {room.number} · {room.kicker}
            </p>
            <h2 id={`${room.id}-title`} className="groom__title">
              {room.title}
            </h2>
            <p className="corridor__tagline">{room.tagline}</p>
            <p className="groom__when">
              {room.date}
              <span aria-hidden="true">·</span>
              {room.city}
            </p>
            <p className="corridor__intro">{room.intro}</p>
            <dl className="placard__stats">
              {room.stats.map((s) => (
                <div key={s.label}>
                  <dd>
                    <CountUp value={s.value} suffix={s.suffix} />
                  </dd>
                  <dt>{s.label}</dt>
                </div>
              ))}
            </dl>
            <StoryButton label="Read the full story" onClick={() => onStory([roomStory(room)], 0)} />
            <p className="corridor__cue" aria-hidden="true">
              {pinned ? 'Keep scrolling to walk through' : 'Swipe to walk through'} <span>→</span>
            </p>
          </article>

          {room.exhibits.map((ex, i) => (
            <article
              key={ex.name}
              className={`exhibit exhibit--${ex.photos.length > 1 ? 'pair' : 'solo'}${i === 0 ? ' exhibit--infinity' : ''}`}
            >
              <div className="exhibit__photos">
                {ex.photos.map((photo, j) => (
                  <Frame
                    key={photo.src}
                    photo={photo}
                    grow={ex.photos.length > 1}
                    onOpen={() => onOpen({ title: ex.name, photos: ex.photos }, j)}
                  />
                ))}
              </div>
              <div className="exhibit__label">
                <span className="exhibit__num">
                  {room.number}.{i + 1}
                </span>
                <h3>{ex.name}</h3>
                <p>{ex.short}</p>
                <StoryButton label="Discover more" onClick={() => onStory(exhibitStories(room), i)} />
              </div>
            </article>
          ))}
        </div>

        <nav className="corridor__nav" aria-label="Installations">
          <span className="corridor__bar" aria-hidden="true">
            <span />
          </span>
          <ol>
            {['Welcome', ...room.exhibits.map((e) => e.name)].map((name, i) => (
              <li key={name}>
                <button
                  type="button"
                  className={i === current ? 'is-on' : undefined}
                  aria-current={i === current ? 'step' : undefined}
                  onClick={() => goTo(i)}
                >
                  {name}
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  );
}

const PARTNER_WAYS = [
  { title: 'Host an evening', text: 'Open your venue for a gallery night or gathering.' },
  { title: 'Sponsor a run', text: 'Put your team behind a community fundraiser.' },
  { title: 'Fund a supply drive', text: 'Send backpacks and books to students who need them.' },
];

function SponsorBanner() {
  const [ref, inView] = useInView({ threshold: 0.3 });
  return (
    <section ref={ref} className={`sponsor${inView ? ' is-in' : ''}`} aria-labelledby="sponsor-title">
      <div className="container sponsor__inner">
        <div className="sponsor__copy">
          <p className="sponsor__kicker">Partner with us</p>
          <h2 id="sponsor-title" className="display-2">
            Host or sponsor an event
          </h2>
          <p className="sponsor__lede">Every event ties back to our mission: ending learning poverty.</p>
          <div className="sponsor__actions">
            <a
              href={`mailto:${site.email}?subject=Hosting%20or%20sponsoring%20an%20event`}
              className="btn btn--navy btn--lg"
            >
              Get in touch
            </a>
            <a href={`mailto:${site.email}`} className="sponsor__email">
              {site.email}
            </a>
          </div>
        </div>
        <ul className="sponsor__ways">
          {PARTNER_WAYS.map((w, i) => (
            <li key={w.title} style={{ '--i': i }}>
              <span className="sponsor__num">0{i + 1}</span>
              <div>
                <h3>{w.title}</h3>
                <p>{w.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function Events() {
  useDocumentTitle('Events');
  const [params, setParams] = useSearchParams();
  const [active, setActive] = useState(null);
  const [view, setView] = useState(null);
  const close = useCallback(() => setActive(null), []);
  const closeView = useCallback(() => setView(null), []);
  const step = useCallback((dir) => {
    setView((v) => v && { ...v, index: (v.index + dir + v.photos.length) % v.photos.length });
  }, []);
  const openPhoto = useCallback(
    (room, index) =>
      setView({ title: room.date ? `${room.title}, ${room.date}` : room.title, photos: room.photos, index }),
    []
  );
  const [story, setStory] = useState(null);
  const openStory = useCallback((items, index) => setStory({ items, index }), []);
  const closeStory = useCallback(() => setStory(null), []);
  const stepStory = useCallback((dir) => {
    setStory((s) => s && { ...s, index: Math.min(s.items.length - 1, Math.max(0, s.index + dir)) });
  }, []);
  const upcoming = upcomingEvents();
  const canceled = params.get('canceled') === '1';
  const halls = rooms.filter((r) => !r.exhibits);
  const exhibition = rooms.find((r) => r.exhibits);

  return (
    <>
      <div className="gallery">
        <GalleryHero />
        <Growth />
        {halls.map((room) => (
          <GalleryRoom key={room.id} room={room} onOpen={openPhoto} onStory={openStory} />
        ))}
        {exhibition && <Corridor room={exhibition} onOpen={openPhoto} onStory={openStory} />}
      </div>

      <section id="upcoming" className="section" aria-labelledby="upcoming-title">
        <div className="container">
          <h2 id="upcoming-title" className="display-3 section-title">
            Upcoming
          </h2>
          {canceled && (
            <div className="notice" role="status">
              <p>Checkout was canceled, so you weren't charged. You can choose your tickets again below.</p>
              <button type="button" className="text-button" onClick={() => setParams({}, { replace: true })}>
                Dismiss
              </button>
            </div>
          )}
          {upcoming.length === 0 ? (
            <p className="empty">
              No events are scheduled right now. Subscribe to our newsletter to hear about the next one first.
            </p>
          ) : (
            <div className="event-list">
              {upcoming.map((e) => {
                const d = dateParts(e.date);
                return (
                  <article key={e.id} className="event-row">
                    <div className="event-row__date">
                      <span className="event-row__day">{d.day}</span>
                      <span className="event-row__month">
                        {d.month} {d.year}
                      </span>
                    </div>
                    <img src={e.image} alt={e.imageAlt} loading="lazy" />
                    <div className="event-row__body">
                      <span className="tag">{e.kind}</span>
                      <h3 className="event-row__title">{e.title}</h3>
                      <p className="event-row__meta">
                        {e.venue}, {e.city} at {formatTime(e.date)}
                      </p>
                      <p>{e.summary}</p>
                    </div>
                    <div className="event-row__action">
                      <span className="event-row__price">{priceLabel(e)}</span>
                      <button
                        type="button"
                        className={`btn ${e.free ? 'btn--outline' : 'btn--coral'}`}
                        onClick={() => setActive(e)}
                      >
                        {e.free ? 'Register' : 'Get tickets'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <SponsorBanner />

      <Lightbox view={view} onClose={closeView} onStep={step} />
      <StoryModal items={story?.items} index={story?.index ?? 0} onClose={closeStory} onStep={stepStory} />
      <TicketModal event={active} onClose={close} />
    </>
  );
}
