import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import SEO from '../components/SEO';

export default function ForgotPasswordPage() {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [responseMsg, setResponseMsg] = useState('');
  const [devToken, setDevToken] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setResponseMsg('');
    setDevToken('');
    try {
      const { data } = await api.post('/auth/forgot-password', { email: email.trim() });
      setResponseMsg(data.message);
      if (data.devResetToken) setDevToken(data.devResetToken);
      showToast('Request received.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SEO title="Forgot Password" />
      <div className="container-lux flex min-h-[70vh] items-center justify-center py-14">
        <div className="card-surface w-full max-w-md p-8 sm:p-10">
          <h1 className="font-serif text-4xl font-medium text-forest dark:text-cream">
            Reset Password
          </h1>
          <p className="mt-2 text-sm text-espresso/70 dark:text-cream/70">
            Enter the email address associated with your account and we will help you reset your
            password.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="input-lux"
            />
            <button type="submit" disabled={submitting} className="btn-primary h-12 w-full">
              {submitting ? 'Sending...' : 'Request Reset Link'}
            </button>
          </form>

          {responseMsg && (
            <div className="mt-6 rounded-xl border border-forest/20 bg-forest/5 p-4 text-sm text-espresso/85 dark:border-gold/30 dark:bg-gold/10 dark:text-cream">
              <p>{responseMsg}</p>
              {devToken && (
                <div className="mt-3 border-t border-forest/15 pt-3 text-xs">
                  <p className="font-semibold text-forest dark:text-gold">
                    Development Reset Link:
                  </p>
                  <Link
                    to={`/reset-password/${devToken}`}
                    className="mt-1 inline-block break-all underline"
                  >
                    Continue to reset password →
                  </Link>
                </div>
              )}
            </div>
          )}

          <p className="mt-6 text-center text-sm">
            <Link to="/login" className="font-semibold text-forest hover:text-gold dark:text-gold-200">
              ← Back to Sign In
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
