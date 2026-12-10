import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Routes, Route, NavLink, useLocation } from "react-router-dom";
import HomeHero from "./components/HomeHero";
import PhotographyPage from "./pages/PhotographyPage";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";
import SocialMediaPage from "./pages/SocialMediaPage";
import VideographyPage from "./pages/VideographyPage";
import TechPage from "./pages/TechPage";
import ExperiencePage from "./pages/ExperiencePage";
import SkillsPage from "./pages/SkillsPage";
import AdminRouteFallback from "./admin/components/AdminRouteFallback";
import { trackPageView } from "./utils/analyticsTracker";
import "./App.css";

const AdminRoutes = lazy(() => import("./admin/AdminRoutes"));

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

function AppShell() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    if (pathname === "/admin" || pathname.startsWith("/admin/")) {
      return;
    }
    trackPageView(pathname, search);
  }, [pathname, search]);

  if (pathname === "/") {
    return (
      <Routes>
        <Route path="/" element={<HomeHero sections={sections} />} />
      </Routes>
    );
  }

  if (pathname === "/photography") {
    return (
      <Routes>
        <Route path="/photography" element={<PhotographyPage sections={sections} />} />
      </Routes>
    );
  }

  if (pathname === "/about") {
    return (
      <Routes>
        <Route path="/about" element={<AboutPage sections={sections} />} />
      </Routes>
    );
  }

  if (pathname === "/contact") {
    return (
      <Routes>
        <Route path="/contact" element={<ContactPage sections={sections} />} />
      </Routes>
    );
  }

  if (pathname === "/social-media") {
    return (
      <Routes>
        <Route path="/social-media" element={<SocialMediaPage sections={sections} />} />
      </Routes>
    );
  }

  if (pathname === "/videography") {
    return (
      <Routes>
        <Route path="/videography" element={<VideographyPage sections={sections} />} />
      </Routes>
    );
  }

  if (pathname === "/tech") {
    return (
      <Routes>
        <Route path="/tech" element={<TechPage sections={sections} />} />
      </Routes>
    );
  }

  if (pathname === "/experience") {
    return (
      <Routes>
        <Route path="/experience" element={<ExperiencePage sections={sections} />} />
      </Routes>
    );
  }

  if (pathname === "/skills") {
    return (
      <Routes>
        <Route path="/skills" element={<SkillsPage sections={sections} />} />
      </Routes>
    );
  }

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return (
      <Suspense fallback={<AdminRouteFallback />}>
        <AdminRoutes />
      </Suspense>
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <NavLink to="/" className="brand">DS<span>.</span></NavLink>
        <span className="availability">PORTFOLIO · 2026</span>
      </header>

      <Routes>
        <Route path="/" element={<HomeHero sections={sections} />} />
        <Route path="/about" element={<AboutPage sections={sections} />} />
        <Route path="/photography" element={<PhotographyPage sections={sections} />} />
        <Route path="/social-media" element={<SocialMediaPage sections={sections} />} />
        <Route path="/videography" element={<VideographyPage sections={sections} />} />
        <Route path="/tech" element={<TechPage sections={sections} />} />
        <Route path="/skills" element={<SkillsPage sections={sections} />} />
        <Route path="/experience" element={<ExperiencePage sections={sections} />} />
        <Route path="/contact" element={<ContactPage sections={sections} />} />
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
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}

export default App;
