import { BRAND } from '../../config/brand';
import type { Credits } from '../../data/credits';
import { domainsByDiscipline } from '../../data/domains';

/** The people the site exists because of. They come before any book or paper. */
const INSPIRED_BY: readonly { name: string; url: string; what: string }[] = [
  { name: 'Lauren Tan (poteto)', url: 'https://x.com/poteto', what: 'Told xQc to learn the words game developers use, to be more precise with the AI. That advice is the idea behind this site.' },
  { name: 'xQc', url: 'https://www.twitch.tv/xqc', what: 'Built games with AI live on stream without knowing how to code, and wished for something that would turn rambling into the right terms.' },
  { name: 'Thariq Shihipar', url: 'https://x.com/trq212', what: 'Joined the same call and kept bringing it back to the first question: what are you trying to make?' },
  { name: 'Boris Cherny', url: 'https://borischerny.com/', what: 'Created Claude Code, and shares how he works with it: start with a plan, and give the agent a way to check its own work.' },
];

/** People whose work shaped how the site looks. Not the software it runs on. */
const SITE: readonly { name: string; url: string; by?: string; what: string }[] = [
  { name: 'Easing Graphs', url: 'https://www.easing.dev/', by: 'Alex and Lochie', what: 'Where the idea of one small, plain drawing per term came from.' },
  { name: 'samwho.dev', url: 'https://samwho.dev/', by: 'Sam Rose', what: 'Where the idea of explaining a term with a demo you can play came from.' },
  { name: 'Special Gothic', url: 'https://github.com/AlistairMcCready/Special-Gothic', by: 'The Special Gothic Project Authors', what: 'The typeface. SIL Open Font License.' },
  { name: 'Iosevka', url: 'https://typeof.net/Iosevka/', by: 'Renzhi Li (Belleve Invis)', what: 'The typeface for code. SIL Open Font License.' },
];

export function CreditsPage({ credits }: { credits: Credits }) {
  const topics = domainsByDiscipline().flatMap((g) => g.domains);
  return (
    <article className="credits">
      <header>
        <h1>Credits and thanks</h1>
        <p>The ideas in this dictionary come from people who worked them out, tested them and wrote them down. These are works that teach them well, by topic. Go to them when you want more than a page here can give.</p>
        <p>
          Nobody listed here took part in {BRAND.name} or endorses it. If a credit is wrong or someone is missing, <a href={`${BRAND.repoUrl}/issues`}>please say so on GitHub</a>.
        </p>
      </header>
      <section id="inspired-by" aria-labelledby="c-inspired-by">
        <h2 id="c-inspired-by">Who inspired this</h2>
        <p>
          In December 2026, Lauren Tan and Thariq Shihipar <a href="https://www.youtube.com/watch?v=a-r0b7G6d6I">joined xQc on stream</a> to help him build a game with AI. {BRAND.name} started there.
        </p>
        <ul>
          {INSPIRED_BY.map((p) => (
            <li key={p.url}>
              <a href={p.url}>{p.name}</a>
              <p>{p.what}</p>
            </li>
          ))}
        </ul>
      </section>
      <nav aria-label="Credits by topic">
        <ul className="credits-jump">
          {topics.map((d) => (
            <li key={d.id}>
              <a href={`#${d.id}`}>{d.shortName}</a>
            </li>
          ))}
          <li>
            <a href="#site">This site</a>
          </li>
        </ul>
      </nav>
      {topics.map((d) => (
        <section key={d.id} id={d.id} aria-labelledby={`c-${d.id}`}>
          <h2 id={`c-${d.id}`}>
            <a href={`/domains/${d.id}`}>{d.shortName}</a>
          </h2>
          <ul>
            {credits[d.id].map((c) => (
              <li key={c.url + c.title}>
                <a href={c.url}>{c.title}</a>
                <span>{c.by}</span>
                <p>{c.note}</p>
                <p className="credits-for">For {c.ideas.join('; ')}.</p>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <section id="site" aria-labelledby="c-site">
        <h2 id="c-site">This site</h2>
        <ul>
          {SITE.map((s) => (
            <li key={s.url}>
              <a href={s.url}>{s.name}</a>
              {s.by && <span>{s.by}</span>}
              <p>{s.what}</p>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
