import { Link } from 'react-router-dom';
import { Mail, MapPin, MessageCircle, Instagram, Facebook, Youtube } from 'lucide-react';
import Logo from './Logo';
import { useConfig } from '../context/ConfigContext';

export default function Footer() {
  const { config } = useConfig();

  return (
    <footer className="border-t border-gold/20 bg-forest-900 text-cream/85">
      <div className="container-lux py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Logo light />
            <p className="max-w-xs text-sm leading-relaxed text-cream/70">
              Celebrating the simple pleasure of a perfect cup. Carefully selected teas,
              roasted coffees, and thoughtful gift hampers crafted for everyday warmth.
            </p>
            <div className="flex items-center gap-3 pt-2">
              {[
                { Icon: Instagram, label: 'Instagram', href: '#!' },
                { Icon: Facebook, label: 'Facebook', href: '#!' },
                { Icon: Youtube, label: 'YouTube', href: '#!' },
              ].map(({ Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  onClick={(e) => e.preventDefault()}
                  aria-label={`TeaLeaf on ${label}`}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-cream/20 text-cream/75 transition hover:border-gold hover:text-gold"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Shop Links */}
          <div>
            <h3 className="mb-4 font-serif text-xl font-medium text-cream">Shop</h3>
            <ul className="space-y-2.5 text-sm text-cream/70">
              <li><Link to="/shop?category=tea" className="transition hover:text-gold">Tea Powder & Black Tea</Link></li>
              <li><Link to="/shop?category=coffee" className="transition hover:text-gold">Coffee Powder & Instant</Link></li>
              <li><Link to="/shop?category=green-tea" className="transition hover:text-gold">Green Tea</Link></li>
              <li><Link to="/shop?category=herbal-tea" className="transition hover:text-gold">Herbal Tea</Link></li>
              <li><Link to="/shop?category=masala-tea" className="transition hover:text-gold">Masala & Cardamom Tea</Link></li>
              <li><Link to="/gifting" className="transition hover:text-gold">Gift Hampers & Combos</Link></li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="mb-4 font-serif text-xl font-medium text-cream">Customer Service</h3>
            <ul className="space-y-2.5 text-sm text-cream/70">
              <li><Link to="/account" className="transition hover:text-gold">My Account</Link></li>
              <li><Link to="/orders" className="transition hover:text-gold">Track Orders</Link></li>
              <li><Link to="/wishlist" className="transition hover:text-gold">Wishlist</Link></li>
              <li><Link to="/journal" className="transition hover:text-gold">Tea & Coffee Journal</Link></li>
              <li><Link to="/about" className="transition hover:text-gold">Our Story</Link></li>
              <li><Link to="/contact" className="transition hover:text-gold">Contact Support</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-4 font-serif text-xl font-medium text-cream">Get in Touch</h3>
            <ul className="space-y-3 text-sm text-cream/70">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <a
                  href={`mailto:${config.supportEmail || 'hello@tealeaf.example'}`}
                  className="transition hover:text-gold break-all"
                >
                  {config.supportEmail || 'hello@tealeaf.example'}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>TeaLeaf Storefront, India</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                {config.whatsappNumber ? (
                  <a
                    href={`https://wa.me/${config.whatsappNumber}`}
                    target="_blank"
                    rel="noreferrer"
                    className="transition hover:text-gold"
                  >
                    Chat on WhatsApp
                  </a>
                ) : (
                  <Link to="/contact" className="transition hover:text-gold">
                    Send an Enquiry
                  </Link>
                )}
              </li>
            </ul>
            <p className="mt-5 text-xs text-cream/50">
              Free shipping on orders above ₹{config.freeShippingThreshold}.
            </p>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-cream/10 pt-8 text-xs text-cream/60 md:flex-row">
          <p>© {new Date().getFullYear()} TeaLeaf. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Link to="/policies/privacy" className="transition hover:text-gold">Privacy Policy</Link>
            <Link to="/policies/terms" className="transition hover:text-gold">Terms & Conditions</Link>
            <Link to="/policies/refund" className="transition hover:text-gold">Refund Policy</Link>
            <Link to="/policies/shipping" className="transition hover:text-gold">Shipping Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
