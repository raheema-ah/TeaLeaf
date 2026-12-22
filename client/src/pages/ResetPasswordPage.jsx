import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../context/ToastContext';
import SEO from '../components/SEO';

export default function ResetPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 8) {
      showToast('Password must be at least 8 characters.', 'error');
      return;
    }
    if (password !== confirm) {
      showToast('Passwords do not match.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const { data } = await api.post(`/auth/reset-password/${token}`, { password });
      showToast(data.message);
      navigate('/login');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SEO title="Choose New Password" />
      <div className="container-lux flex min-h-[70vh] items-center justify-center py-14">
        <div className="card-surface w-full max-w-md p-8 sm:p-10">
          <h1 className="font-serif text-4xl font-medium text-forest dark:text-cream">
            New Password
          </h1>
          <p className="mt-2 text-sm text-espresso/70 dark:text-cream/70">
            Enter a strong new password (minimum 8 characters) for your TeaLeaf account.
          </p>
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="New password"
              className="input-lux"
            />
            <input
              type="password"
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Confirm new password"
              className="input-lux"
            />
            <button type="submit" disabled={submitting} className="btn-primary h-12 w-full">
              {submitting ? 'Updating...' : 'Reset Password'}
            </button>
          </form>
          <p className="mt-5 text-center text-sm">
            <Link to="/login" className="text-forest underline dark:text-gold">
              Back to Sign In
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
