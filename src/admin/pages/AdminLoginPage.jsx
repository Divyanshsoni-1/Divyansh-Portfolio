import { useEffect, useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AdminRouteFallback from '../components/AdminRouteFallback';
import '../styles/AdminShared.css';
import './AdminLoginPage.css';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AdminLoginPage() {
  const { isAuthenticated, isChecking, login, authNotice, clearAuthNotice } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState({ email: '', password: '' });

  const redirectNotice = location.state?.notice || authNotice;
  const targetPath = location.state?.from?.startsWith('/admin/')
    ? location.state.from
    : '/admin/dashboard';

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  if (isChecking) {
    return <AdminRouteFallback label="Checking active admin session..." />;
  }

  if (isAuthenticated) {
    return <Navigate to={targetPath} replace />;
  }

  const validateInputs = () => {
    const nextErrors = { email: '', password: '' };
    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      nextErrors.email = 'Enter your admin email address.';
    } else if (!EMAIL_PATTERN.test(normalizedEmail)) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (!password) {
      nextErrors.password = 'Enter your password.';
    }

    setFieldErrors(nextErrors);
    return !nextErrors.email && !nextErrors.password;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    if (authNotice) clearAuthNotice();

    if (!validateInputs()) {
      return;
    }

    setSubmitting(true);
    try {
      await login({
        email: email.trim().toLowerCase(),
        password,
      });
      setPassword('');
      navigate(targetPath, { replace: true });
    } catch (err) {
      setErrorMessage(
        err?.message || 'Unable to sign in right now. Please check your credentials.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="adm-login-page">
      <div className="adm-login-backdrop" aria-hidden="true" />

      <header className="adm-login-topbar">
        <span className="adm-login-brand">
          DS <span>// STUDIO CMS</span>
        </span>

        <Link to="/" className="adm-login-backlink">
          <ArrowLeft size={14} aria-hidden="true" />
          <span>Return to Portfolio</span>
        </Link>
      </header>

      <main className="adm-login-stage">
        <section className="adm-login-card" aria-labelledby="admin-login-heading">
          <span className="adm-corner adm-corner--tl" aria-hidden="true" />
          <span className="adm-corner adm-corner--tr" aria-hidden="true" />
          <span className="adm-corner adm-corner--bl" aria-hidden="true" />
          <span className="adm-corner adm-corner--br" aria-hidden="true" />

          <div className="adm-login-card__header">
            <span className="adm-eyebrow">RESTRICTED ACCESS</span>
            <h1 id="admin-login-heading" className="adm-login-card__title">
              Admin Sign In.
            </h1>
            <p className="adm-login-card__subtitle">
              Authenticate with your studio credentials to open the portfolio CMS workspace.
            </p>
          </div>

          {redirectNotice && !errorMessage && (
            <div className="adm-login-notice" role="status">
              <span>{redirectNotice}</span>
            </div>
          )}

          {errorMessage && (
            <div className="adm-login-error" role="alert">
              <AlertCircle size={16} aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form className="adm-login-form" onSubmit={handleSubmit} noValidate>
            <div className="adm-field">
              <label htmlFor="admin-email" className="adm-field__label">
                Email Address
              </label>
              <input
                id="admin-email"
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                placeholder="admin@domain.com"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: '' }));
                }}
                disabled={submitting}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'admin-email-error' : undefined}
                className={`adm-field__input ${fieldErrors.email ? 'has-error' : ''}`}
              />
              {fieldErrors.email && (
                <p id="admin-email-error" className="adm-field__error">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div className="adm-field">
              <label htmlFor="admin-password" className="adm-field__label">
                Password
              </label>
              <div className="adm-password-wrap">
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: '' }));
                  }}
                  disabled={submitting}
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={fieldErrors.password ? 'admin-password-error' : undefined}
                  className={`adm-field__input adm-field__input--password ${
                    fieldErrors.password ? 'has-error' : ''
                  }`}
                />
                <button
                  type="button"
                  className="adm-password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  disabled={submitting}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {fieldErrors.password && (
                <p id="admin-password-error" className="adm-field__error">
                  {fieldErrors.password}
                </p>
              )}
            </div>

            <button type="submit" className="adm-login-submit" disabled={submitting}>
              <Lock size={15} aria-hidden="true" />
              <span>{submitting ? 'Authenticating Session...' : 'Enter Studio Workspace'}</span>
            </button>
          </form>

          <footer className="adm-login-card__footer">
            <span>HTTP-Only Cookie Session</span>
            <span aria-hidden="true">·</span>
            <span>Argon2id Protected</span>
          </footer>
        </section>
      </main>
    </div>
  );
}
