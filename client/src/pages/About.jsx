import { Link } from 'react-router-dom'
import { Heart, ShieldCheck, Sparkles } from 'lucide-react'
import SafeImage from '../components/SafeImage'
import Reveal from '../components/Reveal'
import { photoByName } from '../utils/assets'
import './Pages.css'

const values = [
  { icon: <ShieldCheck size={30} />, title: 'Trusted', text: 'Every provider is carefully reviewed.' },
  { icon: <Heart size={30} />, title: 'Loving', text: 'We treat every pet like family.' },
  { icon: <Sparkles size={30} />, title: 'Simple', text: "Booking great care shouldn't be complicated." },
]

const stats = [
  { value: '1,000+', label: 'Happy Pet Parents' },
  { value: '250+', label: 'Verified Providers' },
  { value: '15,000+', label: 'Bookings Completed' },
  { value: '4.9/5', label: 'Average Rating' },
]

export default function About() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="hand">our story 🐾</span>
          <h1>We Believe Every Pet Deserves the Best.</h1>
          <p>Pawsy is a one-stop place to find and book trusted care for the ones who wag, purr and cuddle.</p>
        </div>
      </section>

      <section className="container section about-story">
        <Reveal>
          <span className="badge">Why Pawsy exists</span>
          <h2>Because they're family.</h2>
          <p>Pawsy started with a simple question: why is finding good pet care so stressful? Scrolling through endless listings, wondering who to trust, hoping your pet will be happy.</p>
          <p>We built Pawsy to take the worry out of it. Every provider is reviewed, every booking is clear, and every pet is treated like a member of the family.</p>
          <p><strong>Our mission:</strong> make great pet care easy to find, easy to book and easy to trust, so pet parents can relax and tails can keep wagging.</p>
        </Reveal>
        <Reveal className="about-photos" delay={150}>
          <div className="about-photo"><SafeImage src={photoByName('about-1')} alt="A happy pet" /></div>
          <div className="about-photo"><SafeImage src={photoByName('about-2')} alt="A cozy cat" /></div>
        </Reveal>
      </section>

      <section className="container">
        <Reveal className="values stagger">
          {values.map((v) => (
            <div key={v.title} className="card card-hover value-card">
              <span className="value-icon">{v.icon}</span>
              <h3>{v.title}</h3>
              <p>{v.text}</p>
            </div>
          ))}
        </Reveal>
      </section>

      <section className="container section">
        <Reveal className="stats-band">
          {stats.map((s) => (
            <div key={s.label}>
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </Reveal>
      </section>

      <section className="container" style={{ paddingBottom: '2rem' }}>
        <Reveal className="card about-cta">
          <h2>Ready to meet your pet's new favorite people?</h2>
          <Link to="/services" className="btn btn-primary">Explore Services →</Link>
        </Reveal>
      </section>
    </>
  )
}