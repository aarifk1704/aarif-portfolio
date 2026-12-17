import { useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Github, Linkedin, Mail, Menu, X, Code2, Sparkles, Layers3, Download } from 'lucide-react';

const skills = ['HTML', 'CSS', 'JavaScript', 'React', 'MySQL', 'Git & GitHub'];
const projects = [
  { number: '01', title: 'Project One', type: 'Web application', description: 'A space for a project you are proud of. Add a short explanation of what you built and the problem it solves.', tags: ['React', 'CSS'], link: '#' },
  { number: '02', title: 'Project Two', type: 'Frontend project', description: 'Showcase another project here. Replace this sample content with your own work, screenshots and live link.', tags: ['JavaScript', 'HTML'], link: '#' },
  { number: '03', title: 'Project Three', type: 'Database project', description: 'Use this card to highlight a database or full-stack project as your experience grows.', tags: ['MySQL', 'Development'], link: '#' }
];

function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);
  return (
    <div className="site-shell">
      <header className="topbar">
        <a className="brand" href="#home" onClick={closeMenu}><span className="brand-mark">A.</span><span>AARIF<span className="brand-dot">.</span></span></a>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">{menuOpen ? <X /> : <Menu />}</button>
        <nav className={menuOpen ? 'nav nav-open' : 'nav'}>
          {['About', 'Skills', 'Projects', 'Contact'].map(item => <a key={item} href={'#' + item.toLowerCase()} onClick={closeMenu}>{item}</a>)}
          <a className="nav-cta" href="#contact" onClick={closeMenu}>Let's talk <ArrowUpRight size={15} /></a>
        </nav>
      </header>

      <main>
        <section className="hero section-wrap" id="home">
          <div className="hero-copy">
            <div className="eyebrow"><span className="status-dot" /> AVAILABLE TO LEARN & COLLABORATE</div>
            <p className="intro">Hello, I'm</p>
            <h1>Aarif<span className="accent"> Khan.</span></h1>
            <h2>Aspiring <span>Web Developer</span></h2>
            <p className="hero-description">I enjoy turning ideas into clean, thoughtful digital experiences. I'm learning, building, and always looking for the next problem to solve.</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#projects">Explore my work <ArrowUpRight size={17} /></a>
              <a className="button button-ghost" href="#contact">Get in touch <ArrowDownRight size={17} /></a>
            </div>
            <div className="social-row">
              <a href="https://github.com/aarifk1704" target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={18}/></a>
              <a href="mailto:hello@aarifk.com.np" aria-label="Email"><Mail size={18}/></a>
              <span className="social-note">Based in Nepal · Open to opportunities</span>
            </div>
          </div>
          <div className="hero-art" aria-label="Decorative initials AK">
            <div className="orbit orbit-one"></div><div className="orbit orbit-two"></div>
            <div className="hero-glow"></div>
            <div className="initial-card"><span className="initial-small">PORTFOLIO / 2026</span><strong>AK<span>.</span></strong><span className="initial-caption">DESIGN · CODE · CREATE</span></div>
            <div className="float-chip chip-top"><Code2 size={16}/> Building with purpose</div>
            <div className="float-chip chip-bottom"><Sparkles size={16}/> Always learning</div>
          </div>
          <a className="scroll-cue" href="#about"><span></span> SCROLL TO EXPLORE</a>
        </section>

        <section className="content-section section-wrap" id="about">
          <div className="section-heading"><p className="eyebrow">01 / A LITTLE ABOUT ME</p><h2>Curious mind.<br/><span className="muted">Builder's mindset.</span></h2></div>
          <div className="about-content"><p className="about-lead">I'm Aarif, an aspiring web developer with an interest in creating useful and engaging experiences on the web.</p><p className="body-copy">I'm developing my skills in frontend technologies, learning how applications work behind the scenes, and putting that knowledge into practice through personal projects. This portfolio is where I'll share that journey.</p><a className="text-link" href="#contact">More about my journey <ArrowUpRight size={16}/></a></div>
        </section>

        <section className="content-section section-wrap skills-section" id="skills">
          <div className="section-heading"><p className="eyebrow">02 / WHAT I WORK WITH</p><h2>Tools of my<br/><span className="muted">trade.</span></h2></div>
          <div className="skills-content"><p className="body-copy">Technologies I'm currently learning and using to bring ideas to life.</p><div className="skill-grid">{skills.map((skill, i) => <div className="skill-card" key={skill}><span>0{i + 1}</span><strong>{skill}</strong><ArrowUpRight size={16}/></div>)}</div></div>
        </section>

        <section className="content-section section-wrap projects-section" id="projects">
          <div className="projects-heading"><div><p className="eyebrow">03 / SELECTED WORK</p><h2>Things I've<br/><span className="muted">been building.</span></h2></div><p className="body-copy project-note">A growing collection of experiments and projects. More work will be added as I build.</p></div>
          <div className="project-list">{projects.map(project => <article className="project-card" key={project.number}><div className="project-number">{project.number}</div><div className="project-main"><p className="project-type">{project.type}</p><h3>{project.title}</h3><p className="body-copy">{project.description}</p><div className="tag-row">{project.tags.map(tag => <span key={tag}>{tag}</span>)}</div></div><a className="project-link" href={project.link} aria-label={'Open ' + project.title}><ArrowUpRight/></a></article>)}</div>
        </section>

        <section className="contact-section section-wrap" id="contact">
          <p className="eyebrow">04 / HAVE A PROJECT IN MIND?</p><h2>Let's make<br/><span className="accent">something good.</span></h2>
          <p className="body-copy contact-copy">Have an idea, an opportunity, or just want to connect? I'd be happy to hear from you.</p>
          <a className="button button-primary contact-button" href="mailto:hello@aarifk.com.np">Say hello <Mail size={17}/></a>
          <div className="contact-bottom"><span>NEPAL · 2026</span><a href="https://github.com/aarifk1704" target="_blank" rel="noreferrer"><Github size={17}/> GitHub <ArrowUpRight size={14}/></a></div>
        </section>
      </main>
      <footer className="footer section-wrap"><a className="brand" href="#home"><span className="brand-mark">A.</span><span>AARIF<span className="brand-dot">.</span></span></a><span>Designed & built with curiosity.</span><a href="#home">BACK TO TOP ↑</a></footer>
    </div>
  );
}
export default App;