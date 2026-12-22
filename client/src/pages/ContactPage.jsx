import { useState } from 'react';
import { Mail, MessageCircle, Send, Clock } from 'lucide-react';
import api from '../services/api';
import { useConfig } from '../context/ConfigContext';
import { useToast } from '../context/ToastContext';
import SEO from '../components/SEO';

export default function ContactPage() {
  const { config } = useConfig();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/contact', form);
      showToast(data.message);
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappNum = (config.whatsappNumber || '').replace(/[^\d]/g, '');
  const waHref = whatsappNum
    ? `https://wa.me/${whatsappNum}?text=${encodeURIComponent(
        'Hello TeaLeaf! I have an enquiry about your products.'
      )}`
    : '';

  return (
    <>
      <SEO
        title="Contact Us"
        description="Get in touch with TeaLeaf for product enquiries, gifting requests, or order assistance."
      />
      <section className="border-b border-espresso/[0.06] bg-white py-16 text-center dark:border-cream/10 dark:bg-forest-900/60">
        <div className="container-lux">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-gold-600 dark:text-gold">
            Customer Support
          </p>
          <h1 className="mt-3 font-serif text-5xl font-medium text-forest sm:text-6xl dark:text-cream">
            Contact TeaLeaf
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-espresso/70 sm:text-base dark:text-cream/70">
            Have a question about a blend, custom gift box, or an order? Send us a note and we will
            gladly assist you.
          </p>
        </div>
      </section>

      <section className="container-lux py-16">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Info Panel */}
          <div className="space-y-5 lg:col-span-5">
            <div className="card-surface p-7">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-forest text-gold">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-serif text-2xl font-medium text-forest dark:text-cream">
                    Email Support
                  </h2>
                  <p className="mt-1 text-sm text-espresso/70 dark:text-cream/70">
                    {config.supportEmail || 'hello@tealeaf.example'}
                  </p>
                </div>
              </div>
            </div>

            <div className="card-surface p-7">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#25D366] text-white">
                  <MessageCircle className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-serif text-2xl font-medium text-forest dark:text-cream">
                    WhatsApp Enquiry
                  </h2>
                  {waHref ? (
                    <>
                      <p className="mt-1 text-sm text-espresso/70 dark:text-cream/70">
                        Message our team directly to enquire or place an assisted order.
                      </p>
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition hover:brightness-95"
                      >
                        <MessageCircle className="h-4 w-4" /> Start WhatsApp Chat
                      </a>
                    </>
                  ) : (
                    <p className="mt-1 text-sm text-espresso/70 dark:text-cream/70">
                      WhatsApp ordering can be enabled by adding your business number in{' '}
                      <code className="rounded bg-cream px-1.5 py-0.5 text-xs dark:bg-forest-800">
                        Admin Settings
                      </code>{' '}
                      or environment variables. In the meantime, please use the enquiry form.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="card-surface p-7">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gold/20 text-gold-700 dark:text-gold">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-serif text-2xl font-medium text-forest dark:text-cream">
                    Response Hours
                  </h2>
                  <p className="mt-1 text-sm text-espresso/70 dark:text-cream/70">
                    Monday to Saturday, 9:30 AM – 6:30 PM IST.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="card-surface p-7 sm:p-10 lg:col-span-7">
            <h2 className="font-serif text-3xl font-medium text-forest dark:text-cream">
              Send Us a Message
            </h2>
            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-espresso/70 dark:text-cream/75">
                    Name *
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Your full name"
                    className="input-lux"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-espresso/70 dark:text-cream/75">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="input-lux"
                  />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-espresso/70 dark:text-cream/75">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="Optional contact number"
                    className="input-lux"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-espresso/70 dark:text-cream/75">
                    Subject *
                  </label>
                  <input
                    required
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    placeholder="Product enquiry, gifting, order help..."
                    className="input-lux"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-espresso/70 dark:text-cream/75">
                  Message *
                </label>
                <textarea
                  required
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell us how we can help..."
                  className="input-lux"
                />
              </div>

              <button type="submit" disabled={submitting} className="btn-primary w-full sm:w-auto">
                <Send className="h-4 w-4" />
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}
