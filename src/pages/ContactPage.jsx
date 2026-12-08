import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import emailjs from '@emailjs/browser';
import gsap from 'gsap';
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Loader2,
  Mail,
  Phone,
  Send,
} from 'lucide-react';
import { submitPublicEnquiry } from '../api/enquiriesApi';
import { useWebsiteSettings } from '../hooks/useWebsiteSettings';
import CreativeIndexDrawer from '../components/CreativeIndexDrawer';
import './ContactPage.css';

function InstagramIcon({ size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

const CONTACT_EMAIL = 'divyanshsoni090@gmail.com';
const CONTACT_PHONE_DISPLAY = '+91 77370 56319';
const CONTACT_PHONE_HREF = 'tel:+917737056319';
const INSTAGRAM_HANDLE = '@divyanshsonii__';
const INSTAGRAM_URL = 'https://www.instagram.com/divyanshsonii__/';

const ENQUIRY_TOPICS = [
  'Photography enquiries',
  'Social media management enquiries',
  'Project collaborations',
  'Technology & development discussions',
  'General queries',
];

const INITIAL_FORM = {
  fullName: '',
  email: '',
  subject: '',
  message: '',
  companyWebsite: '',
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isValidEnvValue(value, placeholder) {
  return Boolean(value && value.trim() && value.trim() !== placeholder);
}

export default function ContactPage({ sections = [] }) {
  const pageRef = useRef(null);
  const submittingRef = useRef(false);
  const nameInputRef = useRef(null);
  const emailInputRef = useRef(null);
  const subjectInputRef = useRef(null);
  const messageInputRef = useRef(null);

  const settings = useWebsiteSettings();
  const activeEmail = settings.contactEmail || CONTACT_EMAIL;
  const activePhoneDisplay = settings.contactPhone || CONTACT_PHONE_DISPLAY;
  const activePhoneHref = activePhoneDisplay
    ? `tel:${activePhoneDisplay.replace(/\s+/g, '')}`
    : CONTACT_PHONE_HREF;
  const activeInstagramHandle = settings.instagramHandle || INSTAGRAM_HANDLE;
  const activeInstagramUrl = settings.instagramUrl || INSTAGRAM_URL;

  const formIdPrefix = useId();
  const [menuOpen, setMenuOpen] = useState(false);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const pageEl = pageRef.current;
    if (!pageEl) return undefined;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) return undefined;

    const ctx = gsap.context(() => {
      gsap.from('.contact-page__reveal', {
        y: 18,
        opacity: 0,
        duration: 0.82,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, pageRef);

    return () => ctx.revert();
  }, []);

  const handleFieldChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }

    if (submitStatus) {
      setSubmitStatus(null);
    }
  };

  const handleSelectTopic = (topic) => {
    setFormData((prev) => ({ ...prev, subject: topic }));
    if (fieldErrors.subject) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next.subject;
        return next;
      });
    }
    if (submitStatus) {
      setSubmitStatus(null);
    }
    subjectInputRef.current?.focus();
  };

  const validateForm = (values) => {
    const errors = {};
    const trimmedName = values.fullName.trim();
    const trimmedEmail = values.email.trim();
    const trimmedSubject = values.subject.trim();
    const trimmedMessage = values.message.trim();

    if (!trimmedName) {
      errors.fullName = 'Please enter your full name.';
    }

    if (!trimmedEmail) {
      errors.email = 'Please enter your email address.';
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!trimmedSubject) {
      errors.subject = 'Please enter a subject for your enquiry.';
    }

    if (!trimmedMessage) {
      errors.message = 'Please enter your message.';
    }

    return errors;
  };

  const focusFirstInvalidField = (errors) => {
    if (errors.fullName) {
      nameInputRef.current?.focus();
    } else if (errors.email) {
      emailInputRef.current?.focus();
    } else if (errors.subject) {
      subjectInputRef.current?.focus();
    } else if (errors.message) {
      messageInputRef.current?.focus();
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submittingRef.current || isSubmitting) {
      return;
    }

    setSubmitStatus(null);

    if (formData.companyWebsite.trim() !== '') {
      setSubmitStatus({
        type: 'error',
        message:
          `Unable to verify this submission automatically. Please write directly to ${CONTACT_EMAIL}.`,
      });
      return;
    }

    const errors = validateForm(formData);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      focusFirstInvalidField(errors);
      return;
    }

    const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
    const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
    const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

    const hasEmailConfig =
      isValidEnvValue(serviceId, 'your_emailjs_service_id') &&
      isValidEnvValue(templateId, 'your_emailjs_template_id') &&
      isValidEnvValue(publicKey, 'your_emailjs_public_key');

    const payload = {
      name: formData.fullName.trim(),
      email: formData.email.trim(),
      subject: formData.subject.trim(),
      message: formData.message.trim(),
      companyWebsite: formData.companyWebsite,
    };

    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      const apiPromise = submitPublicEnquiry(payload);
      const emailPromise = hasEmailConfig
        ? emailjs.send(
            serviceId.trim(),
            templateId.trim(),
            {
              from_name: payload.name,
              from_email: payload.email,
              reply_to: payload.email,
              subject: payload.subject,
              message: payload.message,
              to_name: 'Divyansh Soni',
              to_email: CONTACT_EMAIL,
            },
            {
              publicKey: publicKey.trim(),
            }
          )
        : Promise.resolve({ skipped: true });

      const [apiResult, emailResult] = await Promise.allSettled([apiPromise, emailPromise]);

      const dbSaved = apiResult.status === 'fulfilled' && Boolean(apiResult.value?.success);
      const emailSent =
        hasEmailConfig &&
        emailResult.status === 'fulfilled' &&
        emailResult.value &&
        emailResult.value.status >= 200 &&
        emailResult.value.status < 300;

      if (emailSent) {
        setFormData(INITIAL_FORM);
        setFieldErrors({});
        setSubmitStatus({
          type: 'success',
          message:
            'Thank you. Your message has been sent and I will get back to you soon.',
        });
      } else if (dbSaved) {
        setFormData(INITIAL_FORM);
        setFieldErrors({});
        setSubmitStatus({
          type: 'success',
          message:
            'Thank you. Your enquiry has been received and saved. I will get back to you soon.',
        });
      } else if (!hasEmailConfig) {
        const apiMessage =
          apiResult.status === 'rejected' && apiResult.reason?.status === 429
            ? apiResult.reason.message
            : null;
        setSubmitStatus({
          type: 'error',
          message:
            apiMessage ||
            `Unable to send your enquiry right now. Please try again shortly or email ${CONTACT_EMAIL} directly.`,
        });
      } else {
        const emailError = emailResult.status === 'rejected' ? emailResult.reason : null;
        const detail =
          typeof emailError?.text === 'string' && emailError.text.trim()
            ? ` (${emailError.text.trim()})`
            : '';
        setSubmitStatus({
          type: 'error',
          message:
            `Failed to send your message${detail}. Please try again or email ${CONTACT_EMAIL} directly.`,
        });
      }
    } catch {
      setSubmitStatus({
        type: 'error',
        message: `Failed to send your message. Please try again or email ${CONTACT_EMAIL} directly.`,
      });
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <div ref={pageRef} className="contact-page">
      <header className="contact-page__topbar contact-page__reveal">
        <div className="contact-page__topbar-left">
          <Link to="/" className="contact-page__wordmark">
            {settings.brandName}
          </Link>
          <Link to="/" className="contact-page__home-link">
            <span aria-hidden="true">←</span>
            <span>HOME</span>
          </Link>
        </div>

        <div className="contact-page__topbar-right">
          <span className="contact-page__year">{settings.portfolioYear}</span>
          <button
            type="button"
            className="contact-page__menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="contact-nav-drawer"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            <span className="contact-page__menu-icon" aria-hidden="true">
              <span />
              <span />
            </span>
          </button>
        </div>
      </header>

      <main className="contact-page__container">
        <section className="contact-page__hero" aria-labelledby="contact-heading">
          <p className="contact-page__eyebrow contact-page__reveal">
            {settings.locationLabel} <span aria-hidden="true">/</span> DIRECT ENQUIRIES
          </p>
          <h1 id="contact-heading" className="contact-page__heading contact-page__reveal">
            LET&apos;S <em className="contact-page__serif-accent">CONNECT</em>
            <span className="contact-page__dot">.</span>
          </h1>
          <p className="contact-page__subtitle contact-page__reveal">
            {settings.availabilityText}
          </p>
        </section>

        <section className="contact-page__grid" aria-label="Contact details and enquiry form">
          {/* 1. Contact Information */}
          <aside className="contact-page__info contact-page__reveal">
            <div className="contact-page__info-block">
              <p className="contact-page__section-label">01 / DIRECT CHANNELS</p>

              <ul className="contact-page__channels">
                <li>
                  <a
                    href={`mailto:${activeEmail}`}
                    className="contact-page__channel-card"
                    aria-label={`Email Divyansh Soni at ${activeEmail}`}
                  >
                    <span className="contact-page__channel-icon" aria-hidden="true">
                      <Mail size={18} strokeWidth={1.7} />
                    </span>
                    <span className="contact-page__channel-body">
                      <span className="contact-page__channel-label">EMAIL</span>
                      <span className="contact-page__channel-value">{activeEmail}</span>
                    </span>
                    <ArrowUpRight className="contact-page__channel-arrow" size={16} aria-hidden="true" />
                  </a>
                </li>

                <li>
                  <a
                    href={activePhoneHref}
                    className="contact-page__channel-card"
                    aria-label={`Call ${activePhoneDisplay}`}
                  >
                    <span className="contact-page__channel-icon" aria-hidden="true">
                      <Phone size={18} strokeWidth={1.7} />
                    </span>
                    <span className="contact-page__channel-body">
                      <span className="contact-page__channel-label">PHONE</span>
                      <span className="contact-page__channel-value">{activePhoneDisplay}</span>
                    </span>
                    <ArrowUpRight className="contact-page__channel-arrow" size={16} aria-hidden="true" />
                  </a>
                </li>

                <li>
                  <a
                    href={activeInstagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-page__channel-card"
                    aria-label={`Visit Instagram profile ${activeInstagramHandle}`}
                  >
                    <span className="contact-page__channel-icon" aria-hidden="true">
                      <InstagramIcon size={18} />
                    </span>
                    <span className="contact-page__channel-body">
                      <span className="contact-page__channel-label">INSTAGRAM</span>
                      <span className="contact-page__channel-value">{activeInstagramHandle}</span>
                    </span>
                    <ArrowUpRight className="contact-page__channel-arrow" size={16} aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </div>

            <div className="contact-page__topics-block">
              <p className="contact-page__section-label">02 / ENQUIRY SCOPE</p>
              <p className="contact-page__topics-hint">
                Select a topic to pre-fill the subject field or write your own below:
              </p>
              <div className="contact-page__topics-list">
                {ENQUIRY_TOPICS.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    className={`contact-page__topic-chip ${
                      formData.subject === topic ? 'is-selected' : ''
                    }`}
                    onClick={() => handleSelectTopic(topic)}
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* 2. Contact Form */}
          <div className="contact-page__form-wrap contact-page__reveal">
            <p className="contact-page__section-label">03 / SEND AN ENQUIRY</p>
            <h2 className="contact-page__form-title">
              Start a <em className="contact-page__serif-accent">conversation</em>.
            </h2>

            <form
              className="contact-page__form"
              onSubmit={handleSubmit}
              noValidate
              aria-busy={isSubmitting}
            >
              {/* Honeypot field for basic spam protection */}
              <div className="contact-page__honeypot" aria-hidden="true">
                <label htmlFor={`${formIdPrefix}-company-website`}>Website</label>
                <input
                  id={`${formIdPrefix}-company-website`}
                  type="text"
                  name="companyWebsite"
                  value={formData.companyWebsite}
                  onChange={handleFieldChange}
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>

              <div className="contact-page__form-row">
                <div className="contact-page__field">
                  <label htmlFor={`${formIdPrefix}-fullName`} className="contact-page__label">
                    FULL NAME <span className="contact-page__req" aria-hidden="true">*</span>
                  </label>
                  <input
                    ref={nameInputRef}
                    id={`${formIdPrefix}-fullName`}
                    name="fullName"
                    type="text"
                    required
                    autoComplete="name"
                    placeholder="Your full name"
                    value={formData.fullName}
                    onChange={handleFieldChange}
                    disabled={isSubmitting}
                    aria-invalid={Boolean(fieldErrors.fullName)}
                    aria-describedby={
                      fieldErrors.fullName ? `${formIdPrefix}-fullName-error` : undefined
                    }
                    className={`contact-page__input ${fieldErrors.fullName ? 'has-error' : ''}`}
                  />
                  {fieldErrors.fullName && (
                    <span
                      id={`${formIdPrefix}-fullName-error`}
                      className="contact-page__error-text"
                      role="alert"
                    >
                      {fieldErrors.fullName}
                    </span>
                  )}
                </div>

                <div className="contact-page__field">
                  <label htmlFor={`${formIdPrefix}-email`} className="contact-page__label">
                    EMAIL ADDRESS <span className="contact-page__req" aria-hidden="true">*</span>
                  </label>
                  <input
                    ref={emailInputRef}
                    id={`${formIdPrefix}-email`}
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleFieldChange}
                    disabled={isSubmitting}
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={
                      fieldErrors.email ? `${formIdPrefix}-email-error` : undefined
                    }
                    className={`contact-page__input ${fieldErrors.email ? 'has-error' : ''}`}
                  />
                  {fieldErrors.email && (
                    <span
                      id={`${formIdPrefix}-email-error`}
                      className="contact-page__error-text"
                      role="alert"
                    >
                      {fieldErrors.email}
                    </span>
                  )}
                </div>
              </div>

              <div className="contact-page__field">
                <label htmlFor={`${formIdPrefix}-subject`} className="contact-page__label">
                  SUBJECT <span className="contact-page__req" aria-hidden="true">*</span>
                </label>
                <input
                  ref={subjectInputRef}
                  id={`${formIdPrefix}-subject`}
                  name="subject"
                  type="text"
                  required
                  placeholder="Photography, social media, collaboration or project enquiry"
                  value={formData.subject}
                  onChange={handleFieldChange}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(fieldErrors.subject)}
                  aria-describedby={
                    fieldErrors.subject ? `${formIdPrefix}-subject-error` : undefined
                  }
                  className={`contact-page__input ${fieldErrors.subject ? 'has-error' : ''}`}
                />
                {fieldErrors.subject && (
                  <span
                    id={`${formIdPrefix}-subject-error`}
                    className="contact-page__error-text"
                    role="alert"
                  >
                    {fieldErrors.subject}
                  </span>
                )}
              </div>

              <div className="contact-page__field">
                <label htmlFor={`${formIdPrefix}-message`} className="contact-page__label">
                  MESSAGE <span className="contact-page__req" aria-hidden="true">*</span>
                </label>
                <textarea
                  ref={messageInputRef}
                  id={`${formIdPrefix}-message`}
                  name="message"
                  rows={5}
                  required
                  placeholder="Tell me a little about your project, timeline or question..."
                  value={formData.message}
                  onChange={handleFieldChange}
                  disabled={isSubmitting}
                  aria-invalid={Boolean(fieldErrors.message)}
                  aria-describedby={
                    fieldErrors.message ? `${formIdPrefix}-message-error` : undefined
                  }
                  className={`contact-page__textarea ${fieldErrors.message ? 'has-error' : ''}`}
                />
                {fieldErrors.message && (
                  <span
                    id={`${formIdPrefix}-message-error`}
                    className="contact-page__error-text"
                    role="alert"
                  >
                    {fieldErrors.message}
                  </span>
                )}
              </div>

              {submitStatus && (
                <div
                  className={`contact-page__status ${
                    submitStatus.type === 'success' ? 'is-success' : 'is-error'
                  }`}
                  role={submitStatus.type === 'error' ? 'alert' : 'status'}
                  aria-live="polite"
                >
                  {submitStatus.type === 'success' ? (
                    <CheckCircle2 size={18} aria-hidden="true" />
                  ) : (
                    <AlertCircle size={18} aria-hidden="true" />
                  )}
                  <span>{submitStatus.message}</span>
                </div>
              )}

              <div className="contact-page__submit-row">
                <button
                  type="submit"
                  className="contact-page__submit-btn"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="contact-page__spinner" size={15} aria-hidden="true" />
                      <span>SENDING MESSAGE...</span>
                    </>
                  ) : (
                    <>
                      <Send size={14} aria-hidden="true" />
                      <span>SEND MESSAGE</span>
                    </>
                  )}
                </button>
                <span className="contact-page__recipient-note">
                  Delivers directly to {activeEmail}
                </span>
              </div>
            </form>
          </div>
        </section>
      </main>

      <footer className="contact-page__footer">
        <div className="contact-page__footer-links">
          <a
            href={activeInstagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="contact-page__footer-link"
          >
            <InstagramIcon size={13} />
            <span>{activeInstagramHandle}</span>
          </a>
          <a href={`mailto:${activeEmail}`} className="contact-page__footer-link">
            <Mail size={13} aria-hidden="true" />
            <span>{activeEmail}</span>
          </a>
          <a href={activePhoneHref} className="contact-page__footer-link">
            <Phone size={13} aria-hidden="true" />
            <span>{activePhoneDisplay}</span>
          </a>
        </div>

        <span className="contact-page__copyright">© 2026 DIVYANSH SONI.</span>
      </footer>

      <CreativeIndexDrawer
        isOpen={menuOpen}
        onClose={() => setMenuOpen(false)}
        sections={sections}
        drawerId="contact-nav-drawer"
      />
    </div>
  );
}
