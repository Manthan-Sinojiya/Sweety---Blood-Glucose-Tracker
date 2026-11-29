// src/pages/Home.jsx
import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';
import PageMeta from '../components/PageMeta';

const FEATURES = [
  {
    icon: '🕒',
    title: '4 readings a day',
    text: 'Log morning, after breakfast, after lunch, and after dinner in seconds.',
  },
  {
    icon: '📊',
    title: 'Daily and monthly reports',
    text: 'See your highest, lowest, and average numbers at a glance.',
  },
  {
    icon: '🎨',
    title: 'Colour-coded values',
    text: 'Clear green, orange, and red labels help you spot highs and lows.',
  },
  {
    icon: '📈',
    title: 'Monthly charts',
    text: 'Follow your daily average trend across the whole month.',
  },
];

const STEPS = [
  { num: '1', title: 'Create account', text: 'Sign up in under a minute with your name and email.' },
  { num: '2', title: 'Add your readings', text: 'Tap the time of day and enter your blood sugar number.' },
  { num: '3', title: 'See your reports', text: 'Check daily and monthly summaries whenever you need them.' },
];

const FAQS = [
  {
    q: 'Is my data private?',
    a: 'Yes. Your readings are linked only to your account and cannot be seen by anyone else.',
  },
  {
    q: 'Is it free?',
    a: 'Yes, Sweety is completely free to use for tracking your daily blood sugar.',
  },
  {
    q: 'How many readings can I add?',
    a: 'You can add up to 4 readings per day: Morning (fasting), After breakfast, After lunch, and After dinner.',
  },
  {
    q: 'Can I edit a reading?',
    a: 'Yes. On your Dashboard, click Edit next to any reading to change its value, slot, or date.',
  },
];

export default function Home() {
  const { auth } = useAuth();
  const [openFaq, setOpenFaq] = useState(0);

  if (auth) {
    return <Navigate to="/dashboard" replace />;
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Sweety',
    applicationCategory: 'HealthApplication',
    operatingSystem: 'Web',
    description: 'Track your blood sugar easily with daily and monthly reports.',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  };

  return (
    <div className="landing">
      <PageMeta title="Sweety – Blood Sugar Tracker" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* 1. Hero banner */}
      <section id="hero" className="hero-section">
        <div className="landing-inner hero-grid">
          <div className="hero-copy">
            <h1 className="hero-title">Track your blood sugar, the easy way</h1>
            <p className="hero-sub">
              A calm, simple blood sugar diary built for everyday life. Log your daily numbers
              and share clear reports with your doctor.
            </p>
            <div className="hero-actions">
              <Link to="/register" className="btn btn-save btn-lg">
                Get Started
              </Link>
              <Link to="/login" className="btn btn-outline btn-lg">
                Login
              </Link>
            </div>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <svg
              viewBox="0 0 280 340"
              className="hero-phone-svg"
              role="img"
              aria-label="Sweety mobile app preview with blood sugar chart"
            >
              <rect x="14" y="10" width="252" height="320" rx="28" fill="#ffffff" stroke="#cbd5e1" strokeWidth="4" />
              <rect x="30" y="28" width="220" height="284" rx="16" fill="#f2f7fa" />
              <rect x="44" y="44" width="192" height="48" rx="10" fill="#0f766e" />
              <text x="58" y="73" fill="#ffffff" fontSize="15" fontWeight="700" fontFamily="system-ui, sans-serif">
                Today: 112 mg/dl
              </text>
              <rect x="44" y="106" width="192" height="118" rx="10" fill="#ffffff" stroke="#e2e8f0" />
              <polyline
                points="58,195 92,168 126,180 160,145 194,158 222,135"
                fill="none"
                stroke="#0284c7"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="92" cy="168" r="5" fill="#0f766e" />
              <circle cx="160" cy="145" r="5" fill="#0f766e" />
              <circle cx="222" cy="135" r="5" fill="#15803d" />
              <rect x="44" y="238" width="92" height="58" rx="10" fill="#dcfce7" />
              <text x="56" y="263" fill="#14532d" fontSize="12" fontWeight="700" fontFamily="system-ui, sans-serif">Normal</text>
              <text x="56" y="283" fill="#14532d" fontSize="16" fontWeight="800" fontFamily="system-ui, sans-serif">98 mg/dl</text>
              <rect x="144" y="238" width="92" height="58" rx="10" fill="#e0f2fe" />
              <text x="156" y="263" fill="#0369a1" fontSize="12" fontWeight="700" fontFamily="system-ui, sans-serif">Average</text>
              <text x="156" y="283" fill="#0f172a" fontSize="16" fontWeight="800" fontFamily="system-ui, sans-serif">114 mg/dl</text>
            </svg>
          </div>
        </div>
      </section>

      {/* 2. Features */}
      <section id="features" className="landing-section">
        <div className="landing-inner">
          <h2 className="section-title">Everything you need, nothing confusing</h2>
          <div className="features-grid">
            {FEATURES.map((f) => (
              <div key={f.title} className="feature-card card">
                <div className="feature-icon" aria-hidden="true">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. How it works */}
      <section id="how-it-works" className="landing-section landing-section-alt">
        <div className="landing-inner">
          <h2 className="section-title">How it works</h2>
          <div className="steps-grid">
            {STEPS.map((s) => (
              <div key={s.num} className="step-card card">
                <div className="step-number" aria-hidden="true">{s.num}</div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. About */}
      <section id="about" className="landing-section">
        <div className="landing-inner about-box card">
          <h2 className="section-title">About Sweety</h2>
          <p className="about-text">
            Sweety was designed for people managing diabetes who want a calm, easy-to-read
            logbook without cluttered screens or medical jargon. Whether you check your blood
            sugar once a day or after every meal, Sweety keeps your numbers organised and
            ready for your next check-up.
          </p>
        </div>
      </section>

      {/* 5. FAQ */}
      <section id="faq" className="landing-section landing-section-alt">
        <div className="landing-inner faq-wrap">
          <h2 className="section-title">Common questions</h2>
          <div className="faq-list">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="faq-item card">
                  <button
                    type="button"
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  >
                    <span>{item.q}</span>
                    <span aria-hidden="true">{isOpen ? '−' : '+'}</span>
                  </button>
                  {isOpen && <p className="faq-answer">{item.a}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Final CTA */}
      <section className="cta-banner">
        <div className="landing-inner cta-inner">
          <h2>Start tracking your blood sugar today</h2>
          <p>Simple, private, and free.</p>
          <Link to="/register" className="btn btn-save btn-lg">
            Create Free Account
          </Link>
        </div>
      </section>

      {/* 7. Footer */}
      <footer className="site-footer">
        <div className="landing-inner footer-inner">
          <div className="footer-brand">
            <Logo size={28} showText />
            <p className="footer-note">
              Sweety is a tracking tool and does not replace medical advice.
            </p>
          </div>
          <nav className="footer-links" aria-label="Footer navigation">
            <a href="#hero">Home</a>
            <a href="#features">Features</a>
            <a href="#how-it-works">How it works</a>
            <a href="#about">About</a>
            <Link to="/login">Login</Link>
            <Link to="/register">Create Account</Link>
          </nav>
          <p className="footer-copy">© 2026 Sweety</p>
        </div>
      </footer>
    </div>
  );
}
