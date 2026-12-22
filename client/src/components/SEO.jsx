import { useEffect } from 'react';

export default function SEO({
  title,
  description = 'Discover TeaLeaf — carefully selected Indian teas, roasted coffee powders, green & herbal blends, masala chai, and curated gift hampers.',
  image = '/images/hero-plantation.jpg',
  structuredData = null,
}) {
  useEffect(() => {
    const fullTitle = title
      ? `${title} | TeaLeaf`
      : 'TeaLeaf — Nature in Every Sip | Premium Tea & Coffee';
    document.title = fullTitle;

    const setMeta = (selector, attr, value) => {
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement('meta');
        const match = selector.match(/(name|property)="([^"]+)"/);
        if (match) el.setAttribute(match[1], match[2]);
        document.head.appendChild(el);
      }
      el.setAttribute(attr, value);
    };

    setMeta('meta[name="description"]', 'content', description);
    setMeta('meta[property="og:title"]', 'content', fullTitle);
    setMeta('meta[property="og:description"]', 'content', description);
    setMeta('meta[property="og:image"]', 'content', image);

    const scriptId = 'tealeaf-jsonld';
    const existingScript = document.getElementById(scriptId);
    if (existingScript) existingScript.remove();

    if (structuredData) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      script.text = JSON.stringify(structuredData);
      document.head.appendChild(script);
    }

    return () => {
      const s = document.getElementById(scriptId);
      if (s && structuredData) s.remove();
    };
  }, [title, description, image, structuredData]);

  return null;
}
