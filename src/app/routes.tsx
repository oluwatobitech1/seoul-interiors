import {
  createBrowserRouter,
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
  useParams,
} from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  ExternalLink,
  Filter,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageCircle,
  Moon,
  Pencil,
  Phone,
  Play,
  Plus,
  Search,
  Settings,
  Sun,
  Trash2,
  X,
} from "lucide-react";
import { CSSProperties, FormEvent, ReactNode, useEffect, useRef, useState } from "react";
import { contact, faqs, projects as initialProjects, services as initialServices } from "./data";
import { videos, type ProjectVideo } from "./videos";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": ["Organization", "LocalBusiness"],
  name: contact.name,
  url: `https://${contact.website}`,
  telephone: contact.phone,
  email: contact.email,
  address: { "@type": "PostalAddress", streetAddress: contact.address, addressCountry: "NG" },
};

type Enquiry = {
  id: string;
  name: string;
  phone: string;
  email: string;
  service: string;
  location: string;
  projectType: string;
  description: string;
  contactMethod: string;
  status: string;
  createdAt: string;
};

const load = <T,>(key: string, fallback: T): T => {
  try {
    return JSON.parse(localStorage.getItem(key) || "") as T;
  } catch {
    return fallback;
  }
};

function useDocumentMeta(title: string, description: string) {
  useEffect(() => {
    document.title = `${title} | Seoul Interiors`;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "description");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", description);
  }, [title, description]);
}

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link to="/" className="logo-link" aria-label="Seoul Interiors home">
      <img className={compact ? "logo compact" : "logo"} src="/assets/seoul-logo.png" alt="Seoul Interiors — Design. Furnish. Live Better." />
    </Link>
  );
}

function ThemeToggle({ mobile = false }: { mobile?: boolean }) {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === "dark");
  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.dataset.theme = next ? "dark" : "light";
    localStorage.setItem("seoul-theme", next ? "dark" : "light");
  };
  return (
    <button className={mobile ? "theme-toggle mobile" : "theme-toggle"} onClick={toggle} aria-label={`Switch to ${dark ? "light" : "dark"} mode`}>
      {dark ? <Sun size={18} /> : <Moon size={18} />}
      {mobile && <span>{dark ? "Light mode" : "Dark mode"}</span>}
    </button>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const firstMobileLinkRef = useRef<HTMLAnchorElement>(null);
  const closeMenu = () => {
    setOpen(false);
    setServicesOpen(false);
  };
  const location = useLocation();
  useEffect(() => {
    setOpen(false);
    setServicesOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [location.pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenu();
      if (event.key === "Tab" && open) {
        const focusable = [
          menuButtonRef.current,
          ...document.querySelectorAll<HTMLElement>(
            "#mobile-menu a[href], #mobile-menu button:not([disabled])",
          ),
        ].filter((element): element is HTMLElement => Boolean(element));
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    const fn = () => setScrolled(window.scrollY > 24);
    fn();
    window.addEventListener("scroll", fn, { passive: true });
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("scroll", fn);
    };
  }, [open]);
  useEffect(() => {
    if (open) {
      const focusTimer = window.setTimeout(() => {
        const firstLink =
          firstMobileLinkRef.current ??
          document.querySelector<HTMLAnchorElement>("#mobile-menu .mobile-primary-link");
        firstLink?.focus();
      }, 80);
      return () => window.clearTimeout(focusTimer);
    } else if (document.activeElement?.closest("#mobile-menu")) {
      menuButtonRef.current?.focus();
    }
  }, [open]);
  const links = [
    { desktop: "Home", mobile: "Home", path: "/" },
    { desktop: "About", mobile: "About Us", path: "/about" },
    { desktop: "Services", mobile: "Services", path: "/services" },
    { desktop: "Projects", mobile: "Our Projects", path: "/projects" },
    { desktop: "Videos", mobile: "Project Videos", path: "/videos" },
    { desktop: "FAQs", mobile: "FAQs", path: "/faqs" },
    { desktop: "Contact", mobile: "Contact Us", path: "/contact" },
  ];
  return (
    <header className={`site-header ${scrolled ? "scrolled" : ""} ${open ? "menu-open" : ""}`}>
      <div className="nav-wrap">
        <Logo />
        <nav className="desktop-nav" aria-label="Primary navigation">
          {links.map((link) => <NavLink key={link.path} to={link.path} end={link.path === "/"}>{link.desktop}</NavLink>)}
        </nav>
        <div className="nav-actions">
          <a className="whatsapp-mini" href={contact.whatsapp} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"><MessageCircle size={19} /></a>
          <ThemeToggle />
          <Link className="button small" to="/contact">Book a Consultation</Link>
          <button ref={menuButtonRef} className={`menu-toggle ${open ? "is-open" : ""}`} onClick={() => open ? closeMenu() : setOpen(true)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close navigation menu" : "Open navigation menu"}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      <div
        id="mobile-menu"
        className={`mobile-nav ${open ? "open" : ""}`}
        aria-hidden={!open}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        onClick={(event) => {
          if (event.target === event.currentTarget) closeMenu();
        }}
      >
        <nav aria-label="Mobile navigation">
          <div className="mobile-menu-layout">
            <div className="mobile-menu-main">
              <p className="mobile-menu-label">Explore Seoul Interiors</p>
              <div className="mobile-menu-links">
                {links.map((link, i) => link.path === "/services" ? (
                  <div className={`mobile-services ${servicesOpen ? "open" : ""}`} key={link.path}>
                    <div className="mobile-services-row">
                      <NavLink
                        className="mobile-primary-link"
                        style={{ "--menu-delay": `${i * 55}ms` } as CSSProperties}
                        to={link.path}
                        onClick={closeMenu}
                      >
                        {link.mobile}
                      </NavLink>
                      <button
                        type="button"
                        aria-expanded={servicesOpen}
                        aria-controls="mobile-services-submenu"
                        aria-label={servicesOpen ? "Collapse services submenu" : "Expand services submenu"}
                        onClick={() => setServicesOpen(!servicesOpen)}
                      >
                        <ChevronDown size={20} />
                      </button>
                    </div>
                    <div id="mobile-services-submenu" className="mobile-services-submenu" aria-hidden={!servicesOpen}>
                      <div>
                        {initialServices.map((service) => (
                          <NavLink key={service.slug} to={`/services/${service.slug}`} onClick={closeMenu}>
                            {service.title}
                          </NavLink>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <NavLink
                    ref={i === 0 ? firstMobileLinkRef : undefined}
                    className="mobile-primary-link"
                    style={{ "--menu-delay": `${i * 55}ms` } as CSSProperties}
                    key={link.path}
                    to={link.path}
                    end={link.path === "/"}
                    onClick={closeMenu}
                  >
                    <span>{link.mobile}</span>
                    <ArrowRight size={17} />
                  </NavLink>
                ))}
              </div>
            </div>
            <div className="mobile-menu-bottom">
              <ThemeToggle mobile />
              <div className="mobile-menu-actions">
                <Link className="button" to="/contact" onClick={closeMenu}>Book a Consultation</Link>
                <a className="button secondary" href={contact.whatsapp} target="_blank" rel="noreferrer" onClick={closeMenu}><MessageCircle size={17} /> WhatsApp</a>
              </div>
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-main shell">
        <div className="footer-brand"><Logo /><p>Thoughtful interior design, furnishing, installation and finishing for comfortable Nigerian spaces.</p></div>
        <div><h3>Explore</h3><Link to="/">Home</Link><Link to="/about">About Us</Link><Link to="/services">Services</Link><Link to="/projects">Our Projects</Link><Link to="/videos">Project Videos</Link><Link to="/faqs">FAQs</Link></div>
        <div><h3>Our Services</h3>{initialServices.map((s) => <Link key={s.slug} to={`/services/${s.slug}`}>{s.title}</Link>)}</div>
        <address><h3>Contact</h3><a href={contact.phoneLink}>{contact.phone}</a><a href={`mailto:${contact.email}`}>{contact.email}</a><span>{contact.address}</span></address>
      </div>
      <div className="footer-bottom shell"><span>© 2026 Seoul Interiors. All rights reserved.</span><div><Link to="/privacy-policy">Privacy Policy</Link><Link to="/terms">Terms & Conditions</Link><Link to="/admin">Admin</Link></div></div>
    </footer>
  );
}

function FloatingContact() {
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<"choice" | "ai">("choice");
  const [messages, setMessages] = useState<{ from: string; text: string }[]>([
    { from: "bot", text: "Welcome. I’m the Seoul Interiors demo assistant. How can I help with your space?" },
  ]);
  const prompts: Record<string, string> = {
    "What services do you offer?": "Seoul Interiors offers interior decoration, curtains and blinds, wardrobe installation, painting and wall finishing, and full interior makeovers.",
    "I need help decorating my living room.": "We can help coordinate your living-room layout, furniture, colour, lighting and styling. Start with a consultation so the team can understand your space.",
    "Do you install wardrobes?": "Yes. We plan storage, optimise the available space, coordinate the finish and complete the agreed installation.",
    "How do I request a quotation?": "Send your project details through the contact form or WhatsApp. The team will clarify the scope before preparing a quotation.",
    "How can I contact your team?": `Call or WhatsApp ${contact.phone}, email ${contact.email}, or visit ${contact.address}`,
  };
  const ask = (p: string) => setMessages((m) => [...m, { from: "user", text: p }, { from: "bot", text: prompts[p] }]);
  return (
    <div className="floating-contact">
      <div className={`contact-panel ${open ? "open" : ""}`} role="dialog" aria-label="Contact Seoul Interiors">
        <div className="panel-head"><div><small>SEOUL INTERIORS</small><strong>{view === "ai" ? "Local assistant" : "How can we help?"}</strong></div><button onClick={() => setOpen(false)} aria-label="Close contact panel"><X size={19} /></button></div>
        {view === "choice" ? (
          <div className="contact-choices">
            <button onClick={() => setView("ai")}><MessageCircle /><span><strong>AI Assistant</strong><small>Explore services and contact information</small></span><ArrowRight /></button>
            <a href={contact.whatsapp} target="_blank" rel="noreferrer"><Phone /><span><strong>WhatsApp</strong><small>Contact the business directly</small></span><ExternalLink /></a>
            <p>This assistant uses predefined local responses; no AI service is connected.</p>
          </div>
        ) : (
          <div className="assistant">
            <button className="back-link" onClick={() => setView("choice")}><ArrowLeft size={15} /> Contact options</button>
            <div className="messages">{messages.map((m, i) => <p key={i} className={m.from}>{m.text}</p>)}</div>
            <div className="prompts">{Object.keys(prompts).map((p) => <button key={p} onClick={() => ask(p)}>{p}</button>)}</div>
            <a className="button small" href={contact.whatsapp} target="_blank" rel="noreferrer">Contact the team</a>
          </div>
        )}
      </div>
      <button className="floating-button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Open contact options">{open ? <X /> : <MessageCircle />}</button>
    </div>
  );
}

function CookieConsent() {
  const [visible, setVisible] = useState(() => { try { return !localStorage.getItem("seoul-cookie"); } catch { return true; } });
  const [manage, setManage] = useState(false);
  const save = (value: string) => { setVisible(false); try { localStorage.setItem("seoul-cookie", value); } catch {} };
  if (!visible) return null;
  return (
    <div className="cookie-banner">
      <strong>Your privacy, considered.</strong>
      <p>We use essential local storage to remember preferences and support this interactive demo.</p>
      {manage && <label className="cookie-option"><input type="checkbox" checked disabled /> Essential storage <small>Always active</small></label>}
      <div><button className="button small" onClick={() => save("all")}>Accept All</button><button className="text-button" onClick={() => save("essential")}>Reject Optional</button><button className="text-button" onClick={() => setManage(!manage)}>Manage Preferences</button></div>
    </div>
  );
}

function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => { const fn = () => setShow(window.scrollY > 600); window.addEventListener("scroll", fn, { passive: true }); return () => window.removeEventListener("scroll", fn); }, []);
  return <button className={`back-top ${show ? "show" : ""}`} onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Back to top"><ArrowUp /></button>;
}

function PublicLayout() {
  const location = useLocation();
  useEffect(() => {
    const motionTargets = document.querySelectorAll(
      ".reveal, .service-row, .value, .process-grid > div, .project-tile, .portfolio-card, .story > *, .split-content .shell > div, .mini-gallery > img, .contact-layout > *, .related a",
    );
    motionTargets.forEach((element, index) => {
      element.classList.add("motion-reveal");
      (element as HTMLElement).style.setProperty("--reveal-delay", `${Math.min(index % 5, 4) * 70}ms`);
    });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      motionTargets.forEach((element) => element.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    motionTargets.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [location.pathname]);

  useEffect(() => {
    const heroImage = document.querySelector<HTMLElement>(".hero-image");
    if (!heroImage || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        const travel = Math.min(window.scrollY * 0.095, 54);
        heroImage.style.setProperty("--hero-parallax", `${travel}px`);
        frame = 0;
      });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [location.pathname]);
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      <Header />
      <main key={location.pathname} className="page-enter"><Outlet /></main>
      <Footer />
      <FloatingContact />
      <CookieConsent />
      <BackToTop />
    </>
  );
}

function Eyebrow({ children }: { children: ReactNode }) { return <p className="eyebrow"><span />{children}</p>; }
function SectionHead({ eyebrow, title, copy }: { eyebrow: string; title: string; copy?: string }) {
  return <div className="section-head reveal"><Eyebrow>{eyebrow}</Eyebrow><h2>{title}</h2>{copy && <p>{copy}</p>}</div>;
}
function ArrowLink({ to, children }: { to: string; children: ReactNode }) { return <Link className="arrow-link" to={to}>{children}<ArrowRight size={17} /></Link>; }

function Home() {
  useDocumentMeta("Luxury Interior Design in Lokoja", "Seoul Interiors creates thoughtful, comfortable Nigerian interiors through decoration, furnishing, installation and finishing.");
  return (
    <>
      <section className="hero shell">
        <div className="hero-copy">
          <Eyebrow>Interior design · Lokoja, Nigeria</Eyebrow>
          <h1><span>Beautiful Spaces.</span><span><em>Thoughtfully</em> Designed.</span></h1>
          <p>Transform your home or workspace with elegant interior design, quality furnishing and carefully executed finishing solutions by Seoul Interiors.</p>
          <div className="hero-actions"><Link className="button" to="/services">Explore Our Services <ArrowRight size={18} /></Link><Link className="button secondary" to="/contact">Book a Consultation</Link></div>
          <a className="whatsapp-link" href={contact.whatsapp} target="_blank" rel="noreferrer"><MessageCircle size={17} /> Chat with us on WhatsApp</a>
        </div>
        <div className="hero-visual">
          <div className="hero-image"><img src="/assets/curtains-taupe.jpg" alt="Elegant taupe curtains and sheers in a bright Nigerian home" /></div>
          <div className="hero-note"><span>01</span><p>Spaces shaped around the way you live.</p></div>
          <span className="gold-line" />
        </div>
        <a href="#intro" className="scroll-cue"><span /> Scroll to explore</a>
      </section>

      <section id="intro" className="intro section shell">
        <div className="intro-collage reveal" aria-label="Seoul Interiors material and installation details">
          <figure><img loading="lazy" src="/assets/wall-finish.jpg" alt="Marble-inspired wall finishing detail by Seoul Interiors" /><figcaption>Material detail · 01</figcaption></figure>
          <figure><img loading="lazy" src="/assets/curtains-charcoal.jpg" alt="Charcoal curtain installation in a Nigerian home" /><figcaption>Window styling · 02</figcaption></figure>
          <span className="intro-monogram" aria-hidden="true">SI</span>
        </div>
        <div className="intro-copy reveal">
          <Eyebrow>Our point of view</Eyebrow>
          <h2>Where Comfort Meets <em>Exceptional Design</em></h2>
          <p>Seoul Interiors creates warm, functional environments through thoughtful decoration, furnishing, installation and finishing. We listen first, consider every practical detail and shape a design direction that feels natural to the people who will use the space.</p>
          <ArrowLink to="/about">Discover Our Story</ArrowLink>
        </div>
      </section>

      <section className="section services-section">
        <div className="shell"><SectionHead eyebrow="What we do" title="Thoughtful Design. Beautiful Execution." copy="Focused services that can stand alone or come together as a complete interior transformation." />
          <div className="service-editorial">{initialServices.map((s, i) => (
            <Link to={`/services/${s.slug}`} className={`service-card reveal ${i % 2 ? "offset" : ""}`} key={s.slug}>
              <div className="image-wrap"><img loading="lazy" src={s.image} alt={`${s.title} by Seoul Interiors`} /><span>0{i + 1}</span></div>
              <div><h3>{s.title}</h3><p>{s.description.split(".")[0]}.</p><span className="card-link">View Service <ArrowRight size={16} /></span></div>
            </Link>
          ))}</div>
        </div>
      </section>

      <section className="section projects-preview shell">
        <SectionHead eyebrow="Selected work & studies" title="Spaces That Inspire" copy="A selection of verified installation photography and clearly identified illustrative product studies." />
        <div className="editorial-grid">
          {initialProjects.slice(0, 5).map((p, i) => <Link className={`project-tile tile-${i + 1}`} to={`/projects/${p.slug}`} key={p.slug}><img loading="lazy" src={p.image} alt={p.alt} /><div><small>{p.category}</small><h3>{p.title}</h3><span>{i > 3 ? "Illustrative study" : "View details"}</span></div></Link>)}
        </div>
        <ArrowLink to="/projects">Explore the Portfolio</ArrowLink>
      </section>

      {videos.length > 0 && (
        <section className="section video-preview shell">
          <SectionHead eyebrow="Work in motion" title="Watch Our Work" copy="Short videos from Seoul Interiors projects: installations, finishes and completed spaces." />
          <VideoGrid items={videos.slice(0, 6)} />
          <ArrowLink to="/videos">See All Project Videos</ArrowLink>
        </section>
      )}

      <section className="section values">
        <div className="shell"><SectionHead eyebrow="Why Seoul Interiors" title="Designed Around Your Lifestyle" />
          <div className="value-grid">{["Thoughtful Design Approach", "Attention to Detail", "Functional and Beautiful Spaces", "Quality Finishing", "Personalised Service", "Professional Project Coordination"].map((v, i) => <div className="value" key={v}><span>0{i + 1}</span><h3>{v}</h3><p>Every decision is considered in relation to your space, needs and agreed design direction.</p></div>)}</div>
        </div>
      </section>

      <section className="section process shell">
        <SectionHead eyebrow="How it works" title="From Vision to Beautiful Reality" />
        <div className="process-grid">{[
          ["Consultation", "Understand your needs, preferences, space and project objectives."],
          ["Design Planning", "Develop an appropriate direction and discuss the proposed scope."],
          ["Execution", "Coordinate the agreed furnishing, installation and finishing work."],
          ["Final Review", "Review the completed work and address agreed finishing details."],
        ].map(([t, d], i) => <div key={t}><span>0{i + 1}</span><h3>{t}</h3><p>{d}</p></div>)}</div>
      </section>

      <section className="section testimonial-placeholder"><div className="shell"><SectionHead eyebrow="Client reflections" title="What Our Clients Say" /><div className="placeholder-state"><span>“</span><h3>Client stories are being prepared.</h3><p>Verified testimonials can be published from the admin demo when supplied. We never create or present fictional reviews.</p></div></div></section>
      <CTA />
    </>
  );
}

function CTA() {
  return <section className="cta"><div className="shell"><Eyebrow>Start a conversation</Eyebrow><h2>Let’s Create a Space <em>You’ll Love.</em></h2><p>Tell us about your space and what you would like to transform. Let’s start planning something beautiful.</p><div><Link className="button light" to="/contact">Book a Consultation <ArrowRight size={18} /></Link><a className="button outline-light" href={contact.whatsapp} target="_blank" rel="noreferrer">Chat on WhatsApp</a></div></div></section>;
}

function PageHero({ eyebrow, title, intro, image }: { eyebrow: string; title: string; intro: string; image?: string }) {
  return <section className={`page-hero shell ${image ? "has-image" : ""}`}><div><Eyebrow>{eyebrow}</Eyebrow><h1>{title}</h1><p className="direct-answer">{intro}</p></div>{image && <div className="page-hero-image"><img src={image} alt={`${title} by Seoul Interiors`} /></div>}</section>;
}

function About() {
  useDocumentMeta("About Us", "Learn how Seoul Interiors creates comfortable, functional and carefully finished spaces in Nigeria.");
  return <><PageHero eyebrow="About our studio" title="About Seoul Interiors" intro="Seoul Interiors is a Nigerian interior design and furnishing business helping clients transform homes and workspaces through interior decoration, curtains and blinds, wardrobe installation, painting, wall finishing and complete makeovers. Our work begins with listening: we understand how a space should feel and function, then coordinate practical, visually balanced choices that support everyday life." image="/assets/wall-finish.jpg" />
    <section className="section story shell"><div className="story-image"><img src="/assets/curtains-charcoal.jpg" alt="Completed charcoal curtain installation in a Nigerian interior" /></div><div><Eyebrow>Who we are</Eyebrow><h2>Design with warmth, purpose and clarity.</h2><p>We approach interiors as lived environments, not display pieces. A successful room should feel composed and expressive while remaining practical for the people who use it.</p><h3>Our design philosophy</h3><p>Comfort and beauty are not competing ideas. We use proportion, material, colour and detail to bring them together with intention.</p></div></section>
    <section className="section split-content"><div className="shell"><div><span>01</span><h2>Our Approach to Interior Design</h2><p>We begin with your needs, the character of the space and an agreed project scope. This helps the design remain focused while giving every selection a clear reason.</p></div><div><span>02</span><h2>What We Do</h2><ul>{initialServices.map((s) => <li key={s.slug}><Link to={`/services/${s.slug}`}>{s.title}<ArrowRight size={16} /></Link></li>)}</ul></div><div><span>03</span><h2>Our Commitment to Quality</h2><p>We value careful planning, neat execution, responsive communication and a final review of agreed finishing details.</p></div></div></section><CTA /></>;
}

function Services() {
  useDocumentMeta("Interior Design Services", "Explore Seoul Interiors services: decoration, curtains and blinds, wardrobes, wall finishing and full makeovers.");
  return <><PageHero eyebrow="Our expertise" title="Interior Design Services" intro="Seoul Interiors offers focused services for clients improving one element of a room and coordinated support for more complete transformations. From window treatments and wardrobes to interior decoration and wall finishing, each service is planned around your space, practical needs and preferred atmosphere. Request a consultation to discuss the right scope for your project." image="/assets/blinds-gold.jpg" />
    <section className="section shell service-list">{initialServices.map((s, i) => <article key={s.slug} className="service-row"><div><span>0{i + 1}</span><Eyebrow>Seoul Interiors service</Eyebrow><h2>{s.title}</h2><p>{s.description}</p><ArrowLink to={`/services/${s.slug}`}>Explore {s.title}</ArrowLink></div><div className="image-wrap"><img loading="lazy" src={s.image} alt={`${s.title} service example`} /></div></article>)}</section><CTA /></>;
}

function ServiceDetail() {
  const { slug } = useParams();
  const service = initialServices.find((s) => s.slug === slug);
  if (!service) return <NotFound />;
  useDocumentMeta(service.title, service.intro);
  const others = initialServices.filter((s) => s.slug !== slug).slice(0, 3);
  return <><PageHero eyebrow="Seoul Interiors service" title={service.title} intro={service.intro} image={service.image} />
    <section className="section service-detail shell"><div className="service-body"><Eyebrow>About this service</Eyebrow><h2>A considered approach to every detail.</h2><p>{service.description}</p><h3>What the service can include</h3><ul className="check-list">{service.features.map((x) => <li key={x}><Check size={17} />{x}</li>)}</ul></div><aside><h3>How you benefit</h3>{service.benefits.map((x, i) => <p key={x}><span>0{i + 1}</span>{x}</p>)}<Link className="button" to="/contact">Request a Quote</Link></aside></section>
    <section className="section gallery-band"><div className="shell"><SectionHead eyebrow="Visual reference" title="Materials, Details & Finish" /><div className="mini-gallery">{initialProjects.slice(0, 3).map((p) => <img loading="lazy" key={p.slug} src={p.image} alt={p.alt} />)}</div><p className="disclosure">Some images are illustrative product studies and are not presented as completed Seoul Interiors projects.</p></div></section>
    <section className="section shell related"><SectionHead eyebrow="Continue exploring" title="Related Services" /><div>{others.map((s) => <Link key={s.slug} to={`/services/${s.slug}`}><span>{s.title}</span><ArrowRight /></Link>)}</div></section>
    <section className="section shell faq-compact"><SectionHead eyebrow="Service questions" title={`Questions About ${service.title}`} /><FAQList items={faqs.slice(0, 4)} /></section><CTA /></>;
}

function Projects() {
  useDocumentMeta("Our Projects", "Explore Seoul Interiors installation photography and illustrative interior product studies.");
  const categories = ["All Projects", "Living Rooms", "Bedrooms", "Kitchens", "Offices", "Curtains & Blinds", "Complete Makeovers"];
  const [filter, setFilter] = useState("All Projects");
  const filtered = filter === "All Projects" ? initialProjects : initialProjects.filter((p) => p.category === filter);
  return <><PageHero eyebrow="Portfolio" title="Our Projects" intro="Explore a curated portfolio of Seoul Interiors installation photography and illustrative interior studies. Verified site images are presented alongside catalogue-based references that show possible styling directions. Each entry is labelled carefully so inspiration is never misrepresented as a completed client project. Use the filters to browse by interior category." />
    <section className="section shell portfolio"><div className="filters" role="tablist" aria-label="Project categories">{categories.map((c) => <button role="tab" aria-selected={filter === c} className={filter === c ? "active" : ""} onClick={() => setFilter(c)} key={c}>{c}</button>)}</div>
      {filtered.length ? <div className="portfolio-grid">{filtered.map((p) => <Link key={p.slug} to={`/projects/${p.slug}`} className="portfolio-card"><img src={p.image} alt={p.alt} /><div><small>{p.category}</small><h2>{p.title}</h2><span>View project <ArrowRight size={16} /></span></div></Link>)}</div> : <div className="empty-state"><Filter /><h2>No examples in this category yet.</h2><p>New work can be published from the local admin demo.</p></div>}</section><CTA /></>;
}

function VideoGrid({ items }: { items: ProjectVideo[] }) {
  const [active, setActive] = useState<number | null>(null);
  return (
    <>
      <div className="video-grid">
        {items.map((v, i) => (
          <button key={v.slug} type="button" className={`video-card ${v.orientation === "landscape" ? "landscape" : ""}`} onClick={() => setActive(i)} aria-label={`Play video: ${v.title}`}>
            {v.poster
              ? <img loading="lazy" src={v.poster} alt="" />
              : <video src={`${v.src}#t=0.5`} preload="metadata" muted playsInline tabIndex={-1} aria-hidden="true" />}
            <span className="video-play" aria-hidden="true"><Play size={22} fill="currentColor" /></span>
            <div><small>{v.category}</small><h3>{v.title}</h3></div>
          </button>
        ))}
      </div>
      {active !== null && <VideoLightbox items={items} index={active} onChange={setActive} onClose={() => setActive(null)} />}
    </>
  );
}

function VideoLightbox({ items, index, onChange, onClose }: { items: ProjectVideo[]; index: number; onChange: (i: number) => void; onClose: () => void }) {
  const video = items[index];
  const closeRef = useRef<HTMLButtonElement>(null);
  const go = (step: number) => onChange((index + step + items.length) % items.length);
  useEffect(() => {
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  });
  return (
    <div className="lightbox video-lightbox" role="dialog" aria-modal="true" aria-label={video.title} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <button ref={closeRef} className="video-close" onClick={onClose} aria-label="Close video"><X /></button>
      {items.length > 1 && <button className="video-nav prev" onClick={() => go(-1)} aria-label="Previous video"><ChevronLeft /></button>}
      <figure>
        <video key={video.src} src={video.src} poster={video.poster} controls autoPlay playsInline />
        <figcaption><small>{video.category} · {index + 1} / {items.length}</small><strong>{video.title}</strong>{video.description && <p>{video.description}</p>}</figcaption>
      </figure>
      {items.length > 1 && <button className="video-nav next" onClick={() => go(1)} aria-label="Next video"><ChevronRight /></button>}
    </div>
  );
}

function Videos() {
  useDocumentMeta("Project Videos", "Watch videos of Seoul Interiors installations, finishes and completed interiors in Lokoja, Nigeria.");
  const categories = ["All Videos", ...Array.from(new Set(videos.map((v) => v.category)))];
  const [filter, setFilter] = useState("All Videos");
  const filtered = filter === "All Videos" ? videos : videos.filter((v) => v.category === filter);
  return <><PageHero eyebrow="Work in motion" title="Project Videos" intro="See Seoul Interiors at work. These videos show installations, finishing details and completed spaces from our projects, so you can judge the quality of the work before you book a consultation. Tap any video to play it, and use the arrows to move through the collection." />
    <section className="section shell portfolio">
      {videos.length > 0 && categories.length > 2 && <div className="filters" role="tablist" aria-label="Video categories">{categories.map((c) => <button role="tab" aria-selected={filter === c} className={filter === c ? "active" : ""} onClick={() => setFilter(c)} key={c}>{c}</button>)}</div>}
      {filtered.length ? <VideoGrid key={filter} items={filtered} /> : <div className="empty-state"><Play /><h2>Project videos are coming soon.</h2><p>Check back shortly, or chat with us on WhatsApp to see recent work.</p></div>}
    </section><CTA /></>;
}

function ProjectDetail() {
  const { slug } = useParams();
  const project = initialProjects.find((p) => p.slug === slug);
  const [lightbox, setLightbox] = useState(false);
  if (!project) return <NotFound />;
  useDocumentMeta(project.title, `Explore ${project.title}, a ${project.category.toLowerCase()} visual reference from Seoul Interiors.`);
  const isStudy = project.slug.includes("study");
  return <><PageHero eyebrow={project.category} title={project.title} intro={`${project.title} is ${isStudy ? "an illustrative product study used to communicate a possible material and styling direction" : "a visual record of an interior installation or finishing detail"}. It is shared to help clients understand the type of composition, colour relationship and finishing focus that can be discussed during a Seoul Interiors consultation.`} />
    <section className="project-detail shell"><button className="project-main-image" onClick={() => setLightbox(true)}><img src={project.image} alt={project.alt} /><span>View full image</span></button><div className="project-overview"><Eyebrow>Design overview</Eyebrow><h2>A study in proportion and finish.</h2><p>The visual direction balances the primary treatment with the surrounding architecture, using contrast and repetition to create a composed result.</p><ul><li><strong>Category</strong>{project.category}</li><li><strong>Presentation</strong>{isStudy ? "Illustrative sample" : "Installation photography"}</li><li><strong>Availability</strong>Request a consultation</li></ul></div></section>
    {lightbox && <div className="lightbox" role="dialog" aria-label="Project image"><button onClick={() => setLightbox(false)}><X /></button><img src={project.image} alt={project.alt} /></div>}
    <section className="section shell related"><SectionHead eyebrow="More inspiration" title="Related Projects" /><div>{initialProjects.filter((p) => p.slug !== slug).slice(0, 3).map((p) => <Link key={p.slug} to={`/projects/${p.slug}`}><span>{p.title}</span><ArrowRight /></Link>)}</div></section><CTA /></>;
}

function EnquiryForm() {
  const empty = { name: "", phone: "", email: "", service: "", location: "", projectType: "", description: "", contactMethod: "" };
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const update = (key: string, value: string) => setForm({ ...form, [key]: value });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    Object.entries(form).forEach(([k, v]) => { if (!v.trim()) next[k] = "This field is required."; });
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid email address.";
    if (form.phone && !/^(?:\+234|0)[789][01]\d{8}$/.test(form.phone.replace(/\s/g, ""))) next.phone = "Enter a valid Nigerian phone number.";
    setErrors(next);
    if (Object.keys(next).length) return;
    setLoading(true);
    setTimeout(() => {
      const enquiries = load<Enquiry[]>("seoul-enquiries", []);
      const item: Enquiry = { ...form, id: crypto.randomUUID(), status: "New", createdAt: new Date().toISOString() };
      localStorage.setItem("seoul-enquiries", JSON.stringify([item, ...enquiries]));
      setLoading(false); setSuccess(true); setForm(empty);
    }, 700);
  };
  if (success) return <div className="form-success"><span><Check /></span><h2>Thank you. Your demo enquiry is saved.</h2><p>It is stored only in this browser and is now visible in the local admin dashboard. It has not been transmitted to Seoul Interiors.</p><button className="button" onClick={() => setSuccess(false)}>Send another enquiry</button></div>;
  const Field = ({ id, label, children }: { id: string; label: string; children: ReactNode }) => <label className={errors[id] ? "has-error" : ""}><span>{label} *</span>{children}{errors[id] && <small>{errors[id]}</small>}</label>;
  return <form className="enquiry-form" onSubmit={submit} noValidate><div className="form-note"><strong>Local demo form</strong><p>This prototype saves submissions only in your browser. It does not transmit them to the business.</p></div><div className="form-grid">
    <Field id="name" label="Full Name"><input value={form.name} onChange={(e) => update("name", e.target.value)} /></Field>
    <Field id="phone" label="Phone Number"><input inputMode="tel" value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="+234…" /></Field>
    <Field id="email" label="Email Address"><input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} /></Field>
    <Field id="service" label="Service Required"><select value={form.service} onChange={(e) => update("service", e.target.value)}><option value="">Select a service</option>{initialServices.map((s) => <option key={s.slug}>{s.title}</option>)}<option>Other Enquiry</option></select></Field>
    <Field id="location" label="Project Location"><input value={form.location} onChange={(e) => update("location", e.target.value)} /></Field>
    <Field id="projectType" label="Project Type"><select value={form.projectType} onChange={(e) => update("projectType", e.target.value)}><option value="">Select type</option><option>Residential</option><option>Commercial</option><option>Hospitality</option><option>Other</option></select></Field>
    <label className={`wide ${errors.description ? "has-error" : ""}`}><span>Brief Project Description *</span><textarea rows={5} value={form.description} onChange={(e) => update("description", e.target.value)} />{errors.description && <small>{errors.description}</small>}</label>
    <Field id="contactMethod" label="Preferred Contact Method"><select value={form.contactMethod} onChange={(e) => update("contactMethod", e.target.value)}><option value="">Choose one</option><option>Phone call</option><option>WhatsApp</option><option>Email</option></select></Field>
  </div><button className="button submit" disabled={loading}>{loading ? <><span className="spinner" /> Saving enquiry…</> : <>Send Enquiry <ArrowRight size={18} /></>}</button></form>;
}

function Contact() {
  useDocumentMeta("Contact Us", "Contact Seoul Interiors in Lokoja to discuss an interior decoration, furnishing or finishing project.");
  return <><PageHero eyebrow="Start your project" title="Let’s Talk About Your Space" intro="Tell Seoul Interiors what you would like to change, furnish or complete. Share the service you need, your location and a short description of the space so the team can understand the enquiry. You can use this local demo form, call directly, send an email or continue to WhatsApp for a real conversation." />
    <section className="contact-layout shell"><aside><Eyebrow>Contact details</Eyebrow><h2>We’d love to hear what you have in mind.</h2><a href={contact.phoneLink}><Phone /> <span><small>Call us</small>{contact.phone}</span></a><a href={`mailto:${contact.email}`}><Mail /> <span><small>Email us</small>{contact.email}</span></a><a href={contact.whatsapp} target="_blank" rel="noreferrer"><MessageCircle /> <span><small>WhatsApp</small>Start a conversation</span></a><address><small>Visit us</small>{contact.address}</address></aside><EnquiryForm /></section>
    <section className="location-section"><div className="shell"><div><Eyebrow>Our location</Eyebrow><h2>Visit Seoul Interiors in Lokoja.</h2><p>{contact.address}</p><a className="arrow-link" href={`https://${contact.website}`} target="_blank" rel="noreferrer">Visit official website <ExternalLink size={16} /></a></div><div className="location-card"><span>LOKOJA</span><p>Kogi State<br />Nigeria</p><small>Exact map coordinates have not been added because they were not supplied.</small></div></div></section></>;
}

function FAQList({ items = faqs }: { items?: string[][] }) {
  const [open, setOpen] = useState<number | null>(0);
  return <div className="faq-list">{items.map(([q, a], i) => <div className={open === i ? "open" : ""} key={q}><button onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}><span>{q}</span><ChevronDown /></button><div className="faq-answer"><p>{a}</p></div></div>)}</div>;
}

function FAQs() {
  useDocumentMeta("Frequently Asked Questions", "Answers about Seoul Interiors services, consultations, quotations, location and contact information.");
  const schema = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  return <><script type="application/ld+json">{JSON.stringify(schema)}</script><PageHero eyebrow="Helpful information" title="Frequently Asked Questions" intro="Find clear answers about Seoul Interiors services, residential projects, window treatments, wardrobe installation, complete makeovers, quotations and contact options. If your question is not covered here, you can use the combined contact button, send a WhatsApp message or speak with the team directly." /><section className="section shell faq-page"><FAQList /><aside><Eyebrow>Still deciding?</Eyebrow><h2>Let’s discuss your space.</h2><p>Share what you would like to improve and we’ll help identify an appropriate next step.</p><Link className="button" to="/contact">Contact Seoul Interiors</Link></aside></section></>;
}

function Legal({ type }: { type: "privacy" | "terms" }) {
  const privacy = type === "privacy";
  const title = privacy ? "Privacy Policy" : "Terms & Conditions";
  useDocumentMeta(title, `${title} for the Seoul Interiors interactive website prototype.`);
  return <><PageHero eyebrow="Legal information" title={title} intro={privacy ? "This prototype uses local browser storage to remember theme and cookie preferences, support local demo enquiries and enable the demonstration admin dashboard. Form data remains on the device and browser where it is entered; the prototype does not transmit submissions to Seoul Interiors or an external database." : "These terms explain the scope of this interactive Seoul Interiors website prototype. Website content is general information and does not create a project agreement, quotation or guarantee. Project scope, selections, pricing and other commitments must be confirmed directly with Seoul Interiors before work begins."} /><section className="section shell legal"><h2>{privacy ? "How this demo handles information" : "Using this website"}</h2><p>{privacy ? "Local storage is used only for the interactive features described above. You can clear this data through your browser settings. Direct links to phone, email and WhatsApp open the relevant external service." : "Illustrative product studies are labelled and should not be interpreted as verified completed client projects. Service descriptions explain possible scope but do not promise specific timing, materials or outcomes."}</p><h2>{privacy ? "Contact and control" : "Enquiries and quotations"}</h2><p>{privacy ? `For business privacy questions, contact ${contact.email}. This policy covers the demonstration website and should be reviewed before production publication.` : "A submitted local demo enquiry is not sent to the business. Contact Seoul Interiors directly for a quotation or confirmed project discussion."}</p><h2>Business contact</h2><p>{contact.name}<br />{contact.address}<br />{contact.phone}<br />{contact.email}</p></section></>;
}

function NotFound() {
  return <section className="not-found shell"><span>404</span><h1>This space hasn’t been designed yet.</h1><p>The page you requested could not be found.</p><Link className="button" to="/">Return Home</Link></section>;
}

function Admin() {
  const [authenticated, setAuthenticated] = useState(() => sessionStorage.getItem("seoul-admin") === "true");
  if (!authenticated) return <AdminLogin onLogin={() => setAuthenticated(true)} />;
  return <AdminDashboard onLogout={() => { sessionStorage.removeItem("seoul-admin"); setAuthenticated(false); }} />;
}

function AdminLogin({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState("admin@seoulinteriors.com");
  const [password, setPassword] = useState("SeoulDemo2026!");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  useDocumentMeta("Admin Demo", "Local demonstration admin dashboard for Seoul Interiors.");
  const submit = (e: FormEvent) => { e.preventDefault(); if (email === "admin@seoulinteriors.com" && password === "SeoulDemo2026!") { sessionStorage.setItem("seoul-admin", "true"); onLogin(); } else setError("The email or password does not match the demo credentials."); };
  return <main className="admin-login"><Link to="/" className="admin-exit"><ArrowLeft /> Back to website</Link><div className="login-card"><Logo /><Eyebrow>Internal dashboard demo</Eyebrow><h1>Welcome back.</h1><p>Sign in to manage locally stored demo content and enquiries.</p><form onSubmit={submit}><label>Email address<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label><label>Password<div className="password-field"><input type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} /><button type="button" onClick={() => setShow(!show)} aria-label="Show password">{show ? <EyeOff /> : <Eye />}</button></div></label>{error && <p className="login-error">{error}</p>}<button className="button">Sign In <ArrowRight /></button></form><div className="demo-credentials"><strong>Demonstration credentials</strong><span>admin@seoulinteriors.com</span><span>SeoulDemo2026!</span><small>This is a local prototype login, not production-grade security.</small></div></div></main>;
}

function AdminDashboard({ onLogout }: { onLogout: () => void }) {
  const [view, setView] = useState("Overview");
  const [sidebar, setSidebar] = useState(false);
  const [enquiries, setEnquiries] = useState<Enquiry[]>(() => load("seoul-enquiries", []));
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState("");
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [selected, setSelected] = useState<Enquiry | null>(null);
  const [demoServices, setDemoServices] = useState(() => load("seoul-services", initialServices.map((s) => ({ ...s, visible: true }))));
  const [demoProjects, setDemoProjects] = useState(() => load("seoul-projects", initialProjects.map((p) => ({ ...p, published: true }))));
  const [testimonials, setTestimonials] = useState<{ id: string; name: string; quote: string; published: boolean }[]>(() => load("seoul-testimonials", []));
  const notify = (s: string) => { setToast(s); setTimeout(() => setToast(""), 2400); };
  const persistEnquiries = (items: Enquiry[]) => { setEnquiries(items); localStorage.setItem("seoul-enquiries", JSON.stringify(items)); };
  const status = (id: string, value: string) => { persistEnquiries(enquiries.map((e) => e.id === id ? { ...e, status: value } : e)); notify("Enquiry status updated."); };
  const remove = () => { if (!confirmId) return; persistEnquiries(enquiries.filter((e) => e.id !== confirmId)); setConfirmId(null); setSelected(null); notify("Demo enquiry deleted."); };
  const nav = [["Overview", LayoutDashboard], ["Enquiries", Mail], ["Services", Pencil], ["Projects / Gallery", Plus], ["Testimonials", MessageCircle], ["Website Content", Pencil], ["Settings", Settings]];
  const counts = { total: enquiries.length, new: enquiries.filter((e) => e.status === "New").length, progress: enquiries.filter((e) => e.status === "In Progress").length, complete: enquiries.filter((e) => e.status === "Completed").length };
  const filtered = enquiries.filter((e) => `${e.name} ${e.email} ${e.service}`.toLowerCase().includes(search.toLowerCase()));
  useEffect(() => { localStorage.setItem("seoul-services", JSON.stringify(demoServices)); }, [demoServices]);
  useEffect(() => { localStorage.setItem("seoul-projects", JSON.stringify(demoProjects)); }, [demoProjects]);
  useEffect(() => { localStorage.setItem("seoul-testimonials", JSON.stringify(testimonials)); }, [testimonials]);
  return <main className="admin-shell">
    <aside className={`admin-sidebar ${sidebar ? "open" : ""}`}><div className="admin-logo"><Logo compact /><button onClick={() => setSidebar(false)}><X /></button></div><nav>{nav.map(([name, Icon]) => <button className={view === name ? "active" : ""} key={name as string} onClick={() => { setView(name as string); setSidebar(false); }}><Icon size={18} />{name}</button>)}</nav><div><Link to="/"><ExternalLink size={18} /> Exit to website</Link><button onClick={() => { if (confirm("Log out of the demo dashboard?")) onLogout(); }}><LogOut size={18} /> Logout</button></div></aside>
    <section className="admin-main"><header><button className="admin-menu" onClick={() => setSidebar(true)}><Menu /></button><div><small>SEOUL INTERIORS / ADMIN</small><h1>{view}</h1></div><Link to="/" className="exit-button" title="Exit to public website"><ExternalLink /></Link></header>
      {view === "Overview" && <><div className="metric-grid">{[["Total enquiries", counts.total], ["New enquiries", counts.new], ["In progress", counts.progress], ["Completed", counts.complete]].map(([l, n]) => <div key={l as string}><span>{String(n).padStart(2, "0")}</span><p>{l}</p></div>)}</div><AdminTable title="Recent enquiries" enquiries={enquiries.slice(0, 5)} onSelect={setSelected} /><div className="activity"><h2>Recent website activity</h2><p><span /> Local demo data is ready.</p><p><span /> {demoProjects.filter((p: any) => p.published).length} project entries are published locally.</p><p><span /> {testimonials.filter((t) => t.published).length} verified testimonials are published locally.</p></div></>}
      {view === "Enquiries" && <section className="admin-section"><div className="admin-toolbar"><div className="search-box"><Search /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search enquiries" /></div><span>{filtered.length} results</span></div><AdminTable title="All enquiries" enquiries={filtered} onSelect={setSelected} /></section>}
      {view === "Services" && <ManageList title="Service entries" intro="Edit local descriptions or control demo visibility." items={demoServices} setItems={setDemoServices} toggleKey="visible" onNotify={notify} />}
      {view === "Projects / Gallery" && <ManageList title="Project gallery" intro="Publish, unpublish, add or remove local project entries." items={demoProjects} setItems={setDemoProjects} toggleKey="published" onNotify={notify} canAdd />}
      {view === "Testimonials" && <Testimonials items={testimonials} setItems={setTestimonials} notify={notify} />}
      {view === "Website Content" && <AdminEmpty title="Website content" text="Public page content is organised by route in this prototype. Service and project entries can be managed in their dedicated sections." />}
      {view === "Settings" && <SettingsPanel notify={notify} />}
    </section>
    {selected && <div className="drawer"><button onClick={() => setSelected(null)}><X /></button><Eyebrow>Enquiry details</Eyebrow><h2>{selected.name}</h2><p>{selected.description}</p><dl><dt>Service</dt><dd>{selected.service}</dd><dt>Location</dt><dd>{selected.location}</dd><dt>Contact</dt><dd>{selected.phone}<br />{selected.email}</dd><dt>Preferred method</dt><dd>{selected.contactMethod}</dd></dl><label>Status<select value={selected.status} onChange={(e) => { status(selected.id, e.target.value); setSelected({ ...selected, status: e.target.value }); }}><option>New</option><option>Contacted</option><option>In Progress</option><option>Completed</option></select></label><button className="danger" onClick={() => setConfirmId(selected.id)}><Trash2 /> Delete demo enquiry</button></div>}
    {confirmId && <div className="modal-backdrop"><div className="confirm-modal"><h2>Delete this enquiry?</h2><p>This removes the local demo submission from this browser.</p><div><button className="text-button" onClick={() => setConfirmId(null)}>Cancel</button><button className="button" onClick={remove}>Delete</button></div></div></div>}
    {toast && <div className="toast"><Check />{toast}</div>}
  </main>;
}

function AdminTable({ title, enquiries, onSelect }: { title: string; enquiries: Enquiry[]; onSelect: (e: Enquiry) => void }) {
  return <section className="admin-table"><h2>{title}</h2>{enquiries.length ? <div className="table-wrap"><table><thead><tr><th>Name</th><th>Service</th><th>Status</th><th>Date</th><th /></tr></thead><tbody>{enquiries.map((e) => <tr key={e.id}><td><strong>{e.name}</strong><small>{e.email}</small></td><td>{e.service}</td><td><span className={`status ${e.status.toLowerCase().replace(" ", "-")}`}>{e.status}</span></td><td>{new Date(e.createdAt).toLocaleDateString()}</td><td><button onClick={() => onSelect(e)}>Open</button></td></tr>)}</tbody></table></div> : <AdminEmpty title="No enquiries yet" text="Submissions from the public contact form will appear here." />}</section>;
}

function ManageList({ title, intro, items, setItems, toggleKey, onNotify, canAdd = false }: any) {
  const add = () => { const name = prompt(`Name for the new ${canAdd ? "project" : "entry"}:`); if (!name) return; setItems([...items, canAdd ? { slug: crypto.randomUUID(), title: name, category: "Living Rooms", image: "/assets/curtains-taupe.jpg", alt: name, published: false } : { title: name, visible: false }]); onNotify("Draft entry added."); };
  return <section className="admin-section"><div className="section-title"><div><h2>{title}</h2><p>{intro}</p></div>{canAdd && <button className="button small" onClick={add}><Plus /> Add project</button>}</div><div className="manage-list">{items.map((item: any, i: number) => <div key={item.slug || item.title}><img src={item.image} alt="" /><div><strong>{item.title}</strong><small>{item.category || "Service entry"}</small></div><label className="switch"><input type="checkbox" checked={item[toggleKey]} onChange={() => setItems(items.map((x: any, n: number) => n === i ? { ...x, [toggleKey]: !x[toggleKey] } : x))} /><span /></label><button onClick={() => { const value = prompt("Update title", item.title); if (value) setItems(items.map((x: any, n: number) => n === i ? { ...x, title: value } : x)); }}><Pencil /></button><button onClick={() => { if (confirm("Delete this local demo entry?")) setItems(items.filter((_: any, n: number) => n !== i)); }}><Trash2 /></button></div>)}</div></section>;
}

function Testimonials({ items, setItems, notify }: any) {
  const add = () => { const name = prompt("Client name or approved label:"); const quote = prompt("Verified testimonial:"); if (!name || !quote) return; setItems([...items, { id: crypto.randomUUID(), name, quote, published: false }]); notify("Testimonial saved as an unpublished draft."); };
  return <section className="admin-section"><div className="section-title"><div><h2>Testimonials</h2><p>Only publish text you have verified and permission to use.</p></div><button className="button small" onClick={add}><Plus /> Add testimonial</button></div>{items.length ? <div className="testimonial-admin">{items.map((t: any) => <div key={t.id}><p>“{t.quote}”</p><strong>{t.name}</strong><label><input type="checkbox" checked={t.published} onChange={() => setItems(items.map((x: any) => x.id === t.id ? { ...x, published: !x.published } : x))} /> Published</label><button onClick={() => setItems(items.filter((x: any) => x.id !== t.id))}><Trash2 /></button></div>)}</div> : <AdminEmpty title="No testimonials added" text="Add a verified testimonial when it is supplied. Nothing fictional is published by default." />}</section>;
}

function SettingsPanel({ notify }: { notify: (s: string) => void }) {
  const [details, setDetails] = useState(() => load("seoul-settings", contact));
  const save = (e: FormEvent) => { e.preventDefault(); localStorage.setItem("seoul-settings", JSON.stringify(details)); notify("Local demo settings saved."); };
  return <section className="admin-section"><div className="section-title"><div><h2>Business settings</h2><p>Local demo overrides for contact content.</p></div></div><form className="settings-form" onSubmit={save}>{Object.entries(details).filter(([k]) => !["name", "phoneLink", "whatsapp"].includes(k)).map(([k, v]) => <label key={k}><span>{k.replace(/([A-Z])/g, " $1")}</span><input value={v as string} onChange={(e) => setDetails({ ...details, [k]: e.target.value })} /></label>)}<button className="button">Save settings</button></form></section>;
}

function AdminEmpty({ title, text }: { title: string; text: string }) { return <div className="admin-empty"><span>SI</span><h3>{title}</h3><p>{text}</p></div>; }

export const router = createBrowserRouter([
  { path: "/", Component: PublicLayout, children: [
    { index: true, Component: Home },
    { path: "about", Component: About },
    { path: "services", Component: Services },
    { path: "services/:slug", Component: ServiceDetail },
    { path: "projects", Component: Projects },
    { path: "projects/:slug", Component: ProjectDetail },
    { path: "videos", Component: Videos },
    { path: "contact", Component: Contact },
    { path: "faqs", Component: FAQs },
    { path: "privacy-policy", Component: () => <Legal type="privacy" /> },
    { path: "terms", Component: () => <Legal type="terms" /> },
    { path: "*", Component: NotFound },
  ]},
  { path: "/admin", Component: Admin },
]);
