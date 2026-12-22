import { Link } from 'react-router-dom';
import SEO from '../components/SEO';

export default function AboutPage() {
  return (
    <>
      <SEO
        title="Our Story"
        description="Learn about TeaLeaf — celebrating the simple pleasure of carefully selected teas and roasted coffees."
      />
      <section className="border-b border-espresso/[0.06] bg-white py-20 dark:border-cream/10 dark:bg-forest-900/60">
        <div className="container-lux grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold-600 dark:text-gold">
              Our Story
            </p>
            <h1 className="mt-3 font-serif text-5xl font-medium leading-tight text-forest sm:text-6xl dark:text-cream">
              Nature in Every Sip.
            </h1>
            <p className="mt-6 text-base leading-relaxed text-espresso/80 dark:text-cream/80">
              TeaLeaf began with a simple idea: the everyday cup of tea or coffee deserves the same
              care, calm, and attention as any cherished ritual. Whether it is brisk Assam tea at
              sunrise, aromatic masala chai on a rainy afternoon, or freshly brewed coffee before
              work begins, warmth brings people together.
            </p>
            <p className="mt-4 text-base leading-relaxed text-espresso/80 dark:text-cream/80">
              We focus on balanced flavours, clean packaging designed to keep aromas intact, and a
              thoughtful online shopping experience that feels as welcoming as pouring a cup for a
              friend.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/shop" className="btn-primary">
                Explore Collection
              </Link>
              <Link to="/contact" className="btn-outline">
                Get in Touch
              </Link>
            </div>
          </div>
          <div className="overflow-hidden rounded-3xl shadow-soft">
            <img
              src="/images/herbal-tea.jpg"
              alt="Herbal green tea botanical blend"
              className="w-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="container-lux py-20">
        <div className="grid gap-8 md:grid-cols-3">
          {[
            {
              title: 'Simple Craft',
              text: 'Thoughtfully balanced tea blends and coffee roasts with clear preparation notes so every cup shines at home.',
            },
            {
              title: 'Warm Gifting',
              text: 'From festive hampers to everyday duo packs, our gift boxes make sharing good taste effortless.',
            },
            {
              title: 'Honest Service',
              text: 'Clear INR pricing, straightforward order tracking, and accessible customer support whenever you need a hand.',
            },
          ].map((item) => (
            <div key={item.title} className="card-surface p-8">
              <h2 className="font-serif text-3xl font-medium text-forest dark:text-cream">
                {item.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-espresso/75 dark:text-cream/75">
                {item.text}
              </p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
