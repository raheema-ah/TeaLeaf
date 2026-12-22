import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Logo from '../components/Logo';
import SEO from '../components/SEO';

export default function AdminLoginPage() {
  const { login, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await login(email.trim(), password);
      if (data.user.role !== 'admin') {
        await logout();
        setError('Access denied. This portal is restricted to authorized administrators.');
        return;
      }
      showToast('Welcome to the TeaLeaf Admin Console.');
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SEO title="Admin Sign In" />
      <div className="flex min-h-screen items-center justify-center bg-forest-950 px-4 py-14">
        <div className="w-full max-w-md rounded-3xl border border-gold/25 bg-forest-900 p-8 text-cream shadow-2xl sm:p-10">
          <div className="mb-7 flex flex-col items-center text-center">
            <Logo light />
            <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-gold/15 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-200">
              <ShieldCheck className="h-3.5 w-3.5 text-gold" /> Administrator Access
            </div>
            <h1 className="mt-4 font-serif text-4xl font-medium">Admin Portal</h1>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-red-400/40 bg-red-900/40 px-4 py-3 text-sm text-red-100">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Admin email"
              className="w-full rounded-xl border border-cream/20 bg-forest-950 px-4 py-3 text-sm text-cream placeholder:text-cream/40 focus:border-gold focus:outline-none"
            />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full rounded-xl border border-cream/20 bg-forest-950 px-4 py-3 text-sm text-cream placeholder:text-cream/40 focus:border-gold focus:outline-none"
            />
            <button type="submit" disabled={submitting} className="btn-gold h-12 w-full">
              {submitting ? 'Verifying...' : 'Sign In to Dashboard'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-cream/60">
            <Link to="/" className="hover:text-gold">
              ← Return to TeaLeaf Storefront
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
