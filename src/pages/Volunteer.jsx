import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { postJSON } from '../lib/api.js';
import { isEmail } from '../lib/validate.js';
import { useDocumentTitle, usePrefersReducedMotion } from '../lib/hooks.js';
import { CheckIcon, PauseIcon, PlayIcon } from '../components/Icons.jsx';
import { site } from '../content/site.js';

const ROLES = [
  {
    title: 'Events',
    text: 'Set up, host and run our gatherings.',
    tasks: ['Welcome guests and guide them through exhibitions', 'Help with set-up, logistics and on-the-day support'],
    image: '/media/events/gala2-stage.jpg',
    alt: 'A crowd facing musicians beneath draped fabric',
    services: ['Event support'],
  },
  {
    title: 'Creative',
    text: 'Photography, video, design and writing.',
    tasks: ['Capture our events and the stories behind them', 'Design materials and write for our channels'],
    image: '/media/events/soiree-art.jpg',
    alt: "A guest looking up at children's drawings on a gallery wall",
    services: ['Photography and video', 'Design', 'Writing and translation'],
  },
  {
    title: 'Outreach',
    text: 'Social media, advocacy and community building.',
    tasks: ['Share our work with new communities', 'Grow conversations about learning poverty'],
    image: '/media/tree-gathering.jpg',
    alt: 'Students lined up beneath a large tree with their teachers',
    services: ['Social media'],
  },
  {
    title: 'Fundraising',
    text: 'Sponsorships, campaigns and partnerships.',
    tasks: ['Connect us with sponsors and partners', 'Help plan campaigns that fund new schools'],
    image: '/media/events/gala2-crowd.jpg',
    alt: 'Guests singing with their hands in the air',
    services: ['Fundraising'],
  },
];

const SERVICES = [
  'Event support',
  'Photography and video',
  'Design',
  'Social media',
  'Writing and translation',
  'Fundraising',
  'Tutoring and education',
  'Web and tech',
];
const TIMES = ['Weekdays', 'Weekday evenings', 'Weekends'];
const COMMITMENT = ['A few hours a month', 'A few hours a week', 'Just for events'];
const EMPTY = {
  name: '',
  email: '',
  city: '',
  services: [],
  times: [],
  commitment: '',
  notes: '',
  optIn: true,
  company: '',
};

function Hero() {
  const ref = useRef(null);
  const reduced = usePrefersReducedMotion();
  const [playing, setPlaying] = useState(!reduced);

  useEffect(() => {
    if (reduced) setPlaying(false);
  }, [reduced]);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.muted = true;
    if (playing) video.play()?.catch(() => setPlaying(false));
    else video.pause();
  }, [playing]);

  return (
    <section className="vhero" aria-labelledby="vol-title">
      <video
        ref={ref}
        className="vhero__video"
        src="/media/volunteer-hero.mp4"
        poster="/media/volunteer-hero.jpg"
        muted
        loop
        playsInline
        preload="auto"
        aria-label="Volunteers playing a circle game with children beneath a large tree"
      />
      <div className="container vhero__copy">
        <p className="vhero__kicker">Volunteer with The TEACH Project</p>
        <h1 id="vol-title" className="vhero__title">
          <span>Lend your time.</span>
          <span>Open a door to learning.</span>
        </h1>
        <p className="vhero__lede">
          Give your time and skills to help more people understand learning poverty, and act on it.
        </p>
        <div className="vhero__actions">
          <a href="#apply" className="btn btn--coral btn--lg">
            Apply to volunteer
          </a>
          <a href="#roles" className="vhero__link">
            Explore the roles
          </a>
        </div>
      </div>
      <button
        type="button"
        className="vhero__toggle"
        onClick={() => setPlaying((p) => !p)}
        aria-label={playing ? 'Pause background video' : 'Play background video'}
      >
        {playing ? <PauseIcon /> : <PlayIcon />}
      </button>
    </section>
  );
}

function Roles({ chosen, onChoose }) {
  const [open, setOpen] = useState(0);
  return (
    <section id="roles" className="section vroles" aria-labelledby="roles-title">
      <div className="container">
        <div className="vsection-head">
          <p className="vkicker">Ways to help</p>
          <h2 id="roles-title" className="display-2">
            Find your role
          </h2>
          <p className="lede">Choose what suits you and we'll add it to your application below.</p>
        </div>
        <div className="vroles__panels">
          {ROLES.map((r, i) => {
            const added = r.services.every((s) => chosen.includes(s));
            return (
              <article key={r.title} className={`vrole${open === i ? ' is-open' : ''}`} onMouseEnter={() => setOpen(i)}>
                <img src={r.image} alt={r.alt} loading="lazy" />
                <button
                  type="button"
                  className="vrole__head"
                  aria-expanded={open === i}
                  aria-controls={`role-${i}`}
                  onClick={() => setOpen(i)}
                >
                  <span className="vrole__num">0{i + 1}</span>
                  <span className="vrole__title">{r.title}</span>
                  <span className="vrole__text">{r.text}</span>
                </button>
                <div id={`role-${i}`} className="vrole__body">
                  <div>
                    <ul>
                      {r.tasks.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      className={`vrole__add${added ? ' is-added' : ''}`}
                      onClick={() => onChoose(r)}
                      aria-pressed={added}
                    >
                      {added ? (
                        <>
                          <CheckIcon /> Added to your application
                        </>
                      ) : (
                        "I'm interested"
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default function Volunteer() {
  useDocumentTitle('Volunteer');
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState('form');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
    setError('');
  };
  const toggle = (key, value) => () => {
    setForm((f) => ({ ...f, [key]: f[key].includes(value) ? f[key].filter((x) => x !== value) : [...f[key], value] }));
    setError('');
  };
  const chooseRole = (role) => {
    setForm((f) => {
      const has = role.services.every((s) => f.services.includes(s));
      const services = has
        ? f.services.filter((s) => !role.services.includes(s))
        : [...new Set([...f.services, ...role.services])];
      return { ...f, services };
    });
    setError('');
  };

  async function submit(e) {
    e.preventDefault();
    const problem = !form.name.trim()
      ? 'Enter your full name.'
      : !isEmail(form.email)
        ? 'Enter an email address like name@example.com.'
        : form.services.length === 0
          ? "Choose at least one way you'd like to help."
          : '';
    if (problem) {
      setError(problem);
      return;
    }
    setError('');
    setLoading(true);
    try {
      const data = await postJSON('/api/volunteer', form);
      setStatus(data.demo ? 'demo' : 'sent');
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }

  const firstName = form.name.trim().split(/\s+/)[0] || 'friend';

  return (
    <>
      <Hero />
      <Roles chosen={form.services} onChoose={chooseRole} />

      <section id="apply" className="section vapply" aria-labelledby="apply-title">
        <div className="container apply">
          <div className="apply__intro vapply__intro">
            <p className="vkicker">Join the team</p>
            <h2 id="apply-title" className="display-2">
              Apply to volunteer
            </h2>
            <p className="lede">It takes about three minutes. Tell us what you're good at and when you're free.</p>
            <p className="vapply__contact">
              Questions? <a href={`mailto:${site.email}`}>{site.email}</a>
            </p>
          </div>

          <div className="panel vapply__panel">
            {status === 'form' ? (
              <form className="apply__form" onSubmit={submit} noValidate>
                <div className="field-row">
                  <label className="field">
                    <span className="field-label">Full name</span>
                    <input type="text" autoComplete="name" value={form.name} onChange={set('name')} />
                  </label>
                  <label className="field">
                    <span className="field-label">Email</span>
                    <input type="email" autoComplete="email" value={form.email} onChange={set('email')} />
                  </label>
                  <label className="field">
                    <span className="field-label">City</span>
                    <input type="text" autoComplete="address-level2" value={form.city} onChange={set('city')} />
                  </label>
                </div>

                <fieldset className="field-group">
                  <legend className="field-legend">How would you like to help?</legend>
                  <p className="hint">Choose all that apply.</p>
                  <div className="chips">
                    {SERVICES.map((s) => (
                      <label key={s} className={`chip chip--check${form.services.includes(s) ? ' is-on' : ''}`}>
                        <input type="checkbox" checked={form.services.includes(s)} onChange={toggle('services', s)} />
                        <span>{s}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="field-group">
                  <legend className="field-legend">When are you available?</legend>
                  <div className="chips">
                    {TIMES.map((t) => (
                      <label key={t} className={`chip chip--check${form.times.includes(t) ? ' is-on' : ''}`}>
                        <input type="checkbox" checked={form.times.includes(t)} onChange={toggle('times', t)} />
                        <span>{t}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <fieldset className="field-group">
                  <legend className="field-legend">How much time can you give?</legend>
                  <div className="segmented segmented--3">
                    {COMMITMENT.map((c) => (
                      <label key={c} className={form.commitment === c ? 'is-on' : ''}>
                        <input
                          type="radio"
                          name="commitment"
                          value={c}
                          checked={form.commitment === c}
                          onChange={set('commitment')}
                        />
                        <span>{c}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <label className="field">
                  <span className="field-legend">Anything else we should know?</span>
                  <textarea
                    rows={4}
                    value={form.notes}
                    onChange={set('notes')}
                    placeholder="Languages you speak, past volunteering, ideas you'd like to bring"
                  />
                </label>

                <label className="check">
                  <input type="checkbox" checked={form.optIn} onChange={set('optIn')} />
                  <span>Email me about new volunteer opportunities</span>
                </label>
                <input
                  className="hp"
                  type="text"
                  name="company"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  value={form.company}
                  onChange={set('company')}
                />

                {error && (
                  <p className="form-error" role="alert">
                    {error}
                  </p>
                )}
                <button type="submit" className="btn btn--coral btn--lg" disabled={loading}>
                  {loading ? 'Sending…' : 'Send application'}
                </button>
              </form>
            ) : (
              <div className="form-done" role="status">
                <span className="form-done__icon">
                  <CheckIcon />
                </span>
                <h3 className="form-done__title">
                  {status === 'sent' ? `Thanks, ${firstName}.` : "Applications aren't connected yet"}
                </h3>
                <p>
                  {status === 'sent'
                    ? `We've got your application and will email ${form.email.trim()} about next steps.`
                    : `This site is running in demo mode, so your application wasn't sent. Email ${site.email}.`}
                </p>
                <div className="form-done__actions">
                  <Link to="/events" className="btn btn--navy">
                    See upcoming events
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
