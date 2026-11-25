import { Armchair, CalendarCheck, Heart, Search } from 'lucide-react'
import Reveal from './Reveal'

const steps = [
  { n: '01', icon: Search, title: 'Find', text: 'Browse services and trusted providers near you.' },
  { n: '02', icon: CalendarCheck, title: 'Choose', text: 'Pick the service, date and time that works for you.' },
  { n: '03', icon: Heart, title: 'Book', text: 'Confirm your appointment in just a few clicks.' },
  { n: '04', icon: Armchair, title: 'Relax', text: 'Let the professionals take care of the rest.' },
]

export default function HowItWorks() {
  return (
    <section className="container">
      <Reveal className="how">
        <h2>Pet Care Made Easy</h2>
        <p className="how-sub">Simple steps. Happy pets.</p>
        <div className="steps stagger-steps">
          {steps.map(({ icon: Icon, ...s }) => (
            <div key={s.n} className="step">
              <span className="step-icon"><Icon size={26} /></span>
              <div>
                <span className="step-n">{s.n}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  )
}