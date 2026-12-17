import React, { useState } from 'react';
import {
  ArrowDown, ArrowDownRight, ArrowUpRight, Award, BookOpen, BriefcaseBusiness,
  Code2, Coffee, ExternalLink, Github, GraduationCap, Instagram, Mail, MapPin,
  Menu, MessageCircle, Mic2, Phone, Users, X
} from 'lucide-react';

const learning = ['HTML & CSS', 'JavaScript', 'React', 'MySQL', 'Git & GitHub'];
const socials = {
  github: 'https://github.com/aarifk1704',
  instagram: 'https://www.instagram.com/aarif.0301/',
  facebook: 'https://www.facebook.com/profile.php?id=100076635099458'
};

const journey = [
  { year: '2022 — 2024', title: '+2 Management', place: 'Trinity International Secondary School', detail: 'Built a foundation in management, communication and business studies.', icon: GraduationCap },
  { year: 'Training', title: 'Intermediate Barista Training', place: 'Barista Coffee House', detail: 'Introductory professional training in coffee preparation and café service.', icon: Coffee },
  { year: 'Certification', title: 'IELTS', place: 'IDP Education', detail: 'English-language proficiency test experience.', icon: BookOpen }
];

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);
  const nav = [['About', '#about'], ['Experience', '#experience'], ['Journey', '#journey'], ['Activities', '#activities'], ['Learning', '#learning'], ['Contact', '#contact']];

  return (
    <div className="site-shell">
      <header className="topbar">
        <a className="brand" href="#home" onClick={closeMenu}><span className="brand-mark">AK</span><span>AARIF<span className="brand-dot">.</span></span></a>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? <X /> : <Menu />}</button>
        <nav className={menuOpen ? 'nav nav-open' : 'nav'}>
          {nav.map(([label, href]) => <a key={label} href={href} onClick={closeMenu}>{label}</a>)}
          <a className="nav-cta" href="#contact" onClick={closeMenu}>Let's connect <ArrowUpRight size={15}/></a>
        </nav>
      </header>

      <main>
        <section className="hero section-wrap" id="home">
          <div className="hero-copy">
            <div className="eyebrow"><span className="status-dot"/> PERSONAL PORTFOLIO <span className="eyebrow-divider">/</span> NEPAL</div>
            <p className="intro">Hello, I'm</p>
            <h1>Aarif<br/><span className="accent">Khan.</span></h1>
            <h2>Management <span>×</span> Technology enthusiast</h2>
            <p className="hero-description">I bring together a foundation in Management, hands-on experience supporting people, and a growing passion for technology. I’m exploring web development and digital tools while building on my strengths in communication, coordination and problem-solving.</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#about">Get to know me <ArrowUpRight size={17}/></a>
              <a className="button button-ghost" href="#contact">Contact me <ArrowDownRight size={17}/></a>
            </div>
            <div className="social-row">
              <a href={socials.github} target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={18}/></a>
              <a href={socials.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram size={18}/></a>
              <a href={socials.facebook} target="_blank" rel="noreferrer" aria-label="Facebook"><ExternalLink size={17}/></a>
              <span className="social-note"><MapPin size={13}/> Siraha, Nepal</span>
            </div>
          </div>
          <div className="hero-visual">
            <div className="visual-grid"/>
            <div className="visual-ring ring-one"/><div className="visual-ring ring-two"/>
            <div className="portrait-card">
              <span className="portrait-kicker">A LITTLE INTRODUCTION</span>
              <div className="portrait-monogram">A<span>K</span><i>.</i></div>
              <div className="portrait-bottom"><span>LEARN<br/>GROW<br/>CONTRIBUTE</span><span className="portrait-year">2026<br/>PORTFOLIO</span></div>
            </div>
            <div className="float-chip chip-top"><Users size={16}/> People & communication</div>
            <div className="float-chip chip-bottom"><Code2 size={16}/> Exploring technology</div>
            <div className="visual-caption">BASED IN NEPAL <span>—</span> OPEN TO OPPORTUNITIES</div>
          </div>
          <a className="scroll-cue" href="#about"><span/> SCROLL TO EXPLORE <ArrowDown size={13}/></a>
        </section>

        <section className="content-section section-wrap" id="about">
          <div className="section-heading"><p className="eyebrow">01 / ABOUT ME</p><h2>Grounded in learning.<br/><span className="muted">Driven by curiosity.</span></h2></div>
          <div className="about-content">
            <p className="about-lead">I’m Aarif Khan — interested in both the business side of how things work and the technology that can make them better.</p>
            <p className="body-copy">My background in Management has helped me understand people, organizations and communication. Through my counseling experience, student leadership and public-speaking activities, I’ve developed practical people skills. At the same time, I’m learning web technologies and digital tools, and applying that knowledge through projects.</p>
            <div className="about-facts">
              <div><span>01</span><strong>Management</strong><small>Academic foundation</small></div>
              <div><span>02</span><strong>Communication</strong><small>People-focused mindset</small></div>
              <div><span>03</span><strong>Technology</strong><small>Continuously learning</small></div>
            </div>
          </div>
        </section>

        <section className="content-section section-wrap experience-section" id="experience">
          <div className="section-heading"><p className="eyebrow">02 / PROFESSIONAL EXPERIENCE</p><h2>People first.<br/><span className="muted">Service with purpose.</span></h2><p className="body-copy heading-note">A year of practical experience supporting students and families.</p></div>
          <div className="experience-card">
            <div className="experience-top"><div className="experience-icon"><BriefcaseBusiness size={21}/></div><span className="experience-duration">1 YEAR</span></div>
            <span className="activity-meta">COUNSELING · EDUCATION</span>
            <h3>Counselor</h3>
            <p className="experience-place">Saral Shikshya Academy</p>
            <p className="body-copy">Worked as a Counselor for one year, helping students and families with guidance and support. This experience strengthened my communication, listening, coordination and people-handling skills.</p>
            <div className="experience-skills"><span>Student guidance</span><span>Communication</span><span>Active listening</span></div>
          </div>
        </section>

        <section className="content-section section-wrap journey-section" id="journey">
          <div className="section-heading"><p className="eyebrow">03 / EDUCATION & TRAINING</p><h2>Learning that<br/><span className="muted">shapes my path.</span></h2><p className="body-copy heading-note">A snapshot of my education and additional training.</p></div>
          <div className="timeline">
            {journey.map((item, i) => { const Icon = item.icon; return <article className="timeline-item" key={item.title}><div className="timeline-marker"><Icon size={18}/></div><div className="timeline-copy"><span className="timeline-year">{item.year}</span><h3>{item.title}</h3><p className="timeline-place">{item.place}</p><p className="body-copy">{item.detail}</p></div><span className="timeline-index">0{i + 1}</span></article>; })}
          </div>
        </section>

        <section className="content-section section-wrap" id="activities">
          <div className="section-heading"><p className="eyebrow">04 / BEYOND THE CLASSROOM</p><h2>Taking part.<br/><span className="muted">Making a difference.</span></h2></div>
          <div className="activity-list">
            <article className="activity-card"><div className="activity-icon"><Award/></div><div><span className="activity-meta">2022 — 2024 · STUDENT LEADERSHIP</span><h3>Trinity Computer Council</h3><p className="body-copy">Served for two years and received a Certificate of Appreciation for my contribution.</p></div></article>
            <article className="activity-card"><div className="activity-icon"><Mic2/></div><div><span className="activity-meta">07 — 09 DECEMBER 2023 · CONFERENCE</span><h3>Model United Nations</h3><p className="body-copy">Participated in the MUN conference at Southwestern State College, representing Australia in a committee and engaging in debate, negotiation and collaborative problem-solving.</p></div></article>
            <article className="activity-card"><div className="activity-icon"><Users/></div><div><span className="activity-meta">2020 — 2024 · VOLUNTEERING</span><h3>Sagarmatha Teens Club</h3><p className="body-copy">Volunteered with a community organization raising awareness among teenagers about avoiding harmful activities and habits.</p></div></article>
          </div>
        </section>

        <section className="content-section section-wrap learning-section" id="learning">
          <div className="section-heading"><p className="eyebrow">05 / CURRENTLY EXPLORING</p><h2>Building new<br/><span className="muted">digital skills.</span></h2></div>
          <div className="learning-content"><p className="about-lead">Curiosity is a work in progress.</p><p className="body-copy">Alongside my Management background, I’m learning the fundamentals of web development and databases. These are areas I’m actively practising rather than claiming as professional expertise.</p><div className="learning-tags">{learning.map((item, i) => <span key={item}><b>0{i + 1}</b>{item}</span>)}</div><div className="learning-note"><Code2 size={18}/><span>Learning by building, experimenting and improving.</span></div></div>
        </section>

        <section className="contact-section section-wrap" id="contact">
          <p className="eyebrow">06 / GET IN TOUCH</p>
          <h2>Good things start<br/><span className="accent">with a conversation.</span></h2>
          <p className="body-copy contact-copy">Have an opportunity, a question or simply want to connect? I’d be glad to hear from you.</p>
          <a className="button button-primary contact-button" href="mailto:aarifk1704@gmail.com">Email me <Mail size={17}/></a>
          <div className="contact-grid">
            <a href="mailto:aarifk1704@gmail.com"><Mail/><span><small>EMAIL</small>aarifk1704@gmail.com</span><ArrowUpRight/></a>
            <a href="tel:+9779826713034"><Phone/><span><small>PHONE / WHATSAPP</small>+977 9826713034</span><ArrowUpRight/></a>
            <div><MapPin/><span><small>LOCATION</small>Siraha, Nepal</span></div>
          </div>
          <div className="contact-bottom"><span>NEPAL · 2026</span><div className="contact-socials"><a href={socials.github} target="_blank" rel="noreferrer">GITHUB <ArrowUpRight size={13}/></a><a href={socials.instagram} target="_blank" rel="noreferrer">INSTAGRAM <ArrowUpRight size={13}/></a><a href={socials.facebook} target="_blank" rel="noreferrer">FACEBOOK <ArrowUpRight size={13}/></a></div></div>
        </section>
      </main>
      <footer className="footer section-wrap"><a className="brand" href="#home"><span className="brand-mark">AK</span><span>AARIF<span className="brand-dot">.</span></span></a><span>Designed with intention. Built while learning.</span><a href="#home">BACK TO TOP ↑</a></footer>
    </div>
  );
}
export default App;
