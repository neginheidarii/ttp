import { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../lib/hooks.js';

const TOTAL = 10;
const HIT = 7;

// Ten heads drawn from the logo's profile; seven fill with coral one by one as the row scrolls up the screen.
export default function HeadsRow() {
  const ref = useRef(null);
  const reduced = usePrefersReducedMotion();
  const [filled, setFilled] = useState(0);

  useEffect(() => {
    if (reduced) {
      setFilled(HIT);
      return undefined;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const vh = window.innerHeight;
      const top = el.getBoundingClientRect().top;
      const start = vh * 0.9;
      const end = vh * 0.45;
      const progress = Math.min(1, Math.max(0, (start - top) / (start - end)));
      setFilled(Math.round(progress * HIT));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
    };
  }, [reduced]);

  return (
    <div
      ref={ref}
      className="heads"
      role="img"
      aria-label="Ten figures, seven of them highlighted: seven in ten children"
    >
      {Array.from({ length: TOTAL }, (_, i) => (
        <svg key={i} className={`head${i < filled ? ' is-filled' : ''}`} viewBox="0 0 64 80" aria-hidden="true">
          <path d="M4 2H28C47 2 58 13 58 26V36L64 43L58 46V56C58 69 46 78 28 78H4Z" />
          <path className="head__eye" d="M36 37Q41 41 46 37" />
        </svg>
      ))}
    </div>
  );
}
