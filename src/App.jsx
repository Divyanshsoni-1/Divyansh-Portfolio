import heroPortrait from "./assets/hero-portrait.webp.jpg";
import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import "./App.css";

const sections = [
  { name: "Home", path: "/" },
  { name: "About", path: "/about" },
  { name: "Photography", path: "/photography" },
  { name: "Social Media", path: "/social-media" },
  { name: "Videography", path: "/videography" },
  { name: "Tech", path: "/tech" },
  { name: "Creative Skills", path: "/skills" },
  { name: "Experience", path: "/experience" },
  { name: "Contact", path: "/contact" },
];


function Home() {
  return (
    <main className="hero-section">
      <div className="hero-content">
        <p className="eyebrow">CREATIVE PROFESSIONAL · TECH ENTHUSIAST</p>

        <h1>
          DIVYANSH
          <br />
          SONI<span>.</span>
        </h1>

        <p className="hero-description">
          I create visual stories, build digital experiences
          and bring creative ideas to life through technology.
        </p>

        <div className="hero-tags">
          <span>Photography</span>
          <span>Social Media</span>
          <span>Videography</span>
          <span>Technology</span>
        </div>

        <div className="hero-actions">
          <a href="/photography" className="hero-button">
            EXPLORE MY WORK ↗
          </a>
          <a href="/contact" className="hero-contact">
            LET'S CONNECT
          </a>
        </div>

        <p className="hero-index">PORTFOLIO — 2026</p>
      </div>

      <div className="hero-image-wrap">
        <img
          src={heroPortrait}
          alt="Divyansh Soni"
          className="hero-image"
        />
        <span className="image-caption">JAIPUR, INDIA — CREATIVE JOURNEY</span>
      </div>
    </main>
  );
}


function SectionPage({ title, description }) {
  return (
    <main className="page section-page">
      <p className="eyebrow">EXPLORE MY WORK</p>
      <h1>{title}<span>.</span></h1>
      <p className="intro">{description}</p>
    </main>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <header className="topbar">
          <NavLink to="/" className="brand">DS<span>.</span></NavLink>
          <span className="availability">PORTFOLIO · 2026</span>
        </header>

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<SectionPage title="About Me" description="My journey, background and creative approach." />} />
          <Route path="/photography" element={<SectionPage title="Photography" description="A collection of moments, stories and perspectives." />} />
          <Route path="/social-media" element={<SectionPage title="Social Media Management" description="Strategy, content, community and brand growth." />} />
          <Route path="/videography" element={<SectionPage title="Videography" description="Visual storytelling through motion." />} />
          <Route path="/tech" element={<SectionPage title="Tech & Development" description="Code, technology, data science and projects." />} />
          <Route path="/skills" element={<SectionPage title="Creative Skills" description="My creative tools, editing workflow and technical skills." />} />
          <Route path="/experience" element={<SectionPage title="Experience" description="My work, collaborations and milestones." />} />
          <Route path="/contact" element={<SectionPage title="Let's Connect" description="Have a project or collaboration in mind? Let's talk." />} />
        </Routes>

        <nav className="bottom-nav">
          {sections.map((section) => (
            <NavLink
              key={section.path}
              to={section.path}
              end={section.path === "/"}
              className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
            >
              {section.name}
            </NavLink>
          ))}
        </nav>
      </div>
    </BrowserRouter>
  );
}

export default App;
