import { Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { useConfig } from '../context/ConfigContext';

export default function WhatsAppButton() {
  const { config } = useConfig();
  const number = (config.whatsappNumber || '').replace(/[^\d]/g, '');
  const message = encodeURIComponent(
    'Hello TeaLeaf! I would like to enquire about your tea and coffee collection.'
  );

  if (number) {
    return (
      <a
        href={`https://wa.me/${number}?text=${message}`}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with TeaLeaf on WhatsApp"
        title="Enquire on WhatsApp"
        className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-xl transition duration-300 hover:scale-105 hover:shadow-2xl focus:outline-none focus:ring-2 focus:ring-gold focus:ring-offset-2"
      >
        <MessageCircle className="h-6 w-6 fill-current" />
      </a>
    );
  }

  return (
    <Link
      to="/contact"
      aria-label="Enquire with TeaLeaf"
      title="Contact & WhatsApp Enquiry"
      className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-forest text-cream shadow-xl ring-2 ring-gold/50 transition duration-300 hover:scale-105 hover:bg-forest-700"
    >
      <MessageCircle className="h-6 w-6" />
    </Link>
  );
}
