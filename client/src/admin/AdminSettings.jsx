import { useEffect, useState } from 'react';
import { Save, MessageSquare } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import { useConfig } from '../context/ConfigContext';
import SEO from '../components/SEO';

export default function AdminSettings() {
  const { showToast } = useToast();
  const { refreshConfig } = useConfig();
  const [settings, setSettings] = useState({
    whatsappNumber: '',
    supportEmail: '',
    freeShippingThreshold: 499,
    standardShippingCharge: 49,
  });
  const [enquiries, setEnquiries] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/admin/settings'), api.get('/admin/enquiries')])
      .then(([setRes, enqRes]) => {
        if (setRes.data.settings) setSettings(setRes.data.settings);
        setEnquiries(enqRes.data.enquiries || []);
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/admin/settings', settings);
      await refreshConfig();
      showToast('Store settings saved.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <SEO title="Settings & Enquiries" />
      <div className="space-y-8">
        <div>
          <h1 className="font-serif text-4xl font-medium text-forest dark:text-cream">
            Settings &amp; Enquiries
          </h1>
          <p className="mt-1 text-sm text-espresso/65 dark:text-cream/70">
            Configure WhatsApp ordering, support contact details, and shipping rules.
          </p>
        </div>

        <form onSubmit={handleSave} className="card-surface max-w-2xl space-y-5 p-6 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider">
                WhatsApp Number (digits only)
              </label>
              <input
                value={settings.whatsappNumber}
                onChange={(e) => setSettings({ ...settings, whatsappNumber: e.target.value })}
                placeholder="e.g. 91XXXXXXXXXX"
                className="input-lux"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider">
                Support Email
              </label>
              <input
                type="email"
                value={settings.supportEmail}
                onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                placeholder="support@yourdomain.com"
                className="input-lux"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider">
                Free Shipping Threshold (₹)
              </label>
              <input
                type="number"
                min="0"
                value={settings.freeShippingThreshold}
                onChange={(e) =>
                  setSettings({ ...settings, freeShippingThreshold: Number(e.target.value) })
                }
                className="input-lux"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider">
                Standard Shipping Charge (₹)
              </label>
              <input
                type="number"
                min="0"
                value={settings.standardShippingCharge}
                onChange={(e) =>
                  setSettings({ ...settings, standardShippingCharge: Number(e.target.value) })
                }
                className="input-lux"
              />
            </div>
          </div>

          <button type="submit" disabled={saving} className="btn-primary">
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Store Settings'}
          </button>
        </form>

        <div className="card-surface p-6 sm:p-8">
          <h2 className="flex items-center gap-2 font-serif text-2xl font-medium text-forest dark:text-cream">
            <MessageSquare className="h-5 w-5 text-gold" /> Customer Enquiries ({enquiries.length})
          </h2>
          {enquiries.length === 0 ? (
            <p className="mt-4 text-sm text-espresso/60">No contact enquiries submitted yet.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {enquiries.map((q) => (
                <div key={q._id} className="rounded-2xl border border-espresso/10 p-4 dark:border-cream/10">
                  <div className="flex flex-wrap justify-between gap-2">
                    <p className="font-semibold text-forest dark:text-cream">{q.subject}</p>
                    <span className="text-xs text-espresso/55">
                      {new Date(q.createdAt).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-espresso/65 dark:text-cream/65">
                    {q.name} · {q.email} {q.phone ? `· ${q.phone}` : ''}
                  </p>
                  <p className="mt-2 text-sm text-espresso/85 dark:text-cream/85">{q.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
