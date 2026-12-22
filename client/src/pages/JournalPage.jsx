import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { JOURNAL_ARTICLES } from '../assets/journalData';
import SEO from '../components/SEO';

export default function JournalPage() {
  return (
    <>
      <SEO
        title="Tea & Coffee Journal"
        description="Brewing guides, tasting reflections, and simple ways to enjoy better tea and coffee every day."
      />
      <section className="border-b border-espresso/[0.06] bg-white py-16 text-center dark:border-cream/10 dark:bg-forest-900/60">
        <div className="container-lux">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold-600 dark:text-gold">
            Stories &amp; Guides
          </p>
          <h1 className="mt-3 font-serif text-5xl font-medium text-forest sm:text-6xl dark:text-cream">
            Tea &amp; Coffee Journal
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-espresso/70 sm:text-base dark:text-cream/70">
            Practical brewing notes and thoughtful reads to help you get the most from every cup.
          </p>
        </div>
      </section>

      <section className="container-lux py-16">
        <div className="grid gap-8 md:grid-cols-3">
          {JOURNAL_ARTICLES.map((article) => (
            <Link
              key={article.slug}
              to={`/journal/${article.slug}`}
              className="group card-surface flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-soft"
            >
              <div className="aspect-[16/10] overflow-hidden bg-cream-200">
                <img
                  src={article.image}
                  alt={article.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold-600 dark:text-gold">
                  {article.category} · {article.readTime}
                </span>
                <h2 className="mt-2 font-serif text-2xl font-semibold text-forest dark:text-cream">
                  {article.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-espresso/70 dark:text-cream/70">
                  {article.excerpt}
                </p>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-xs font-semibold uppercase tracking-[0.14em] text-forest dark:text-gold">
                  Read Article <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
