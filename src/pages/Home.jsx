import { Link } from "react-router-dom";
import { useDonate } from "../components/DonateContext.jsx";
import ChapterMark from "../components/ChapterMark.jsx";
import HeadsRow from "../components/HeadsRow.jsx";
import LoopVideo from "../components/LoopVideo.jsx";
import Newsletter from "../components/Newsletter.jsx";
import { site } from "../content/site.js";
import { useDocumentTitle, useInView } from "../lib/hooks.js";

const BEATS = [
  {
    title: "It changes a child's life.",
    text: "Education empowers children to reach their full potential. Reading is where it starts, and everything else follows from it.",
  },
  {
    title: "Then a whole community.",
    text: "Children who learn go on to contribute to the world around them, and their communities change with them.",
  },
  {
    title: "And it opens doors.",
    text: "With education, we can open doors to brighter futures for children everywhere. That's the work our partners do every day.",
    link: true,
  },
];

const STEPS = [
  {
    title: "Learn",
    text: "Understand learning poverty around the world, and why education changes lives.",
  },
  {
    title: "Meet",
    text: "Get to know the vetted NGOs working on the ground, through their own stories.",
  },
  {
    title: "Give",
    text: "Support their work through one-time gifts, monthly giving, or volunteering your time and skills.",
  },
];

// Home chapters III (partners) and IV (Learn. Meet. Give.) are hidden until their content is ready.
const SHOW_LATER_CHAPTERS = false;

const PURPOSE = [
  {
    title: "Our mission",
    teaser: "Every child's right to free, quality education.",
    body: [
      "We advocate for every child's right to free and qualified education by dismantling barriers in under-served communities, from poverty and child labour to lack of resources and systemic exclusion.",
      "Through community engagement and collaboration, we build platforms that rally support for education as a fundamental right, so every child can reach their full potential.",
    ],
  },
  {
    title: "Goals and objectives",
    teaser: "Raise support and funds for initiatives that work.",
    body: [
      "We gather support and raise funds for initiatives making a tangible difference in education, so they can keep empowering children and communities under strain.",
      "Our initial focus has been Arfak NGO in Tehran, a front-runner in educational advocacy serving children in some of the most challenging socio-economic conditions.",
    ],
  },
];

function Beat({ beat }) {
  const [ref, active] = useInView({
    rootMargin: "-35% 0px -35% 0px",
    threshold: 0,
    once: false,
  });
  return (
    <div ref={ref} className={`beat${active ? " is-active" : ""}`}>
      <h3 className="beat__title">{beat.title}</h3>
      <p>{beat.text}</p>
      {beat.link && (
        <Link to="/impact" className="text-link text-link--light">
          See our impact
        </Link>
      )}
    </div>
  );
}

export default function Home() {
  useDocumentTitle();
  const { openDonate } = useDonate();
  const [storyRef, storyIn] = useInView({ threshold: 0.2 });

  return (
    <>
      <section className="hero" aria-label="Introduction">
        <img
          className="hero__img"
          src="/media/hero-hills.jpg"
          alt="Two children running along a dirt path in the hills at dusk"
        />
        <div className="hero__shade" />
        <div className="container hero__copy">
          <h1 className="hero__title">
            Every child should be able to read this sentence.
          </h1>
          <p className="hero__lede">
            {site.tagline}. We amplify grassroots education efforts and connect
            them to the partners, volunteers and resources they need to grow.
          </p>
          <div className="hero__actions">
            <button
              type="button"
              className="btn btn--coral btn--lg"
              onClick={() => openDonate()}
            >
              Donate
            </button>
            <a href="#story" className="btn btn--ghost-light btn--lg">
              Read the story
            </a>
          </div>
        </div>
      </section>

      <section
        id="story"
        className="section section--mist story-section"
        aria-labelledby="story-title"
      >
        <div
          ref={storyRef}
          className={`container story${storyIn ? " is-in" : ""}`}
        >
          <div className="story__copy">
            <span className="story__kicker">Who we are</span>
            <h2 id="story-title" className="display-2">
              Our story
            </h2>
            <p className="story__lead">
              A Toronto nonprofit of young people sharing the stories of local
              NGOs, and connecting them to the <em>support they need</em>.
            </p>
            <div className="story__list">
              {PURPOSE.map((item, i) => (
                <details key={item.title} className="story__item">
                  <summary>
                    <span className="story__num">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="story__head">
                      <span className="story__title">{item.title}</span>
                      <span className="story__teaser">{item.teaser}</span>
                    </span>
                  </summary>
                  <div className="story__body">
                    {item.body.map((text) => (
                      <p key={text}>{text}</p>
                    ))}
                  </div>
                </details>
              ))}
            </div>
          </div>
          <figure className="story__collage">
            <img
              className="story__main"
              src="/media/girl-pink.jpg"
              alt="A girl in a pink headscarf smiling, seen through the frame of a reed hut"
              loading="lazy"
            />
            <img
              className="story__inset"
              src="/media/tree-gathering.jpg"
              alt="Students lined up beneath a large tree with their teachers"
              loading="lazy"
            />
            <figcaption className="story__badge">
              <strong>2023</strong>
              <span>Founded in Toronto</span>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="section problem" aria-labelledby="problem-title">
        <div className="container problem__grid">
          <div>
            <ChapterMark numeral="I">The problem</ChapterMark>
            <h2 id="problem-title" className="display-2">
              Seven in ten can't.
            </h2>
            <p className="lede">
              In low- and middle-income countries, about 70% of 10-year-olds
              can't read and understand a simple text. It's called learning
              poverty.
            </p>
            <p className="lede">
              The number reflects two gaps at once: children who can't get to a
              classroom, and classrooms that can't teach the children who do.
            </p>
            <HeadsRow />
            <p className="source">
              Each figure stands for one in ten children aged 10 in low- and
              middle-income countries. Source: {site.statSource}.
            </p>
          </div>
          <figure className="problem__figure">
            <img
              src="/media/desks.jpg"
              alt="Broken desks and chairs piled up in an empty classroom"
              loading="lazy"
            />
            <figcaption>
              Where schools do exist, many lack the basics children need to
              learn.
            </figcaption>
          </figure>
        </div>
      </section>

      <section
        className="section section--navy why"
        aria-labelledby="why-title"
      >
        <div className="container">
          <ChapterMark numeral="II" tone="dark">
            Why education
          </ChapterMark>
          <h2 id="why-title" className="display-2 why__title">
            Education opens every other door.
          </h2>
          <div className="why__grid">
            <div className="why__media">
              <LoopVideo
                src="/media/dance-loop.mp4"
                poster="/media/dance-poster.jpg"
                label="Children dancing together in a schoolyard"
                className="why__video"
              />
            </div>
            <div className="why__beats">
              {BEATS.map((b) => (
                <Beat key={b.title} beat={b} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="interlude" aria-label="Inside a classroom">
        <div className="interlude__media">
          <LoopVideo
            src="/media/window-loop.mp4"
            poster="/media/window-poster.jpg"
            label="Children in a classroom, seen through a broken window"
            className="interlude__video"
          />
        </div>
        <div className="container interlude__copy">
          <p>The people closing this gap are already there.</p>
        </div>
      </section>

      {SHOW_LATER_CHAPTERS && (
        <>
          <section
            id="partners"
            className="section partners"
            aria-labelledby="partners-title"
          >
            <div className="container">
              <div className="partners__head">
                <div>
                  <ChapterMark numeral="III">
                    How we choose partners
                  </ChapterMark>
                  <h2 id="partners-title" className="display-3">
                    Local organisations, carefully vetted.
                  </h2>
                </div>
                <div className="partners__intro">
                  <p className="lede">
                    We seek out NGOs already working to end learning poverty.
                    Each one goes through our vetting process before we tell its
                    story across our platform: film, social media, events and
                    this site.
                  </p>
                  <Link to="/donate#faq" className="text-link">
                    How we choose partners
                  </Link>
                </div>
              </div>
            </div>
          </section>

          <section
            id="impact"
            className="section section--mist"
            aria-labelledby="impact-title"
          >
            <div className="container">
              <ChapterMark numeral="IV" tone="mist">
                The real impact
              </ChapterMark>
              <h2 id="impact-title" className="display-2">
                Learn. Meet. Give.
              </h2>
              <p className="lede">
                Our platform turns awareness into action. Here's how it works.
              </p>
              <ol className="steps">
                {STEPS.map((s, i) => (
                  <li key={s.title}>
                    <span className="steps__num">Step {i + 1}</span>
                    <h3 className="steps__title">{s.title}</h3>
                    <p>{s.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        </>
      )}

      <Newsletter />
    </>
  );
}
