import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Logo from '../components/Logo';
import SEO from '../components/SEO';

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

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
      showToast(`Welcome back, ${data.user.name}!`);
      if (data.user.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate(from, { replace: true });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SEO title="Sign In" />
      <div className="container-lux flex min-h-[75vh] items-center justify-center py-14">
        <div className="card-surface w-full max-w-md p-8 sm:p-10">
          <div className="mb-7 flex flex-col items-center text-center">
            <Logo />
            <h1 className="mt-6 font-serif text-4xl font-medium text-forest dark:text-cream">
              Welcome Back
            </h1>
            <p className="mt-1.5 text-sm text-espresso/65 dark:text-cream/70">
              Sign in to access your TeaLeaf orders, cart, and wishlist.
            </p>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-espresso/70 dark:text-cream/75">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-lux"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-semibold uppercase tracking-wider text-espresso/70 dark:text-cream/75">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-forest hover:text-gold dark:text-gold-200"
                >
                  Forgot password?
                </Link>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="input-lux"
              />
            </div>

            <button type="submit" disabled={submitting} className="btn-primary h-12 w-full">
              {submitting ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-espresso/70 dark:text-cream/70">
            New to TeaLeaf?{' '}
            <Link to="/register" className="font-semibold text-forest underline dark:text-gold">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
