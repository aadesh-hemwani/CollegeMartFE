import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldCheck, Camera, MessageSquare, ShoppingBag, Sun, Moon, ArrowRight, Zap, Users, TrendingUp } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import Button from '../components/ui/Button';
import './Landing.css';

const floatingItems = [
  { title: 'Calculus Textbook', price: '₹250', emoji: '📘' },
  { title: 'Desk Lamp', price: '₹150', emoji: '💡' },
  { title: 'Nike Hoodie', price: '₹350', emoji: '👕' },
  { title: 'Mini Fridge', price: '₹800', emoji: '🧊' },
];

const features = [
  {
    icon: <ShieldCheck size={24} />,
    iconClass: 'feature-icon-purple',
    title: 'Verified Students Only',
    desc: 'Every user is verified through their .edu email. No strangers, no scams — just trusted peers from your campus.'
  },
  {
    icon: <Camera size={24} />,
    iconClass: 'feature-icon-pink',
    title: 'List in 30 Seconds',
    desc: 'Snap a photo, set a price, and your listing is live. The fastest way to sell stuff you no longer need.'
  },
  {
    icon: <MessageSquare size={24} />,
    iconClass: 'feature-icon-green',
    title: 'Built-In Chat',
    desc: 'Message buyers and sellers directly. No phone numbers, no awkward emails — just seamless conversations.'
  }
];

const stats = [
  { icon: <Users size={20} />, value: '10K+', label: 'Verified Students' },
  { icon: <ShoppingBag size={20} />, value: '50K+', label: 'Items Listed' },
  { icon: <TrendingUp size={20} />, value: '98%', label: 'Satisfaction' },
];

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } }
};

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }
};

export default function Landing() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="landing">
      {/* Nav */}
      <nav className="landing-nav">
        <div className="landing-nav-brand">
          <ShoppingBag size={22} />
          CollegeMart
        </div>
        <div className="landing-nav-actions">
          <button className="btn-icon" onClick={toggleTheme} aria-label="Toggle theme">
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <Link to="/login"><Button variant="ghost" size="sm">Log In</Button></Link>
          <Link to="/register"><Button size="sm">Sign Up</Button></Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="landing-hero">
        <div className="hero-grid-bg" />
        <div className="floating-cards">
          {floatingItems.map((item, i) => (
            <motion.div
              key={i}
              className="floating-card"
              animate={{ y: [0, -12, 0] }}
              transition={{ duration: 4 + i, repeat: Infinity, ease: 'easeInOut', delay: i * 0.5 }}
            >
              <div className="floating-card-img">{item.emoji}</div>
              <div className="floating-card-title">{item.title}</div>
              <div className="floating-card-price">{item.price}</div>
            </motion.div>
          ))}
        </div>

        <motion.div
          className="hero-content"
          variants={stagger}
          initial="hidden"
          animate="show"
        >
          <motion.div variants={fadeUp} className="hero-badge">
            <span className="hero-badge-dot" />
            Trusted by students across campuses
          </motion.div>

          <motion.h1 variants={fadeUp} className="hero-title">
            Your Campus.<br />
            Your <span className="hero-title-accent">Marketplace.</span>
          </motion.h1>

          <motion.p variants={fadeUp} className="hero-subtitle">
            Buy and sell exclusively with verified students at your university.
            Safe, simple, and built for campus life.
          </motion.p>

          <motion.div variants={fadeUp} className="hero-actions">
            <Link to="/register"><Button size="lg">Get Started Free <ArrowRight size={16} /></Button></Link>
            <Link to="/login"><Button variant="secondary" size="lg">Log In</Button></Link>
          </motion.div>

          {/* Stats bar */}
          <motion.div variants={fadeUp} className="hero-stats">
            {stats.map((s, i) => (
              <div key={i} className="hero-stat">
                <span className="hero-stat-icon">{s.icon}</span>
                <span className="hero-stat-value">{s.value}</span>
                <span className="hero-stat-label">{s.label}</span>
              </div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* Features */}
      <section className="landing-features">
        <div className="features-header">
          <motion.div
            className="features-label"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Zap size={14} /> Features
          </motion.div>
          <h2>Why CollegeMart?</h2>
          <p>The only marketplace exclusively for verified college students.</p>
        </div>

        <motion.div
          className="features-grid"
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
        >
          {features.map((f, i) => (
            <motion.div key={i} variants={fadeUp} className="feature-card">
              <div className={`feature-icon ${f.iconClass}`}>{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* CTA */}
      <section className="landing-cta">
        <motion.div
          className="cta-content"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <h2>Ready to join your campus marketplace?</h2>
          <p>Sign up in seconds with your university email. It&apos;s completely free.</p>
          <Link to="/register"><Button size="lg">Get Started <ArrowRight size={16} /></Button></Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <ShoppingBag size={18} />
            <span>CollegeMart</span>
          </div>
          <div className="footer-links">
            <Link to="/login">Login</Link>
            <Link to="/register">Sign Up</Link>
          </div>
          <div className="footer-copy">
            © {new Date().getFullYear()} CollegeMart. Built for students, by students.
          </div>
        </div>
      </footer>
    </div>
  );
}
