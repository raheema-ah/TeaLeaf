import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { JOURNAL_ARTICLES } from '../assets/journalData';
import EmptyState from '../components/EmptyState';
import SEO from '../components/SEO';

export default function JournalArticlePage() {
  const { slug } = useParams();
  const article = JOURNAL_ARTICLES.find((a) => a.slug === slug);

  if (!article) {
    return (
      <div className="container-lux py-20">
        <EmptyState
          title="Article not found"
          description="Return to the Tea & Coffee Journal to browse our brewing guides."
          actionLabel="Back to Journal"
          actionTo="/journal"
        />
      </div>
    );
  }

  return (
    <>
      <SEO title={article.title} description={article.excerpt} image={article.image} />
      <article className="container-lux max-w-3xl py-14">
        <Link
          to="/journal"
          className="mb-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-forest hover:text-gold dark:text-gold-200"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Journal
        </Link>

        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-600 dark:text-gold">
          {article.category} · {article.readTime}
        </p>
        <h1 className="mt-3 font-serif text-4xl font-medium leading-tight text-forest sm:text-5xl dark:text-cream">
          {article.title}
        </h1>
        <p className="mt-4 text-lg text-espresso/75 dark:text-cream/75">{article.excerpt}</p>

        <div className="my-8 overflow-hidden rounded-3xl shadow-card">
          <img src={article.image} alt={article.title} className="w-full object-cover" />
        </div>

        <div className="space-y-8">
          {article.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="font-serif text-3xl font-medium text-forest dark:text-cream">
                {section.heading}
              </h2>
              <p className="mt-2.5 text-base leading-relaxed text-espresso/80 dark:text-cream/80">
                {section.body}
              </p>
            </section>
          ))}
        </div>

        <div className="mt-14 rounded-2xl border border-gold/30 bg-white p-8 text-center dark:bg-forest-900">
          <h3 className="font-serif text-2xl font-medium text-forest dark:text-cream">
            Ready to Brew Your Next Cup?
          </h3>
          <p className="mt-2 text-sm text-espresso/70 dark:text-cream/70">
            Explore our collection of carefully selected teas and coffees.
          </p>
          <Link to="/shop" className="btn-primary mt-5">
            Shop Collection
          </Link>
        </div>
      </article>
    </>
  );
}
