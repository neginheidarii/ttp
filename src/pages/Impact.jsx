import { useEffect, useRef, useState } from 'react';
import { useDocumentTitle } from '../lib/hooks.js';

const PERSPECTIVE = [
  { key: 'sig', value: 48, label: 'Changed significantly' },
  { key: 'some', value: 31, label: 'Changed somewhat' },
  { key: 'none', value: 7, label: 'No change' },
];

const FINDINGS = [
  {
    kicker: 'Awareness',
    title: 'Awareness of education barriers grew',
    text: 'Before attending, 44% of respondents had only a basic or moderate understanding of education equity. Afterwards, 79% said the experience helped them understand the barriers faced by underserved communities a great deal.',
    note: 'Complex global issues, made accessible and resonant.',
    visual: 'compare',
  },
  {
    kicker: 'Perspective',
    title: 'Nearly half experienced a significant shift in perspective',
    text: "48% said the event significantly changed how they view the impact of education access on a person's life. Another 31% said it changed somewhat, and only 7% reported no change.",
    note: 'Each square is one in a hundred respondents. Blank squares are other responses.',
    visual: 'waffle',
  },
  {
    kicker: 'Depth',
    title: 'The impact reached beyond new learners',
    text: 'Even attendees with strong prior knowledge of education equity reported learning something new or reflecting more deeply. The format informed newcomers and enriched those already engaged with the topic.',
    visual: 'photo',
  },
  {
    kicker: 'Connection',
    title: 'From passive awareness to emotional engagement',
    text: "48% reported an emotional or intellectual shift in how they view the role of education in someone's future: a move from abstract understanding to a personal, empathetic connection, and a powerful step toward long-term engagement.",
    visual: 'ring',
  },
];

function Compare({ active }) {
  const rows = [
    { label: 'Before: basic or moderate understanding', value: 44, soft: true },
    { label: 'After: understood the barriers a great deal', value: 79 },
  ];
  return (
    <div className="imp-compare">
      {rows.map((r) => (
        <div key={r.label} className="imp-compare__row">
          <div className="imp-compare__top">
            <span>{r.label}</span>
            <strong>{r.value}%</strong>
          </div>
          <span className="imp-compare__bar">
            <span
              className={`imp-compare__fill${r.soft ? ' is-soft' : ''}`}
              style={{ width: active ? `${r.value}%` : 0 }}
            />
          </span>
        </div>
      ))}
    </div>
  );
}

function Waffle({ active }) {
  const [focus, setFocus] = useState(null);
  const cells = Array.from({ length: 100 }, (_, i) => {
    if (i < 48) return 'sig';
    if (i < 79) return 'some';
    if (i < 86) return 'none';
    return 'rest';
  });
  return (
    <div className={`imp-waffle${active ? ' is-in' : ''}${focus ? ' has-focus' : ''}`}>
      <div
        className="imp-waffle__grid"
        role="img"
        aria-label="48% changed significantly, 31% changed somewhat, 7% no change"
      >
        {cells.map((c, i) => (
          <span
            key={i}
            className={`imp-waffle__cell is-${c}${focus === c ? ' is-focus' : ''}`}
            style={{ transitionDelay: active ? `${i * 7}ms` : '0ms' }}
          />
        ))}
      </div>
      <ul className="imp-legend">
        {PERSPECTIVE.map((p) => (
          <li key={p.key}>
            <button
              type="button"
              className={focus === p.key ? 'is-on' : undefined}
              aria-pressed={focus === p.key}
              onMouseEnter={() => setFocus(p.key)}
              onMouseLeave={() => setFocus(null)}
              onFocus={() => setFocus(p.key)}
              onBlur={() => setFocus(null)}
            >
              <span className={`imp-legend__dot is-${p.key}`} aria-hidden="true" />
              <strong>{p.value}%</strong> {p.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Ring({ active }) {
  const r = 70;
  const c = 2 * Math.PI * r;
  return (
    <div className="imp-ring">
      <svg viewBox="0 0 180 180" role="img" aria-label="48% reported an emotional or intellectual shift">
        <circle className="imp-ring__track" cx="90" cy="90" r={r} />
        <circle
          className="imp-ring__fill"
          cx="90"
          cy="90"
          r={r}
          strokeDasharray={c}
          strokeDashoffset={active ? c * (1 - 0.48) : c}
        />
      </svg>
      <div className="imp-ring__label" aria-hidden="true">
        <strong>48%</strong>
        <span>felt an emotional or intellectual shift</span>
      </div>
    </div>
  );
}

function PhotoNote() {
  return (
    <figure className="imp-photo">
      <img src="/media/lineup-wall.jpg" alt="Children standing together against a village wall" loading="lazy" />
      <figcaption>New learners and long-time advocates alike left with something new.</figcaption>
    </figure>
  );
}

function Visual({ type, active }) {
  if (type === 'compare') return <Compare active={active} />;
  if (type === 'waffle') return <Waffle active={active} />;
  if (type === 'ring') return <Ring active={active} />;
  return <PhotoNote />;
}

// Findings as a scrolling story: the text steps scroll past while the matching visual stays in view.
function Findings() {
  const stepsRef = useRef([]);
  const [current, setCurrent] = useState(0);
  const [seen, setSeen] = useState(() => new Set());

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const i = Number(entry.target.dataset.index);
          setCurrent(i);
          setSeen((s) => (s.has(i) ? s : new Set(s).add(i)));
        });
      },
      { rootMargin: '-45% 0px -45% 0px' }
    );
    stepsRef.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="imp-findings">
      <div className="imp-findings__steps">
        {FINDINGS.map((f, i) => (
          <article
            key={f.title}
            ref={(el) => (stepsRef.current[i] = el)}
            data-index={i}
            className={`imp-step${i === current ? ' is-current' : ''}`}
          >
            <span className="imp-step__num">
              {String(i + 1).padStart(2, '0')}
              <small>{f.kicker}</small>
            </span>
            <h3 className="imp-step__title">{f.title}</h3>
            <p>{f.text}</p>
            <div className="imp-step__visual">
              <Visual type={f.visual} active={seen.has(i)} />
            </div>
          </article>
        ))}
      </div>
      <div className="imp-findings__stage">
        <div className="imp-findings__sticky">
          {FINDINGS.map((f, i) => (
            <div
              key={f.title}
              className={`imp-panel${i === current ? ' is-on' : ''}`}
              inert={i === current ? undefined : ''}
            >
              <Visual type={f.visual} active={seen.has(i)} />
              {f.note && <p className="imp-panel__note">{f.note}</p>}
            </div>
          ))}
          <ol className="imp-progress" aria-hidden="true">
            {FINDINGS.map((f, i) => (
              <li key={f.title} className={i <= current ? 'is-on' : undefined} />
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

export default function Impact() {
  useDocumentTitle('Impact');

  return (
    <>
      <section className="imp-hero" aria-labelledby="impact-page-title">
        <img src="/media/impact-hero.jpg" alt="" className="imp-hero__img" />
        <div className="container imp-hero__copy">
          <span className="imp-kicker imp-kicker--light">Impact report · The TEACH Project Experience 2025</span>
          <h1 id="impact-page-title" className="display-1">
            Our impact
          </h1>
          <p className="lede lede--lg">What changed for the people who walked through our exhibition.</p>
        </div>
      </section>

      <section id="mindset" className="section imp-mindset" aria-labelledby="mindset-title">
        <div className="container">
          <div className="imp-intro">
            <div>
              <span className="imp-kicker">What we learned from our audience</span>
              <h2 id="mindset-title" className="display-2">
                Impact on awareness and mindset
              </h2>
            </div>
            <p className="lede">
              Following the event, we surveyed attendees to understand its impact on their awareness and perspectives
              around education equity. The results show that the experience sparked meaningful mindset shifts and
              deepened awareness across our audience.
            </p>
          </div>
          <Findings />
        </div>
      </section>

      <section className="imp-interlude" aria-label="Our belief">
        <img
          src="/media/hero-hills.jpg"
          alt="Two children walking across a hillside schoolyard at dusk"
          loading="lazy"
        />
        <blockquote className="container">
          <p>Every child deserves the opportunity to learn and grow, regardless of background or geography.</p>
        </blockquote>
      </section>
    </>
  );
}
