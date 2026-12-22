import { useParams } from 'react-router-dom';
import SEO from '../components/SEO';

const POLICIES = {
  privacy: {
    title: 'Privacy Policy',
    body: [
      'TeaLeaf collects only the details needed to process orders, maintain your account, respond to enquiries, and deliver newsletters you choose to subscribe to.',
      'Passwords are stored securely using bcrypt hashing and are never kept in plain text. Payment card or UPI credentials are handled directly by the configured payment gateway rather than stored on our servers.',
      'This template policy should be reviewed and tailored to your registered business details before launching live sales.',
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    body: [
      'All product prices shown during development are demonstration values in Indian Rupees (INR) and should be verified by the store administrator prior to live operation.',
      'Orders are subject to stock availability and backend verification of pricing and payment status.',
      'By using this website, you agree to provide accurate delivery and contact information when placing an order.',
    ],
  },
  refund: {
    title: 'Refund Policy',
    body: [
      'If an order arrives damaged or incorrect, please contact our support team within 48 hours of delivery with your order number and photos of the package.',
      'Approved refunds for prepaid orders are issued back to the original payment method through the payment gateway provider.',
      'Opened consumable packs cannot normally be returned unless damaged in transit or sent in error.',
    ],
  },
  shipping: {
    title: 'Shipping Policy',
    body: [
      'Orders are typically packed and dispatched within 1–2 business days after confirmation.',
      'Shipping charges and free-shipping thresholds are displayed clearly at checkout and can be configured by the administrator in store settings.',
      'Once shipped, order statuses are updated inside your TeaLeaf account order history.',
    ],
  },
};

export default function PolicyPage() {
  const { type } = useParams();
  const policy = POLICIES[type] || POLICIES.privacy;

  return (
    <>
      <SEO title={policy.title} description={policy.body[0]} />
      <section className="container-lux max-w-3xl py-16">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold-600 dark:text-gold">
          TeaLeaf Policies
        </p>
        <h1 className="mt-2 font-serif text-5xl font-medium text-forest dark:text-cream">
          {policy.title}
        </h1>
        <div className="card-surface mt-8 space-y-5 p-8">
          {policy.body.map((paragraph, i) => (
            <p key={i} className="text-sm leading-relaxed text-espresso/80 sm:text-base dark:text-cream/80">
              {paragraph}
            </p>
          ))}
        </div>
      </section>
    </>
  );
}
