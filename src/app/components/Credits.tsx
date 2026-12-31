import { BRAND } from '../../config/brand';
import type { Credits } from '../../data/credits';
import { domainsByDiscipline } from '../../data/domains';

/** What the site itself is made with, and whose work its look was learned from. */
const SITE: readonly { name: string; url: string; by?: string; what: string }[] = [
  { name: 'Easing Graphs', url: 'https://www.easing.dev/', by: 'Alex and Lochie', what: 'Where the idea of one small, plain drawing per term came from.' },
  { name: 'samwho.dev', url: 'https://samwho.dev/', by: 'Sam Rose', what: 'Where the idea of explaining a term with a demo you can play came from.' },
  { name: 'Special Gothic', url: 'https://github.com/AlistairMcCready/Special-Gothic', by: 'The Special Gothic Project Authors', what: 'The typeface. SIL Open Font License.' },
  { name: 'Iosevka', url: 'https://typeof.net/Iosevka/', by: 'Renzhi Li (Belleve Invis)', what: 'The typeface for code. SIL Open Font License.' },
  { name: 'React', url: 'https://react.dev/', what: 'Draws the pages.' },
  { name: 'Cloudflare Workers', url: 'https://workers.cloudflare.com/', what: 'Serves the site and the lookup your agent uses.' },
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
