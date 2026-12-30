import React, { useEffect, useState } from 'react';
import FluidCanvas from './FluidCanvas.jsx';
import {
  ArrowDownRight, ArrowUpRight, BriefcaseBusiness, Download, ExternalLink,
  Github, Instagram, Linkedin, Mail, Menu, Moon, Palette, Phone,
  Sun, X, GraduationCap, Users, Code2, BookOpen, Sparkles, FileText,
  CheckCircle2
} from 'lucide-react';

const themes = [
  { id: 'rosy', name: 'Rosy', accent: '#e78ba8', bg: '#1a1018', panel: '#291923', text: '#fff1f5', muted: '#c5a7b3' },
  { id: 'dark', name: 'Dark', accent: '#f4f4f5', bg: '#050505', panel: '#111111', text: '#f5f5f5', muted: '#a1a1aa' },
  { id: 'white', name: 'White', accent: '#176b61', bg: '#f4f7f8', panel: '#ffffff', text: '#18252a', muted: '#627078' },
  { id: 'ocean', name: 'Ocean Blue', accent: '#65b9ff', bg: '#07111e', panel: '#101f31', text: '#eff6ff', muted: '#9aadc2' },
];

function FacebookMark({ size = 18 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-8.18h2.75l.41-3.19H13.5V7.6c0-.92.26-1.55 1.59-1.55h1.69V3.2c-.29-.04-1.29-.12-2.45-.12-2.43 0-4.09 1.48-4.09 4.2v2.35H7.5v3.19h2.74V21h3.26Z"/></svg>;
}

const socials = [
  { name: 'GitHub', href: 'https://github.com/aarifk1704', Icon: Github },
  { name: 'Instagram', href: 'https://www.instagram.com/aarif.0301/', Icon: Instagram },
  { name: 'Facebook', href: 'https://www.facebook.com/profile.php?id=100076635099458', Icon: FacebookMark },
];

const experiences = [
  {
    role: 'Teacher', organisation: 'Lotus Gyanodaya Boarding School', period: '2024 – 2025',
    summary: 'One year of teaching experience, supporting students’ learning and classroom participation.',
    tags: ['Teaching', 'Lesson support', 'Communication'],
  },
  {
    role: 'Counselor', organisation: 'Saral Shikshya Academy', period: 'One year',
    summary: 'Supported students and families through guidance and communication, building active-listening, coordination and people-handling skills.',
    tags: ['Student guidance', 'Active listening', 'Coordination'],
  },
];

const education = [
  { title: '+2 Management', place: 'Trinity International Secondary School', period: '2022 – 2024', Icon: GraduationCap },
  { title: 'Intermediate Barista Training', place: 'Barista Coffee House', period: 'Training', Icon: BookOpen },
  { title: 'IELTS', place: 'IDP Education', period: 'English proficiency', Icon: BookOpen },
];

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeView, setActiveView] = useState('portfolio');
  const [themeOpen, setThemeOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('aarif-portfolio-theme') || 'dark'; } catch { return 'dark'; }
  });
  const currentTheme = themes.find(t => t.id === theme) || themes[0];

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try { localStorage.setItem('aarif-portfolio-theme', theme); } catch {}
  }, [theme]);

  useEffect(() => {
    const nodes = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      nodes.forEach(node => node.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    nodes.forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const nav = [['About', '#about'], ['Experience', '#experience'], ['Projects', '#projects'], ['Education', '#education'], ['Fluid Art', '#studio'], ['CV', '#cv'], ['Contact', '#contact']];
  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="site-shell">
      <header className="topbar">
        <a className="brand" href="#home" onClick={closeMenu} aria-label="Aarif Khan home">
          <span className="brand-mark">AK</span><span>AARIF KHAN<span className="brand-dot">.</span></span>
        </a>
        <nav className={menuOpen ? 'nav nav-open' : 'nav'} aria-label="Main navigation">
          {nav.map(([label, href]) => label === 'Fluid Art' ? <button key={label} type="button" className={activeView === 'studio' ? 'nav-link active' : 'nav-link'} onClick={() => { setActiveView('studio'); closeMenu(); window.scrollTo({ top: 0, behavior: 'smooth' }); }} aria-current={activeView === 'studio' ? 'page' : undefined}>Fluid Art</button> : <a key={label} className="nav-link" href={href} onClick={() => { setActiveView('portfolio'); closeMenu(); }} data-tooltip={'Explore the ' + label.toLowerCase() + ' section'} title={'Go to ' + label}>{label}</a>)}
          <div className="theme-wrap">
            <button className="theme-trigger" onClick={() => setThemeOpen(v => !v)} aria-expanded={themeOpen} aria-label="Choose website theme">
              <Palette size={16}/><span>Theme</span>
            </button>
            {themeOpen && <div className="theme-menu">
              <p>Choose your theme</p>
              {themes.map(t => <button key={t.id} className={theme === t.id ? 'theme-option selected' : 'theme-option'} onClick={() => { setTheme(t.id); setThemeOpen(false); }}>
                <span className="theme-swatch" style={{ background: t.accent }}></span>{t.name}{theme === t.id && <CheckCircle2 size={15}/>}
              </button>)}
            </div>}
          </div>
          <a className="nav-cta" href="#contact" onClick={closeMenu}>Let’s connect <ArrowUpRight size={15}/></a>
        </nav>
        <button className="menu-toggle" onClick={() => setMenuOpen(v => !v)} aria-label="Toggle navigation">{menuOpen ? <X/> : <Menu/>}</button>
      </header>

      <main className={activeView === 'studio' ? 'studio-view' : 'portfolio-view'}>
        <section className="hero section-wrap" id="home">
          <div className="hero-copy reveal">
            <div className="eyebrow"><span className="status-dot"></span> PERSONAL PORTFOLIO</div>
            <p className="intro">Hello, I’m</p>
            <h1>Aarif<br/><span className="accent">Khan.</span></h1>
            <h2>Think Bigger. <span>Build</span> Smarter.</h2>
            <p className="hero-description">A people-focused professional with experience in teaching and student counseling, bringing together communication, coordination and a growing interest in web development.</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#experience">Explore my experience <ArrowUpRight size={16}/></a>
              <a className="button button-ghost" href="#cv">View my CV <FileText size={16}/></a>
            </div>
            <div className="hero-socials">
              <span>FIND ME ONLINE</span>
              {socials.map(({name,href,Icon}) => <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={name}><Icon size={18}/></a>)}

            </div>
          </div>
          <div className="hero-visual reveal">
            <div className="visual-grid"></div>
            <div className="profile-orbit-wrap">
              <div className="profile-orbit" aria-hidden="true"><span className="profile-orbit-track"></span></div>
              <div className="profile-frame">
              <div className="profile-top"><span>PROFILE / 01</span><span>INTRODUCTION</span></div>
              <img className="profile-photo" src="/IMG_1389.JPG" alt="Aarif Khan" />
              <div className="profile-bottom"><strong>AARIF KHAN</strong><span>LEARN · CONTRIBUTE · GROW</span></div>
            </div>
            </div>
            <div className="floating-card float-one"><Users size={17}/> People-first approach</div>
            <div className="floating-card float-two"><Code2 size={17}/> Learning technology</div>
            <div className="visual-index">01 — PERSONAL PROFILE</div>
          </div>
          <a className="scroll-cue" href="#about"><span/> SCROLL TO EXPLORE <ArrowDownRight size={14}/></a>
        </section>


        <section className="content-section section-wrap" id="about">
          <div className="section-heading reveal"><p className="eyebrow">01 / ABOUT</p><h2>People, learning<br/><span className="muted">and progress.</span></h2></div>
          <div className="about-copy reveal">
            <p className="about-lead">I’m interested in how people learn, how organisations work and how technology can make everyday experiences better.</p>
            <p className="body-copy">My background in Management and my experience in education have helped me develop communication, student-support and coordination skills. I’m also building my technical knowledge through hands-on learning in web development and digital tools.</p>
            <div className="about-highlights">
              <div><span>01</span><strong>Management</strong><small>Academic foundation</small></div>
              <div><span>02</span><strong>Education</strong><small>Teaching & counselling</small></div>
              <div><span>03</span><strong>Technology</strong><small>Continuous learning</small></div>
            </div>
          </div>
        </section>

        <section className="content-section section-wrap experience-section" id="experience">
          <div className="section-heading reveal"><p className="eyebrow">02 / PROFESSIONAL EXPERIENCE</p><h2>Experience built<br/><span className="muted">around people.</span></h2><p className="body-copy">Practical experience in student guidance and classroom learning.</p></div>
          <div className="experience-list">
            {experiences.map((item, i) => <article className="experience-card reveal" key={item.organisation}>
              <div className="experience-number">0{i + 1}</div>
              <div className="experience-main"><div className="activity-meta">{item.period}</div><h3>{item.role}</h3><p className="experience-place">{item.organisation}</p><p className="body-copy">{item.summary}</p><div className="experience-tags">{item.tags.map(tag => <span key={tag}>{tag}</span>)}</div></div>
              <div className="experience-icon"><BriefcaseBusiness size={22}/></div>
            </article>)}
          </div>
        </section>

        <section className="content-section section-wrap projects-section" id="projects">
          <div className="section-heading reveal"><p className="eyebrow">03 / SELECTED PROJECT</p><h2>Learning by<br/><span className="muted">building things.</span></h2><p className="body-copy">A practical project connecting technology, research and a local community topic.</p></div>
          <article className="project-card reveal">
            <div className="project-topline"><span>STUDENT PROJECT · SDG 6</span><span>2026</span></div>
            <div className="project-mark"><BookOpen size={28}/></div>
            <h3>Golbazar Municipality — Groundwater Watch</h3>
            <p className="body-copy">A responsive information site that makes published groundwater-level readings from separately identified monitoring wells across Golbazar Municipality easier to explore. Includes searchable records, filters, sorting, summary calculations, themes and an interactive chart.</p>
            <div className="experience-tags"><span>HTML · CSS · JavaScript</span><span>Data visualisation</span><span>SDG 6</span></div>
            <a className="project-link" href="https://github.com/aarifk1704/sdg-local-impact" target="_blank" rel="noopener noreferrer">Explore project on GitHub <ArrowUpRight size={16}/></a>
          </article>
        </section>

        <section className="content-section section-wrap education-section" id="education">
          <div className="section-heading reveal"><p className="eyebrow">03 / EDUCATION & TRAINING</p><h2>Learning that<br/><span className="muted">shapes my path.</span></h2></div>
          <div className="education-list">
            {education.map((item, i) => <article className="education-card reveal" key={item.title}><div className="education-icon"><item.Icon size={20}/></div><div><p className="activity-meta">{item.period}</p><h3>{item.title}</h3><p>{item.place}</p></div><span className="education-index">0{i + 1}</span></article>)}
          </div>
        </section>

        <section className="content-section section-wrap cv-section" id="cv">
          <div className="cv-panel reveal">
            <div className="cv-copy"><p className="eyebrow">04 / CURRICULUM VITAE</p><h2>A closer look<br/><span className="muted">at my journey.</span></h2><p className="body-copy">Explore my education, professional experience, leadership activities and skills in one document.</p>
              <a className="button button-primary" href="/aarif-cv.html" target="_blank" rel="noopener noreferrer"><Download size={17}/> View / Download CV <ArrowUpRight size={15}/></a>
            </div>
            <div className="cv-document"><div className="cv-paper"><div className="cv-paper-top"><span>CURRICULUM VITAE</span><FileText size={22}/></div><h3>Aarif Khan</h3><p>Management & Technology Enthusiast</p><div className="cv-rule"></div><div className="cv-lines"><i></i><i></i><i></i><i></i><i></i></div><div className="cv-paper-bottom">EDUCATION · EXPERIENCE · SKILLS</div></div><div className="cv-stamp">PDF<br/>CV</div></div>
          </div>
        </section>

        <section className="content-section section-wrap skills-section">
          <div className="section-heading reveal"><p className="eyebrow">05 / SKILLS & INTERESTS</p><h2>What I bring<br/><span className="muted">and what I’m building.</span></h2></div>
          <div className="skills-grid reveal">
            <div className="skill-card"><Users size={21}/><h3>People skills</h3><p>Communication · Active listening · Student guidance · Coordination · Teamwork</p></div>
            <div className="skill-card"><Code2 size={21}/><h3>Technical learning</h3><p>HTML · CSS · JavaScript · React · MySQL · Git & GitHub</p></div>
            <div className="skill-card"><Sparkles size={21}/><h3>Interests</h3><p>Business · Management · Web development · Digital tools</p></div>
          </div>
        </section>

        <section className="contact-section section-wrap" id="contact">
          <p className="eyebrow reveal">06 / GET IN TOUCH</p><h2 className="reveal">Let’s make<br/><span className="accent">something meaningful.</span></h2>
          <p className="body-copy contact-copy reveal">For opportunities, collaboration or a conversation, feel free to reach out.</p>
          <div className="contact-layout reveal">
            <a className="contact-email" href="mailto:aarifk1704@gmail.com"><Mail size={19}/><span><small>EMAIL</small>aarifk1704@gmail.com</span><ArrowUpRight size={17}/></a>
            <a className="contact-email" href="tel:+9779826713034"><Phone size={19}/><span><small>PHONE</small>+977 9826713034</span><ArrowUpRight size={17}/></a>

          </div>
          <div className="social-footer"><span>CONNECT WITH ME</span>{socials.map(({name,href,Icon}) => <a key={name} href={href} target="_blank" rel="noopener noreferrer"><Icon size={16}/>{name}<ExternalLink size={12}/></a>)}</div>
        </section>

        <div className="creative-studio-section" id="studio">
          <div className="studio-page-heading"><button type="button" className="button button-ghost" onClick={() => { setActiveView('portfolio'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>← Back to portfolio</button><p className="eyebrow">CREATIVE STUDIO</p><h1>Fluid Art Canvas</h1><p className="body-copy">Create flowing colours, floral patterns and your own artwork.</p></div>
          <FluidCanvas />
        </div>
      </main>
      <footer className="footer section-wrap"><a className="brand" href="#home"><span className="brand-mark">AK</span><span>AARIF KHAN<span className="brand-dot">.</span></span></a><span>Designed with intention. Built with curiosity.</span><div className="visitor-count"><span>VISITORS</span><img src="https://visitor-badge.laobi.icu/badge?page_id=aarifk.com.np&left_text=visitors&left_color=555555&right_color=2f9d8f" alt="Portfolio visitor counter" loading="lazy"/></div><a href="#home">BACK TO TOP ↑</a></footer>
    </div>
  );
}

export default App;
